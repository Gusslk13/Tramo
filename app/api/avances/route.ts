import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { etapaId, proyectoId, notas, fotos = [] } = body;

    if (!etapaId || !proyectoId || !notas) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    // 1. Guardar avance
    const { data: avance, error: aErr } = await supabase
      .from('avances')
      .insert({
        etapa_id: etapaId,
        proyecto_id: proyectoId,
        notas,
        fotos: fotos.length ? fotos : [
          'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
        ],
        estado: 'en_revision',
      })
      .select()
      .single();

    if (aErr) throw aErr;

    // 2. Marcar la etapa en 'en_revision'
    await supabase
      .from('etapas')
      .update({ estado: 'en_revision' })
      .eq('id', etapaId);

    // 3. Registrar en línea de tiempo
    const { data: etapa } = await supabase.from('etapas').select('numero, nombre').eq('id', etapaId).single();
    await supabase.from('linea_tiempo').insert({
      proyecto_id: proyectoId,
      etapa_id: etapaId,
      tipo_evento: 'avance_subido',
      titulo: `Avance entregado en revisión (Etapa ${etapa?.numero})`,
      descripcion: `El especialista subió fotos y detalles del avance: "${notas}". En espera de aprobación del cliente.`,
      autor: 'especialista',
    });

    return NextResponse.json({ success: true, avance });
  } catch (error: any) {
    console.error('Error al registrar avance:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
