/** Comprobaciones de servidor para las rutas que tocan un pedido. */
import { NextRequest } from 'next/server';
import { acceso, COOKIE_SESION, MENSAJE_ACCESO } from './sesionDemo';
import { getServiceSupabase } from './supabase';

/** null si trae sesión o PIN de especialista; si no, 401. */
export async function rechazarSinSesion(req: NextRequest): Promise<Response | null> {
  const resultado = await acceso(req.headers, req.cookies.get(COOKIE_SESION)?.value);
  if (resultado === 'ok') return null;
  return Response.json({ error: MENSAJE_ACCESO[resultado], pin: true }, { status: 401 });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** La etapa, solo si pertenece al pedido de ese token. */
export async function etapaDelPedido(token: unknown, etapaId: unknown) {
  if (typeof token !== 'string' || !token || typeof etapaId !== 'string' || !UUID.test(etapaId)) return null;
  const supabase = getServiceSupabase();
  const { data: proyecto } = await supabase.from('proyectos').select('id').eq('token_publico', token).maybeSingle();
  if (!proyecto) return null;
  const { data: etapa } = await supabase
    .from('etapas')
    .select('id, numero, nombre, monto, estado')
    .eq('id', etapaId)
    .eq('proyecto_id', proyecto.id)
    .maybeSingle();
  return etapa ? { proyectoId: proyecto.id as string, etapa } : null;
}
