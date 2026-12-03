import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { verificarFirmaWebhook } from '@/lib/pey';
import { cobroRealPosible, MONTO_PRUEBA, ORIGEN_DEMO, selloWebhook } from '@/lib/cobroSeguro';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();

    const headersObj: Record<string, string> = {};
    req.headers.forEach((val, key) => {
      headersObj[key.toLowerCase()] = val;
    });

    // 1. Verificación obligatoria de firma Standard Webhooks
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
    const externalMeta =
      payloadData.metadata?.externalMetadata ||
      payloadData.metadata ||
      {};

    // Cobro de prueba del demo: no tiene etapa en la base; solo se anota que se pagó.
    if (externalMeta.source === ORIGEN_DEMO) {
      // En simulación la firma no se verifica, así que no se anota nada.
      if (cobroRealPosible() && (payloadData.transactionId || payloadData.id || payloadData.codiQrId)) {
        const transactionId: string | undefined = payloadData.transactionId || payloadData.id;
        const recurso: string | undefined = payloadData.codiQrId;
        const ids = [transactionId, recurso].filter((id): id is string => Boolean(id));
        const { error } = await supabase.from('pagos_codi').insert({
          tipo: eventType === 'codi.qr.payment_received' ? 'QR' : 'PN',
          pey_transaction_id: transactionId ?? null,
          pey_resource_id: recurso ?? null,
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

    let etapaId: string | undefined = externalMeta.stageId || externalMeta.etapaId;
    let proyectoId: string | undefined = externalMeta.projectId || externalMeta.proyectoId;

    // Respaldo: buscar en pagos_codi por transactionId o codiQrId si no vino stageId
    if (!etapaId && (payloadData.transactionId || payloadData.codiQrId)) {
      const orFilter = [
        payloadData.transactionId ? `pey_transaction_id.eq.${payloadData.transactionId}` : null,
        payloadData.codiQrId ? `pey_resource_id.eq.${payloadData.codiQrId}` : null,
      ]
        .filter(Boolean)
        .join(',');

      if (orFilter) {
        const { data: pagoRow } = await supabase
          .from('pagos_codi')
          .select('etapa_id, proyecto_id')
          .or(orFilter)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (pagoRow) {
          etapaId = pagoRow.etapa_id;
          proyectoId = pagoRow.proyecto_id;
        }
      }
    }

    if (!etapaId) {
      // Si es una prueba directa de /dev/pagos sin etapa asociada, igual confirmamos recepción
      if (externalMeta.devTest === 'true' || externalMeta.devTest === true) {
        return NextResponse.json({
          received: true,
          devTest: true,
          transactionId: payloadData.transactionId,
          amount: payloadData.amount,
        });
      }
      console.warn('Webhook recibido sin stageId en metadata:', payloadData);
      return NextResponse.json({ error: 'Falta stageId en metadata' }, { status: 400 });
    }

    // 2. Consultar etapa actual
    const { data: etapa, error: etapaErr } = await supabase
      .from('etapas')
      .select('*, proyecto:proyectos(*)')
      .eq('id', etapaId)
      .single();

    if (etapaErr || !etapa) {
      return NextResponse.json({ error: 'Etapa no encontrada' }, { status: 404 });
    }

    // Regla: evitar cobros duplicados
    if (etapa.estado === 'pagada') {
      return NextResponse.json({ received: true, alreadyPaid: true });
    }

    const nowIso = new Date().toISOString();

    // 3. Marcar etapa como pagada
    await supabase
      .from('etapas')
      .update({
        estado: 'pagada',
        fecha_pago: nowIso,
      })
      .eq('id', etapaId);

    // 4. Actualizar registro de pago CoDi
    await supabase
      .from('pagos_codi')
      .update({
        estado: 'PAID',
        pey_transaction_id: payloadData.transactionId || undefined,
        fecha_pago: nowIso,
        raw_data: event,
      })
      .eq('etapa_id', etapaId)
      .eq('estado', 'PENDING');

    // 5. Registrar en la línea de tiempo oficial
    const esAnticipo = etapa.numero === 1;
    await supabase.from('linea_tiempo').insert({
      proyecto_id: proyectoId || etapa.proyecto_id,
      etapa_id: etapa.id,
      tipo_evento: esAnticipo ? 'anticipo_pagado' : 'etapa_pagada',
      titulo: esAnticipo ? 'Anticipo pagado con CoDi' : `Etapa ${etapa.numero}: ${etapa.nombre} pagada`,
      descripcion: `Pago confirmado de $${Number(etapa.monto).toLocaleString('es-MX')} MXN vía CoDi. Acreditación directa e inmediata sin comisión.`,
      autor: 'cliente',
    });

    // 6. Activar la siguiente etapa en 'en_chamba' si existe
    const { data: siguienteEtapa } = await supabase
      .from('etapas')
      .select('id')
      .eq('proyecto_id', etapa.proyecto_id)
      .eq('numero', etapa.numero + 1)
      .single();

    if (siguienteEtapa) {
      await supabase
        .from('etapas')
        .update({ estado: 'en_chamba' })
        .eq('id', siguienteEtapa.id);
    } else {
      await supabase
        .from('proyectos')
        .update({ estado: 'completada' })
        .eq('id', etapa.proyecto_id);
    }

    return NextResponse.json({
      success: true,
      message: `Etapa ${etapa.numero} marcada como pagada con éxito.`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error procesando webhook';
    console.error('Error procesando webhook:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
