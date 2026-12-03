import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { etapaDelPedido, rechazarSinSesion } from '@/lib/accesoPedido';
import { limitar } from '@/lib/limite';

export async function POST(req: NextRequest) {
  // Lo sube el especialista (sesión o PIN) sobre el pedido de un token concreto.
  const rechazo = limitar(req, 'mensajes', 10) ?? (await rechazarSinSesion(req));
  if (rechazo) return rechazo;

  try {
    const body = await req.json();
    const { token, etapaId, notas, fotos = [] } = body;

    const fotosValidas =
      Array.isArray(fotos) && fotos.length <= 8 && fotos.every((f) => typeof f === 'string' && /^https:\/\//.test(f));
    if (typeof notas !== 'string' || !notas.trim() || notas.length > 1000 || !fotosValidas) {
      return NextResponse.json({ error: 'Revisa las notas y las fotos del avance.' }, { status: 400 });
    }

    const pedido = await etapaDelPedido(token, etapaId);
    if (!pedido) return NextResponse.json({ error: 'Esa etapa no es de este pedido.' }, { status: 403 });
    if (pedido.etapa.estado === 'pagada' || pedido.etapa.estado === 'en_revision') {
      return NextResponse.json({ error: 'Esta etapa ya no admite avances.' }, { status: 409 });
    }
    const proyectoId = pedido.proyectoId;
    const supabase = getServiceSupabase();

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
