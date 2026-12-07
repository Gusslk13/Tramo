import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { verificarFirmaWebhook } from '@/lib/pey';
import { cobroRealPosible, MONTO_PRUEBA, ORIGEN_DEMO, selloWebhook } from '@/lib/cobroSeguro';
import { marcarPagoGuardado, ORIGEN_DEV, registrarPagoEtapa } from '@/lib/pagosDb';

/**
 * Webhook de Pey (Standard Webhooks). Formato de codi.qr.payment_received y codi.pn.payment_received:
 * { type, amount, transactionId, codiQrId (solo QR), datePaid, metadata: { externalMetadata: {...} } }
 */
export async function POST(req: NextRequest) {
  try {
    // El cuerpo se lee crudo: la firma se calcula sobre el texto exacto que mandó Pey.
    const rawBody = await req.text();

    const headersObj: Record<string, string> = {};
    req.headers.forEach((val, key) => {
      headersObj[key.toLowerCase()] = val;
    });

    // 1. Verificación obligatoria de firma
    const esValido = verificarFirmaWebhook(rawBody, headersObj);
    if (!esValido) {
      console.error('Firma de webhook de Pey inválida. Rechazando solicitud.');
      return NextResponse.json({ error: 'Firma de webhook inválida' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.type || event.event;

    if (eventType !== 'codi.pn.payment_received' && eventType !== 'codi.qr.payment_received') {
      return NextResponse.json({ received: true, ignored: true });
    }

    const supabase = getServiceSupabase();

    // Pey envía los campos en el nivel superior, con metadata.externalMetadata
    const payloadData = event.data || event;
    const externalMeta = payloadData.metadata?.externalMetadata || payloadData.metadata || {};
    const transactionId: string | undefined = payloadData.transactionId || payloadData.id || undefined;
    const codiQrId: string | undefined = payloadData.codiQrId || undefined;
    const datePaid: number | undefined = typeof payloadData.datePaid === 'number' ? payloadData.datePaid : undefined;

    // Cobro de prueba del demo: no tiene etapa en la base; solo se anota que se pagó.
    if (externalMeta.source === ORIGEN_DEMO) {
      // En simulación la firma no se verifica, así que no se anota nada.
      if (cobroRealPosible() && (transactionId || codiQrId)) {
        const ids = [transactionId, codiQrId].filter((id): id is string => Boolean(id));
        const { error } = await supabase.from('pagos_codi').insert({
          tipo: eventType === 'codi.qr.payment_received' ? 'QR' : 'PN',
          pey_transaction_id: transactionId ?? null,
          pey_resource_id: codiQrId ?? null,
          monto: MONTO_PRUEBA,
          concepto: ORIGEN_DEMO,
          estado: 'PAID',
          fecha_pago: new Date().toISOString(),
          raw_data: { sellos: ids.map(selloWebhook) },
        });
        if (error) console.error('No se anotó el cobro de prueba:', error.message);
      }
      return NextResponse.json({ received: true, demo: true });
    }

    // Busca el cobro guardado por la transacción (push) o por el ID del QR.
    const filtro = [
      transactionId ? `pey_transaction_id.eq.${transactionId}` : null,
      codiQrId ? `pey_resource_id.eq.${codiQrId}` : null,
    ]
      .filter(Boolean)
      .join(',');
    const { data: pagoRow } = filtro
      ? await supabase
          .from('pagos_codi')
          .select('id, etapa_id, estado, raw_data')
          .or(filtro)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
      : { data: null };

    // Cobro de prueba de /dev/pagos: queda guardado como pagado y no toca ninguna etapa.
    const esPruebaDev = externalMeta.source === ORIGEN_DEV || externalMeta.devTest === 'true' || externalMeta.devTest === true;
    if (esPruebaDev) {
      if (pagoRow) {
        await marcarPagoGuardado(supabase, pagoRow.id, {
          transactionId,
          datePaid,
          evento: event,
          rawActual: pagoRow.raw_data as Record<string, unknown> | null,
        });
      } else {
        console.warn('Webhook de prueba sin cobro guardado:', { transactionId, codiQrId });
      }
      return NextResponse.json({ received: true, devTest: true, guardado: Boolean(pagoRow), transactionId, amount: payloadData.amount });
    }

    // Cobro de una etapa: sale de la metadata o, si no viene, del cobro guardado.
    const etapaId: string | undefined = externalMeta.stageId || externalMeta.etapaId || pagoRow?.etapa_id || undefined;
    if (!etapaId) {
      console.warn('Webhook recibido sin etapa ni cobro guardado:', { transactionId, codiQrId });
      return NextResponse.json({ error: 'Falta stageId en metadata' }, { status: 400 });
    }

    const resultado = await registrarPagoEtapa(supabase, etapaId, { via: 'webhook', transactionId, datePaid, evento: event });
    if (resultado.estado === 'no-existe') {
      return NextResponse.json({ error: 'Etapa no encontrada' }, { status: 404 });
    }
    if (resultado.estado === 'ya-pagada') {
      return NextResponse.json({ received: true, alreadyPaid: true });
    }
    return NextResponse.json({
      success: true,
      message: `Etapa ${resultado.etapa?.numero} marcada como pagada con éxito.`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error procesando webhook';
    console.error('Error procesando webhook:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
