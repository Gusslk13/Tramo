import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { limitar } from '@/lib/limite';

/** Solicitud de visita. El servidor valida y arma el registro; el navegador no escribe en la base. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HORARIOS = ['9:00 a 11:00', '11:00 a 13:00', '13:00 a 15:00', '16:00 a 18:00'];

export async function POST(req: NextRequest) {
  const exceso = limitar(req, 'mensajes', 10);
  if (exceso) return exceso;

  const body = await req.json().catch(() => ({}));
  const profesionistaId = String(body.profesionistaId || '');
  const fecha = String(body.fecha || '');
  const horario = String(body.horario || '');
  const colonia = String(body.colonia || '').trim();
  const detalle = String(body.detalle || '').trim();

  const valido =
    UUID.test(profesionistaId) &&
    /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
    HORARIOS.includes(horario) &&
    colonia.length > 0 &&
    colonia.length <= 80 &&
    detalle.length <= 500;
  if (!valido) return NextResponse.json({ error: 'Revisa los datos de la visita.' }, { status: 400 });

  try {
    const { error } = await getServiceSupabase()
      .from('solicitudes')
      .insert({
        profesionista_id: profesionistaId,
        tipo: 'visita',
        colonia,
        resumen: `Visita el ${fecha}, de ${horario}, en ${colonia}`,
        detalle: { fecha, horario, detalle },
      });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error en /api/solicitudes:', error);
    return NextResponse.json({ error: 'No se pudo guardar la solicitud.' }, { status: 500 });
  }
}
