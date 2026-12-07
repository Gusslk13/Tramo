import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { etapaDelPedido } from '@/lib/accesoPedido';
import { limitar } from '@/lib/limite';

export async function POST(req: NextRequest) {
  const exceso = limitar(req, 'mensajes', 10);
  if (exceso) return exceso;

  try {
    // Lo decide el cliente: la llave es el token de su pedido.
    const { token, avanceId, etapaId, accion, motivoCambios } = await req.json();

    if (accion !== 'aprobar' && accion !== 'pedir_cambios') {
      return NextResponse.json({ error: 'Acción inválida' }, { status: 400 });
    }
    const pedido = await etapaDelPedido(token, etapaId);
    if (!pedido) return NextResponse.json({ error: 'Esa etapa no es de este pedido.' }, { status: 403 });
    const proyectoId = pedido.proyectoId;
    const supabase = getServiceSupabase();

    const { data: avance } = await supabase
      .from('avances')
      .select('id, estado')
      .eq('id', String(avanceId))
      .eq('etapa_id', etapaId)
      .eq('proyecto_id', proyectoId)
      .maybeSingle();
    if (!avance) return NextResponse.json({ error: 'Ese avance no es de este pedido.' }, { status: 403 });
    // Repetir una aprobación no cambia nada (el cliente puede volver para pagar).
    if (accion === 'aprobar' && avance.estado === 'aprobado') {
      return NextResponse.json({ success: true, estado: 'aprobado' });
    }
    if (avance.estado !== 'en_revision' || pedido.etapa.estado === 'pagada') {
      return NextResponse.json({ error: 'Este avance ya fue revisado.' }, { status: 409 });
    }

    const nowIso = new Date().toISOString();

    if (accion === 'aprobar') {
      // 1. Aprobar avance
      await supabase
        .from('avances')
        .update({
          estado: 'aprobado',
          fecha_aprobacion: nowIso,
        })
        .eq('id', avanceId);

      // 2. Registrar en la línea de tiempo la fecha y hora de la confirmación
      const { data: etapa } = await supabase.from('etapas').select('numero, nombre, monto').eq('id', etapaId).single();
      await supabase.from('linea_tiempo').insert({
        proyecto_id: proyectoId,
        etapa_id: etapaId,
        tipo_evento: 'avance_aprobado',
        titulo: `Avance aprobado por el cliente (Etapa ${etapa?.numero})`,
        descripcion: `El cliente confirmó la entrega satisfactoria de lo acordado el ${new Date().toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}. Procediendo al cobro con CoDi por $${Number(etapa?.monto).toLocaleString('es-MX')} MXN.`,
        autor: 'cliente',
      });

      return NextResponse.json({ success: true, estado: 'aprobado' });
    } else if (accion === 'pedir_cambios') {
      if (!motivoCambios) {
        return NextResponse.json({ error: 'Debes indicar el motivo de los ajustes solicitados' }, { status: 400 });
      }

      await supabase
        .from('avances')
        .update({
          estado: 'cambios_solicitados',
          motivo_cambios: motivoCambios,
        })
        .eq('id', avanceId);

      await supabase
        .from('etapas')
        .update({
          estado: 'cambios_solicitados',
        })
        .eq('id', etapaId);

      const { data: etapa } = await supabase.from('etapas').select('numero').eq('id', etapaId).single();
      await supabase.from('linea_tiempo').insert({
        proyecto_id: proyectoId,
        etapa_id: etapaId,
        tipo_evento: 'cambios_solicitados',
        titulo: `Ajustes solicitados en Etapa ${etapa?.numero}`,
        descripcion: `El cliente solicitó ajustes: "${motivoCambios}". El especialista realizará las correcciones necesarias antes del cobro.`,
        autor: 'cliente',
      });

      return NextResponse.json({ success: true, estado: 'cambios_solicitados' });
    }

    return NextResponse.json({ error: 'Acción inválida' }, { status: 400 });
  } catch (error: any) {
    console.error('Error al revisar avance:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
