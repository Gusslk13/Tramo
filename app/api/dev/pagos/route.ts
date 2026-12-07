import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import {
  PAGOS_MODO,
  crearCobroPushNotification,
  crearCobroQr,
  generarNumRef,
  formatearConcepto,
} from '@/lib/pey';
import { exigirPinSiEsReal, rechazarSinPin } from '@/lib/cobroSeguro';
import { limitar } from '@/lib/limite';
import { getServiceSupabase } from '@/lib/supabase';
import { consultarPagoEnPey, marcarPagoGuardado, ORIGEN_DEV } from '@/lib/pagosDb';

export const dynamic = 'force-dynamic';

const SIN_CACHE = { 'Cache-Control': 'no-store' };

/** Guarda el cobro de prueba para que el estado sobreviva a recargar la página. */
async function guardarCobro(fila: Record<string, unknown>): Promise<boolean> {
  try {
    const { error } = await getServiceSupabase()
      .from('pagos_codi')
      .insert({ ...fila, estado: 'PENDING', raw_data: { source: ORIGEN_DEV, simulado: PAGOS_MODO === 'simulado' } });
    if (error) throw error;
    return true;
  } catch (e) {
    console.error('No se guardó el cobro de prueba:', e);
    return false;
  }
}

export async function GET(req: NextRequest) {
  if (!new URL(req.url).searchParams.has('cobros')) {
    return NextResponse.json(
      {
        pagosModo: PAGOS_MODO,
        hasPeyApiKey: Boolean(process.env.PEY_API_KEY),
        hasPeyWebhookSecret: Boolean(process.env.PEY_WEBHOOK_SECRET),
        peyBaseUrl: process.env.PEY_API_BASE_URL || 'https://api.pey.mx',
      },
      { headers: SIN_CACHE },
    );
  }

  // Cobros de prueba guardados: siempre con PIN.
  const rechazo = limitar(req, 'consulta', 60) ?? rechazarSinPin(req);
  if (rechazo) return rechazo;
  try {
    const db = getServiceSupabase();
    const { data, error } = await db
      .from('pagos_codi')
      .select('id, tipo, estado, monto, concepto, num_ref, pey_transaction_id, pey_resource_id, fecha_pago, created_at, raw_data')
      .eq('raw_data->>source', ORIGEN_DEV)
      .order('created_at', { ascending: false })
      .limit(10);
    if (error) throw error;

    // Los pendientes recientes se confirman con Pey, por si el webhook no llegó.
    const hace2h = Date.now() - 2 * 3_600_000;
    const filas = data ?? [];
    await Promise.all(
      filas
        .filter((f) => f.estado === 'PENDING' && new Date(f.created_at).getTime() > hace2h && PAGOS_MODO !== 'simulado')
        .slice(0, 5)
        .map(async (f) => {
          try {
            const pey = await consultarPagoEnPey(f);
            if (pey.pagado) {
              await marcarPagoGuardado(db, f.id, { transactionId: pey.transactionId, datePaid: pey.datePaid });
              f.estado = 'PAID';
              f.fecha_pago = new Date((pey.datePaid ?? Date.now() / 1000) * 1000).toISOString();
            }
          } catch (e) {
            console.warn('No se pudo confirmar con Pey un cobro pendiente:', e);
          }
        }),
    );

    return NextResponse.json(
      {
        cobros: filas.map((f) => ({
          id: f.id,
          tipo: f.tipo,
          estado: f.estado,
          monto: Number(f.monto),
          concepto: f.concepto,
          numRef: f.num_ref,
          referencia: f.tipo === 'QR' ? f.pey_resource_id : f.pey_transaction_id,
          transaccion: f.tipo === 'QR' ? f.pey_transaction_id : null,
          creado: f.created_at,
          pagado: f.fecha_pago,
        })),
      },
      { headers: SIN_CACHE },
    );
  } catch (error) {
    console.error('Error listando cobros de prueba:', error);
    return NextResponse.json({ error: 'No se pudieron leer los cobros guardados.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const rechazo = limitar(req, 'cobro', 5) ?? exigirPinSiEsReal(req);
  if (rechazo) return rechazo;
  try {
    const body = await req.json();
    const { tipo, phoneNumber, amount = 0.01, concept = 'Prueba Tramo $0.01' } = body;

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: 'Monto inválido' }, { status: 400 });
    }

    const numRef = generarNumRef();
    const cleanConcept = formatearConcepto(concept);

    if (tipo === 'PN') {
      const cleanPhone = String(phoneNumber || '').replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        return NextResponse.json(
          { error: 'Ingresa un número celular de 10 dígitos' },
          { status: 400 }
        );
      }

      const peyRes = await crearCobroPushNotification({
        amount: numericAmount,
        phoneNumber: cleanPhone,
        concept: cleanConcept,
        expiration: 360,
        numRef,
        metadata: {
          devTest: true,
          source: 'tramo-dev-pagos',
        },
      });

      const guardado = await guardarCobro({
        tipo: 'PN',
        pey_transaction_id: peyRes.transactionId ?? null,
        pey_resource_id: peyRes.codiId ?? null,
        num_ref: numRef,
        monto: numericAmount,
        concepto: cleanConcept,
        expiracion_segundos: 360,
      });

      return NextResponse.json({
        success: true,
        tipo: 'PN',
        pagosModo: PAGOS_MODO,
        guardado,
        data: peyRes,
      });
    }

    if (tipo === 'QR') {
      const peyRes = await crearCobroQr({
        amount: numericAmount,
        concept: cleanConcept,
        expiration: 600,
        numRef,
        generateImage: false,
        metadata: {
          devTest: true,
          source: 'tramo-dev-pagos',
        },
      });

      let qrImage = '';
      if (peyRes.qrString) {
        qrImage = await QRCode.toDataURL(peyRes.qrString, {
          margin: 1,
          width: 300,
          color: { dark: '#14213D', light: '#FFFFFF' },
        });
      }

      const guardado = await guardarCobro({
        tipo: 'QR',
        pey_transaction_id: null,
        pey_resource_id: peyRes.id ?? null,
        num_ref: numRef,
        monto: numericAmount,
        concepto: cleanConcept,
        qr_string: peyRes.qrString ?? null,
        expiracion_segundos: 600,
      });

      return NextResponse.json({
        success: true,
        tipo: 'QR',
        pagosModo: PAGOS_MODO,
        guardado,
        data: {
          ...peyRes,
          qrImage,
        },
      });
    }

    return NextResponse.json({ error: 'tipo debe ser PN o QR' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error en prueba de pago';
    console.error('Error en /api/dev/pagos:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
