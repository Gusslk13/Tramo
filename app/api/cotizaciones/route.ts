import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { getServiceSupabase } from '@/lib/supabase';
import { rechazarSinSesion } from '@/lib/accesoPedido';
import { limitar } from '@/lib/limite';

// La lista cambia con cada alta: que no se congele al compilar.
export const dynamic = 'force-dynamic';

function generarToken(): string {
  // El token es la llave del pedido: aleatorio de verdad.
  return randomBytes(12).toString('base64url');
}

export async function POST(req: NextRequest) {
  const rechazo = limitar(req, 'mensajes', 10) ?? (await rechazarSinSesion(req));
  if (rechazo) return rechazo;

  try {
    const supabase = getServiceSupabase();
    const body = await req.json();
    const { 
      titulo, 
      descripcion, 
      cliente_nombre, 
      cliente_telefono, 
      etapas 
    } = body;

    if (!titulo || !cliente_nombre || !cliente_telefono || !etapas || !etapas.length) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const monto_total = etapas.reduce((sum: number, e: any) => sum + Number(e.monto || 0), 0);
    const token_publico = generarToken();

    // 1. Crear proyecto
    const { data: proyecto, error: pErr } = await supabase
      .from('proyectos')
      .insert({
        token_publico,
        especialista_id: '00000000-0000-0000-0000-000000000001',
        titulo,
        descripcion: descripcion || '',
        cliente_nombre,
        cliente_telefono,
        monto_total,
        estado: 'enviada',
      })
      .select()
      .single();

    if (pErr || !proyecto) {
      throw new Error(pErr?.message || 'Error al guardar cotización');
    }

    // 2. Insertar etapas
    const etapasToInsert = etapas.map((e: any, index: number) => ({
      proyecto_id: proyecto.id,
      numero: index + 1,
      nombre: e.nombre,
      monto: Number(e.monto),
      dias_entrega: Number(e.dias_entrega || 3),
      estado: 'pendiente',
    }));

    const { data: etapasInsertadas, error: eErr } = await supabase
      .from('etapas')
      .insert(etapasToInsert)
      .select();

    if (eErr) {
      throw new Error(eErr.message);
    }

    // 3. Registrar en línea de tiempo
    await supabase.from('linea_tiempo').insert({
      proyecto_id: proyecto.id,
      tipo_evento: 'cotizacion_creada',
      titulo: 'Cotización creada y enviada',
      descripcion: `Cotización de ${etapas.length} etapas por $${monto_total.toLocaleString('es-MX')} MXN para ${cliente_nombre}.`,
      autor: 'especialista',
    });

    // El teléfono del cliente no se devuelve: la respuesta es pública.
    const { cliente_telefono: _omitido, ...proyectoPublico } = proyecto;

    return NextResponse.json({
      success: true,
      proyecto: {
        ...proyectoPublico,
        etapas: etapasInsertadas,
      },
      linkCliente: `/c/${token_publico}`,
    });
  } catch (error: any) {
    console.error('Error al crear cotización:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const rechazo = await rechazarSinSesion(req);
  if (rechazo) return rechazo;

  try {
    const supabase = getServiceSupabase();
    const { data: proyectos, error } = await supabase
      .from('proyectos')
      .select(
        'id, token_publico, especialista_id, titulo, descripcion, cliente_nombre, monto_total, estado, fecha_aceptacion, created_at, updated_at, etapas(*)'
      )
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ proyectos });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
