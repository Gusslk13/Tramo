/**
 * Recorre el flujo de un pedido por las rutas del servidor, en modo simulado
 * (necesita DEMO_PIN en el entorno del servidor):
 * cotizar, cobrar el anticipo, subir avance, aprobarlo y pedir una visita.
 * Al final borra lo que creó.
 *
 *   node scripts/probar-flujos.mjs [http://localhost:3100]
 */
import { createClient } from '@supabase/supabase-js';
import { leerEnv } from './env.mjs';

const BASE = process.argv[2] || 'http://localhost:3100';
const env = leerEnv();
const PIN = { 'x-demo-pin': env.DEMO_PIN || '' };
const servidor = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const MARCA = `prueba-flujo-${Date.now()}`;
let fallas = 0;
const anotar = (bien, texto, detalle = '') => {
  if (!bien) fallas++;
  console.log(`${bien ? 'BIEN ' : 'FALLA'}  ${texto}${detalle ? `  [${detalle}]` : ''}`);
};
const enviar = async (ruta, cuerpo) => {
  const r = await fetch(BASE + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json', ...PIN }, body: JSON.stringify(cuerpo) });
  return { estado: r.status, json: await r.json().catch(() => ({})) };
};
const fila = async (tabla, id) => (await servidor.from(tabla).select('*').eq('id', id).single()).data;

const modo = await (await fetch(`${BASE}/api/dev/pagos`)).json().catch(() => ({}));
if (modo.pagosModo === 'pey') {
  console.error('El servidor está en modo real. Esta prueba solo corre en simulado.');
  process.exit(2);
}

let proyectoId;
try {
  const c = await enviar('/api/cotizaciones', {
    titulo: MARCA,
    cliente_nombre: MARCA,
    cliente_telefono: '5500000000',
    etapas: [{ nombre: 'Anticipo', monto: 2 }, { nombre: 'Entrega', monto: 1 }],
  });
  anotar(c.estado === 200, 'crear cotización', c.json.error);
  const p = c.json.proyecto;
  proyectoId = p.id;
  const [e1, e2] = p.etapas.sort((a, b) => a.numero - b.numero);

  const publico = await (await fetch(`${BASE}/api/cotizaciones/${p.token_publico}`)).json();
  anotar(publico.proyecto?.etapas?.length === 2, 'abrir el pedido por su token');

  const pn = await enviar('/api/pagos/codi-pn', { etapaId: e1.id, proyectoId, phoneNumber: '5500000000' });
  const { data: pagos } = await servidor.from('pagos_codi').select('id').eq('etapa_id', e1.id);
  anotar(pn.estado === 200 && pagos?.length === 1, 'crear el cobro y guardarlo', pn.json.error);
  const qr = await enviar('/api/pagos/codi-qr', { etapaId: e1.id, proyectoId });
  anotar(qr.estado === 200, 'crear el cobro por QR', qr.json.error);

  const w = await enviar('/api/pagos/simular-webhook', { etapaId: e1.id, proyectoId, amount: 2 });
  anotar((await fila('etapas', e1.id)).estado === 'pagada', 'el aviso marca la etapa como pagada', w.json.error);
  const consulta = await (await fetch(`${BASE}/api/pagos/consultar?etapaId=${e1.id}`)).json();
  anotar(consulta.status === 'PAID', 'consultar el pago');

  const a = await enviar('/api/avances', { token: p.token_publico, etapaId: e2.id, notas: MARCA });
  anotar(a.estado === 200 && (await fila('etapas', e2.id)).estado === 'en_revision', 'subir avance', a.json.error);
  const r = await enviar('/api/avances/revisar', { token: p.token_publico, avanceId: a.json.avance?.id, etapaId: e2.id, accion: 'pedir_cambios', motivoCambios: MARCA });
  anotar((await fila('etapas', e2.id)).estado === 'cambios_solicitados', 'pedir cambios', r.json.error);

  for (const ruta of [`/c/${p.token_publico}`, `/c/${p.token_publico}/pedido`, `/c/${p.token_publico}/pagar/confirmado?etapaId=${e1.id}`, `/especialista/pedido/${p.id}`, '/especialista/panel']) {
    const res = await fetch(BASE + ruta, { headers: PIN });
    const html = await res.text();
    anotar(res.status === 200 && html.includes(MARCA), `ver ${ruta.replace(p.token_publico, '…').replace(p.id, '…').replace(e1.id, '…')}`, String(res.status));
  }

  const { data: pro } = await servidor.from('profesionistas').select('id').eq('slug', 'herreria-quiroz').single();
  const s = await enviar('/api/solicitudes', { profesionistaId: pro.id, fecha: '2030-01-15', horario: '9:00 a 11:00', colonia: MARCA, detalle: '' });
  const { data: guardadas } = await servidor.from('solicitudes').select('id').eq('colonia', MARCA);
  anotar(s.estado === 200 && guardadas?.length === 1, 'pedir una visita', s.json.error);
} finally {
  await servidor.from('solicitudes').delete().eq('colonia', MARCA);
  if (proyectoId) {
    await servidor.from('pagos_codi').delete().eq('proyecto_id', proyectoId);
    await servidor.from('proyectos').delete().eq('id', proyectoId);
  }
  console.log('\nDatos de prueba borrados.');
}

console.log(fallas ? `\n${fallas} paso(s) fallaron.` : '\nTodos los pasos del pedido funcionan.');
process.exit(fallas ? 1 : 0);
