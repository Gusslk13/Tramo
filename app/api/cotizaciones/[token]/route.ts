import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { enSimulacion } from '@/lib/cobroSeguro';

/**
 * Respuesta PÚBLICA: la ve cualquiera que tenga el enlace.
 * Se piden columnas explícitas para que nunca salgan la CLABE ni los teléfonos
 * del especialista ni del cliente, aunque la tabla gane columnas nuevas.
 */
const COLUMNAS_PROYECTO_PUBLICO = [
  'id',
  'token_publico',
  'especialista_id',
  'titulo',
  'descripcion',
  'cliente_nombre',
  'monto_total',
  'estado',
  'fecha_aceptacion',
  'created_at',
  'updated_at',
].join(', ');

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const supabase = getServiceSupabase();
    const { token } = await params;

    const { data, error } = await supabase
      .from('proyectos')
      .select(
        `${COLUMNAS_PROYECTO_PUBLICO}, especialista:especialistas(nombre_negocio, oficio), etapas(*), linea_tiempo(*), avances(*)` as string
      )
      .eq('token_publico', token)
      .single();
    // El select se arma con texto, así que el tipo se declara a mano.
    const proyecto = data as any;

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

    return NextResponse.json({ proyecto, simulacion: enSimulacion() });
  } catch (error: any) {
    console.error('Error al consultar proyecto por token:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
