import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { consultarTransaccionPey } from '@/lib/pey';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const etapaId = searchParams.get('etapaId');
    const transactionId = searchParams.get('transactionId');

    if (!etapaId) {
      return NextResponse.json({ error: 'etapaId es requerido' }, { status: 400 });
    }

    // 1. Revisar estado en nuestra base de datos
    const { data: etapa } = await supabase
      .from('etapas')
      .select('*, proyecto:proyectos(*)')
      .eq('id', etapaId)
      .single();

    if (!etapa) {
      return NextResponse.json({ error: 'Etapa no encontrada' }, { status: 404 });
    }

    if (etapa.estado === 'pagada') {
      return NextResponse.json({ status: 'PAID', etapa });
    }

    // 2. Si aún no figura pagada y tenemos transactionId, consultar a la API de Pey como respaldo
    if (transactionId) {
      try {
        const tx = await consultarTransaccionPey(transactionId);
        if (tx && tx.status === 'PAID') {
          // Marcar etapa como pagada y registrar en línea de tiempo
          await supabase.from('etapas').update({
            estado: 'pagada',
            fecha_pago: new Date().toISOString(),
          }).eq('id', etapaId);

          await supabase.from('linea_tiempo').insert({
            proyecto_id: etapa.proyecto_id,
            etapa_id: etapa.id,
            tipo_evento: etapa.numero === 1 ? 'anticipo_pagado' : 'etapa_pagada',
            titulo: `Etapa ${etapa.numero}: ${etapa.nombre} pagada`,
            descripcion: `Pago de $${Number(etapa.monto).toLocaleString('es-MX')} MXN confirmado vía CoDi por consulta de transacción.`,
            autor: 'sistema',
          });

          return NextResponse.json({ status: 'PAID', etapa: { ...etapa, estado: 'pagada' } });
        }
      } catch (e) {
        console.warn('Consulta a Pey falló, esperando webhook:', e);
      }
    }

    return NextResponse.json({ status: 'PENDING', etapa });
  } catch (error: any) {
    console.error('Error en /api/pagos/consultar:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
