import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const { token } = params;

    const { data: proyecto, error } = await supabase
      .from('proyectos')
      .select('*, especialista:especialistas(*), etapas(*), linea_tiempo(*), avances(*)')
      .eq('token_publico', token)
      .single();

    if (error || !proyecto) {
      return NextResponse.json({ error: 'Cotización o pedido no encontrado' }, { status: 404 });
    }

    // Ordenar etapas por número
    if (proyecto.etapas) {
      proyecto.etapas.sort((a: any, b: any) => a.numero - b.numero);
    }

    // Ordenar línea de tiempo cronológicamente
    if (proyecto.linea_tiempo) {
      proyecto.linea_tiempo.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }

    return NextResponse.json({ proyecto });
  } catch (error: any) {
    console.error('Error al consultar proyecto por token:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
