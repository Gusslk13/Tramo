import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { exigirPinSiEsReal } from '@/lib/cobroSeguro';
import { limitar } from '@/lib/limite';
import { consultarTransaccionPey, consultarTransaccionesQrPey } from '@/lib/pey';
import { consultarPagoEnPey, marcarPagoGuardado, registrarPagoEtapa } from '@/lib/pagosDb';

export const dynamic = 'force-dynamic';

const SIN_CACHE = { 'Cache-Control': 'no-store' };
const responder = (cuerpo: unknown, estado = 200) => NextResponse.json(cuerpo, { status: estado, headers: SIN_CACHE });

/**
 * Estado de un pago. Primero lo que ya guardó el webhook; si todavía dice pendiente,
 * se le pregunta a Pey, así que un webhook perdido no deja el cobro esperando.
 */
export async function GET(req: NextRequest) {
  const exceso = limitar(req, 'consulta', 60);
  if (exceso) return exceso;

  try {
    const { searchParams } = new URL(req.url);
    const etapaId = searchParams.get('etapaId');
    const transactionIdParam = searchParams.get('transactionId');
    const qrIdParam = searchParams.get('qrId');

    // Prueba directa (/dev/pagos) sin etapa
    if (!etapaId && (transactionIdParam || qrIdParam)) {
      // Se consulta una transacción de Pey: en producción solo con PIN.
      const rechazo = exigirPinSiEsReal(req);
      if (rechazo) return rechazo;

      const columna = transactionIdParam ? 'pey_transaction_id' : 'pey_resource_id';
      const identificador = (transactionIdParam || qrIdParam)!;

      // 1. Lo que ya está guardado (el webhook lo marca aquí).
      let guardado: { id: string; estado: string; raw_data: Record<string, unknown> | null } | null = null;
      try {
        const { data } = await getServiceSupabase()
          .from('pagos_codi')
          .select('id, estado, raw_data')
          .eq(columna, identificador)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        guardado = data;
      } catch (e) {
        console.warn('No se pudo leer el cobro guardado:', e);
      }
      if (guardado?.estado === 'PAID') return responder({ status: 'PAID', origen: 'webhook' });

      // 2. Consulta de respaldo a Pey (solo lectura).
      let pagada: { id: string; datePaid?: number } | undefined;
      if (transactionIdParam) {
        const tx = await consultarTransaccionPey(transactionIdParam);
        if (tx.status === 'PAID') pagada = tx;
      } else {
        const { items } = await consultarTransaccionesQrPey(qrIdParam!);
        pagada = items?.find((item) => item.status === 'PAID');
      }

      if (pagada && guardado) {
        await marcarPagoGuardado(getServiceSupabase(), guardado.id, { transactionId: pagada.id, datePaid: pagada.datePaid });
      }
      return responder({ status: pagada ? 'PAID' : 'PENDING', origen: pagada ? 'consulta' : undefined });
    }

    if (!etapaId) {
      return responder({ error: 'etapaId es requerido' }, 400);
    }

    const supabase = getServiceSupabase();

    // 1. Estado en nuestra base de datos
    const { data: etapa } = await supabase.from('etapas').select('id, estado').eq('id', etapaId).maybeSingle();
    if (!etapa) return responder({ error: 'Etapa no encontrada' }, 404);
    if (etapa.estado === 'pagada') return responder({ status: 'PAID' });

    // 2. Respaldo: el último cobro pendiente de esta etapa se consulta a Pey.
    // Solo el cobro guardado de esta etapa: un identificador que venga en la URL
    // podría ser de otro pago y marcaría la etapa sin haberse cobrado.
    const { data: ultimoPago } = await supabase
      .from('pagos_codi')
      .select('id, tipo, estado, pey_transaction_id, pey_resource_id')
      .eq('etapa_id', etapaId)
      .eq('estado', 'PENDING')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (ultimoPago) {
      try {
        const pey = await consultarPagoEnPey(ultimoPago);
        if (pey.pagado) {
          await registrarPagoEtapa(supabase, etapaId, { via: 'consulta', transactionId: pey.transactionId, datePaid: pey.datePaid });
          return responder({ status: 'PAID' });
        }
      } catch (e) {
        console.warn('Consulta a Pey falló, esperando webhook:', e);
      }
    }

    return responder({ status: 'PENDING' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error consultando pago';
    console.error('Error en /api/pagos/consultar:', error);
    return responder({ error: message }, 500);
  }
}
