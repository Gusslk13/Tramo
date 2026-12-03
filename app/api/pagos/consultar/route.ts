import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { exigirPinSiEsReal } from '@/lib/cobroSeguro';
import { limitar } from '@/lib/limite';
import { consultarTransaccionPey, consultarTransaccionesQrPey } from '@/lib/pey';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const exceso = limitar(req, 'consulta', 60);
  if (exceso) return exceso;

  try {
    const { searchParams } = new URL(req.url);
    const etapaId = searchParams.get('etapaId');
    const transactionIdParam = searchParams.get('transactionId');
    const qrIdParam = searchParams.get('qrId');

    // Modo prueba directa (/dev/pagos) sin etapaId
    if (!etapaId && (transactionIdParam || qrIdParam)) {
      // Regresa la transacción de Pey: en producción solo con PIN.
      const rechazo = exigirPinSiEsReal(req);
      if (rechazo) return rechazo;
      if (transactionIdParam) {
        const tx = await consultarTransaccionPey(transactionIdParam);
        return NextResponse.json({ status: tx.status, transaction: tx });
      }
      if (qrIdParam) {
        const qrTxs = await consultarTransaccionesQrPey(qrIdParam);
        const paidTx = qrTxs.items?.find((item) => item.status === 'PAID');
        return NextResponse.json({
          status: paidTx ? 'PAID' : 'PENDING',
          transaction: paidTx || qrTxs.items?.[0] || null,
        });
      }
    }

    if (!etapaId) {
      return NextResponse.json({ error: 'etapaId es requerido' }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    // 1. Revisar estado en nuestra base de datos
    const { data: etapa } = await supabase
      .from('etapas')
      .select('id, proyecto_id, numero, nombre, monto, estado')
      .eq('id', etapaId)
      .single();

    if (!etapa) {
      return NextResponse.json({ error: 'Etapa no encontrada' }, { status: 404 });
    }

    if (etapa.estado === 'pagada') {
      return NextResponse.json({ status: 'PAID' });
    }

    // 2. Buscar el último cobro pendiente en pagos_codi para consultar a Pey como respaldo
    const { data: ultimoPago } = await supabase
      .from('pagos_codi')
      .select('*')
      .eq('etapa_id', etapaId)
      .eq('estado', 'PENDING')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    // Solo el cobro guardado de esta etapa: un identificador que venga en la URL
    // podría ser de otro pago y marcaría la etapa sin haberse cobrado.
    const txId = ultimoPago?.pey_transaction_id;
    const qrId = ultimoPago?.tipo === 'QR' ? ultimoPago?.pey_resource_id : null;

    let paidDetected = false;

    if (txId) {
      try {
        const tx = await consultarTransaccionPey(txId);
        if (tx?.status === 'PAID') paidDetected = true;
      } catch (e) {
        console.warn('Consulta a Pey /transaction/{id} falló, esperando webhook:', e);
      }
    } else if (qrId) {
      try {
        const qrTxs = await consultarTransaccionesQrPey(qrId);
        if (qrTxs.items?.some((item) => item.status === 'PAID')) {
          paidDetected = true;
        }
      } catch (e) {
        console.warn('Consulta a Pey /transaction/codi/qr/{id} falló, esperando webhook:', e);
      }
    }

    if (paidDetected) {
      const nowIso = new Date().toISOString();
      await supabase
        .from('etapas')
        .update({ estado: 'pagada', fecha_pago: nowIso })
        .eq('id', etapaId);

      if (ultimoPago) {
        await supabase
          .from('pagos_codi')
          .update({ estado: 'PAID', fecha_pago: nowIso })
          .eq('id', ultimoPago.id);
      }

      await supabase.from('linea_tiempo').insert({
        proyecto_id: etapa.proyecto_id,
        etapa_id: etapa.id,
        tipo_evento: etapa.numero === 1 ? 'anticipo_pagado' : 'etapa_pagada',
        titulo: `Etapa ${etapa.numero}: ${etapa.nombre} pagada`,
        descripcion: `Pago de $${Number(etapa.monto).toLocaleString('es-MX')} MXN confirmado vía CoDi por consulta de transacción.`,
        autor: 'sistema',
      });

      return NextResponse.json({ status: 'PAID' });
    }

    return NextResponse.json({ status: 'PENDING' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error consultando pago';
    console.error('Error en /api/pagos/consultar:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
