import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import {
  consultarTransaccionesQrPey,
  consultarTransaccionPey,
  crearCobroPushNotification,
  crearCobroQr,
  generarNumRef,
} from '@/lib/pey';
import { cobroRealPosible, MONTO_PRUEBA, ORIGEN_DEMO, rechazarSinPin, selloWebhook } from '@/lib/cobroSeguro';
import { getServiceSupabase } from '@/lib/supabase';
import { limitar } from '@/lib/limite';

/**
 * Cobro real de prueba del demo: siempre $1.00 MXN y siempre con PIN.
 * El monto y el concepto los fija el servidor.
 */
export const dynamic = 'force-dynamic';

const CONCEPTO = 'Prueba Tramo $1.00';
let ultimoCobro = 0;

const conLimite = <T>(promesa: Promise<T>, ms: number) =>
  Promise.race([
    promesa,
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new Error('Pey no respondió a tiempo.')), ms)),
  ]);

const sinPey = () =>
  NextResponse.json(
    { error: 'Pey no está configurado en este servidor (PAGOS_MODO=pey y PEY_API_KEY).' },
    { status: 503 },
  );

export async function POST(req: NextRequest) {
  const rechazo = rechazarSinPin(req);
  if (rechazo) return rechazo;
  if (!cobroRealPosible()) return sinPey();

  const { accion, telefono } = await req.json().catch(() => ({}));
  if (accion === 'verificar') return NextResponse.json({ ok: true });
  if (accion !== 'PN' && accion !== 'QR') {
    return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
  }

  const celular = String(telefono || '').replace(/\D/g, '');
  if (accion === 'PN' && celular.length !== 10) {
    return NextResponse.json({ error: 'Escribe un celular de 10 dígitos.' }, { status: 400 });
  }
  if (Date.now() - ultimoCobro < 15_000) {
    return NextResponse.json({ error: 'Acabas de generar un cobro. Espera unos segundos.' }, { status: 429 });
  }
  ultimoCobro = Date.now();

  const exceso = limitar(req, 'cobro', 5);
  if (exceso) return exceso;

  const numRef = generarNumRef();
  const metadata = { source: ORIGEN_DEMO, devTest: true };

  try {
    if (accion === 'PN') {
      const r = await conLimite(
        crearCobroPushNotification({
          amount: MONTO_PRUEBA,
          phoneNumber: celular,
          concept: CONCEPTO,
          expiration: 360,
          numRef,
          metadata,
        }),
        25_000,
      );
      const transactionId: string | undefined = r.transactionId || r.id;
      if (!transactionId) throw new Error('Pey no regresó el identificador del cobro.');
      return NextResponse.json({ transactionId, referencia: r.codiId || transactionId, numRef, expira: 360 });
    }

    const r = await conLimite(
      crearCobroQr({ amount: MONTO_PRUEBA, concept: CONCEPTO, expiration: 600, numRef, generateImage: false, metadata }),
      25_000,
    );
    if (!r.id || !r.qrString) throw new Error('Pey no regresó el código QR.');
    const qrImage = await QRCode.toDataURL(r.qrString, { margin: 1, width: 360 });
    return NextResponse.json({ qrId: r.id, referencia: r.id, numRef, qrImage, expira: 600 });
  } catch (error) {
    ultimoCobro = 0;
    console.error('Error en /api/demo/cobro:', error);
    // El detalle de Pey queda en el registro del servidor; en pantalla, algo legible.
    const texto = error instanceof Error ? error.message : '';
    const codigo = texto.match(/: (\d{3}) -/)?.[1];
    const detalle = texto.includes('a tiempo')
      ? texto
      : `Pey no pudo crear el cobro${codigo ? ` (error ${codigo})` : ''}.`;
    return NextResponse.json({ error: detalle }, { status: 502 });
  }
}

/** ¿El webhook verificado ya confirmó este cobro? */
async function confirmadoPorWebhook(id: string) {
  try {
    const { data } = await getServiceSupabase()
      .from('pagos_codi')
      .select('pey_transaction_id, fecha_pago, raw_data')
      .or(`pey_transaction_id.eq.${id},pey_resource_id.eq.${id}`)
      .eq('estado', 'PAID')
      .limit(5);
    return data?.find((fila) => fila.raw_data?.sellos?.includes(selloWebhook(id)));
  } catch {
    return undefined; // Sin base de datos queda la consulta directa a Pey.
  }
}

export async function GET(req: NextRequest) {
  const rechazo = limitar(req, 'consulta', 60) ?? rechazarSinPin(req);
  if (rechazo) return rechazo;
  if (!cobroRealPosible()) return sinPey();

  const params = new URL(req.url).searchParams;
  const transactionId = params.get('transactionId');
  const qrId = params.get('qrId');
  const id = transactionId || qrId;
  if (!id || !/^[\w-]{1,80}$/.test(id)) {
    return NextResponse.json({ error: 'Identificador no válido.' }, { status: 400 });
  }

  const aviso = await confirmadoPorWebhook(id);
  if (aviso) {
    return NextResponse.json({
      status: 'PAID',
      via: 'webhook',
      transactionId: aviso.pey_transaction_id,
      pagadoEn: aviso.fecha_pago,
    });
  }

  try {
    const tx = transactionId
      ? await conLimite(consultarTransaccionPey(transactionId), 8_000)
      : (await conLimite(consultarTransaccionesQrPey(qrId!), 8_000)).items?.find((t) => t.status === 'PAID');
    if (tx?.status !== 'PAID') return NextResponse.json({ status: 'PENDING' });
    return NextResponse.json({
      status: 'PAID',
      via: 'consulta',
      transactionId: tx.id,
      pagadoEn: tx.datePaid ? new Date(tx.datePaid * 1000).toISOString() : new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error consultando el cobro de prueba:', error);
    return NextResponse.json({ error: 'Pey no respondió la consulta.' }, { status: 502 });
  }
}
