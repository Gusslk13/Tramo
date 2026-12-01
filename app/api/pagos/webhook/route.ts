import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verificarFirmaWebhook } from '@/lib/pey';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    
    // Convertir headers a objeto simple para Standard Webhooks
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
    console.log('Webhook de Pey recibido:', event.type || event.event);

    const eventType = event.type || event.event;
    if (eventType !== 'codi.pn.payment_received' && eventType !== 'codi.qr.payment_received') {
      return NextResponse.json({ received: true, ignored: true });
    }

    const payloadData = event.data || event.payload || event;
    const metadata = payloadData.metadata || {};
    const etapaId = metadata.stageId || metadata.etapaId;
    const proyectoId = metadata.projectId || metadata.proyectoId;

    if (!etapaId) {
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
      console.error('Etapa no encontrada para webhook:', etapaId);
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
      // Si era la última etapa, marcar el proyecto como completado
      await supabase
        .from('proyectos')
        .update({ estado: 'completada' })
        .eq('id', etapa.proyecto_id);
    }

    return NextResponse.json({
      success: true,
      message: `Etapa ${etapa.numero} marcada como pagada con éxito.`,
    });
  } catch (error: any) {
    console.error('Error procesando webhook:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
