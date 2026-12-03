/**
 * Intenta abusar de las rutas y confirma que todo se rechaza.
 *
 *   node scripts/probar-rutas.mjs [http://localhost:3100]
 *
 * El servidor debe estar en modo real (PAGOS_MODO=pey) con DEMO_PIN y PEY_WEBHOOK_SECRET;
 * en simulado el webhook acepta todo a propósito. Para probar en local usa llaves inventadas
 * en .env.development.local. Este script nunca pide un cobro con el PIN correcto.
 * Crea dos pedidos de prueba y los borra al terminar.
 */
import { createClient } from '@supabase/supabase-js';
import { Webhook } from 'standardwebhooks';
import { leerEnv } from './env.mjs';

const BASE = process.argv[2] || 'http://localhost:3100';
const env = leerEnv();
const PIN = env.DEMO_PIN;
if (!PIN || !env.PEY_WEBHOOK_SECRET || !env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Faltan DEMO_PIN, PEY_WEBHOOK_SECRET o SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(2);
}
const modo = await (await fetch(`${BASE}/api/dev/pagos`)).json().catch(() => ({}));
if (modo.pagosModo === 'simulado' || !modo.pagosModo) {
  console.error('El servidor está en modo simulado. Arráncalo con PAGOS_MODO=pey para probar los rechazos.');
  process.exit(2);
}

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const MARCA = `prueba-rutas-${Date.now()}`;
const TELEFONO = `55${String(Date.now()).slice(-8)}`;

let fallas = 0;
const anotar = (bien, texto, detalle = '') => {
  if (!bien) fallas++;
  console.log(`${bien ? 'BIEN ' : 'FALLA'}  ${texto}${detalle !== '' ? `  [${detalle}]` : ''}`);
};

// Cada grupo de pruebas usa su propia dirección para no gastar el límite de otro.
const corrida = Math.floor(Math.random() * 200) + 1;
const ip = (grupo) => ({ 'x-forwarded-for': `10.${corrida}.0.${grupo}` });

async function pedir(ruta, { cuerpo, headers = {}, crudo } = {}) {
  const post = cuerpo !== undefined || crudo !== undefined;
  const r = await fetch(BASE + ruta, {
    method: post ? 'POST' : 'GET',
    redirect: 'manual',
    headers: { ...(post ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: post ? crudo ?? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await r.text();
  let json = {};
  try { json = JSON.parse(texto); } catch {}
  return { estado: r.status, texto, json, headers: r.headers };
}
const estadoEtapa = async (id) => (await db.from('etapas').select('estado').eq('id', id).single()).data?.estado;
const cuantos = async (tabla, proyectoId) =>
  (await db.from(tabla).select('id', { count: 'exact', head: true }).eq('proyecto_id', proyectoId)).count;

const creados = [];
async function crearPedido(sufijo) {
  const r = await pedir('/api/cotizaciones', {
    headers: { 'x-demo-pin': PIN, ...ip(1) },
    cuerpo: {
      titulo: `${MARCA}-${sufijo}`,
      cliente_nombre: MARCA,
      cliente_telefono: TELEFONO,
      etapas: [{ nombre: 'Anticipo', monto: 2 }, { nombre: 'Entrega', monto: 1 }],
    },
  });
  if (r.estado !== 200) throw new Error(`No se pudo crear el pedido de prueba: ${r.estado} ${r.texto}`);
  const p = r.json.proyecto;
  creados.push(p.id);
  p.etapas.sort((a, b) => a.numero - b.numero);
  return p;
}

try {
  const a = await crearPedido('A');
  const b = await crearPedido('B');
  const [a1, a2] = a.etapas;
  const [b1] = b.etapas;

  console.log('\n1. Simulación apagada en producción');
  for (const grupo of [{ etapaId: a1.id, proyectoId: a.id, amount: 2 }, {}]) {
    const r = await pedir('/api/pagos/simular-webhook', { cuerpo: grupo, headers: { 'x-demo-pin': PIN } });
    anotar(r.estado === 404, `simular-webhook ${grupo.etapaId ? 'con una etapa real' : 'vacío'} (con PIN) → 404`, r.estado);
  }
  anotar((await estadoEtapa(a1.id)) === a1.estado, 'la etapa sigue sin pagar', await estadoEtapa(a1.id));

  console.log('\n2. Webhook de Pey');
  const evento = JSON.stringify({
    type: 'codi.pn.payment_received',
    data: { transactionId: `tx_${MARCA}`, amount: 2, metadata: { stageId: a1.id, projectId: a.id } },
  });
  const antes = await cuantos('linea_tiempo', a.id);
  const ahora = new Date();
  const cabeceras = (secreto, cuerpo, fecha = ahora) => ({
    'webhook-id': 'msg_prueba',
    'webhook-timestamp': String(Math.floor(fecha.getTime() / 1000)),
    'webhook-signature': new Webhook(secreto).sign('msg_prueba', fecha, cuerpo),
  });
  const otroSecreto = `whsec_${Buffer.from('otro-secreto-inventado-123').toString('base64')}`;
  const intentos = [
    ['sin firma', {}, evento],
    ['con firma inventada', { 'webhook-id': 'msg_prueba', 'webhook-timestamp': String(Math.floor(Date.now() / 1000)), 'webhook-signature': 'v1,AAAA' }, evento],
    ['firmado con otro secreto', cabeceras(otroSecreto, evento), evento],
    ['con el cuerpo alterado después de firmar', cabeceras(env.PEY_WEBHOOK_SECRET, evento), evento.replace('"amount":2', '"amount":999')],
    ['con una firma vieja reenviada', cabeceras(env.PEY_WEBHOOK_SECRET, evento, new Date(Date.now() - 3600_000)), evento],
  ];
  for (const [nombre, headers, crudo] of intentos) {
    const r = await pedir('/api/pagos/webhook', { crudo, headers });
    anotar(r.estado === 401, `aviso de pago ${nombre} → 401`, r.estado);
  }
  anotar(
    (await estadoEtapa(a1.id)) === a1.estado && (await cuantos('linea_tiempo', a.id)) === antes,
    'nada cambió en la etapa ni en el historial',
  );

  console.log('\n3. Zona del especialista sin PIN');
  const privadas = ['/api/cotizaciones', '/especialista/panel', `/especialista/pedido/${a.id}`, `/especialista/pedido/${a.id}/subir-avance`, '/cotizaciones/nueva'];
  for (const ruta of privadas) {
    const r = await pedir(ruta, { headers: ip(2) });
    anotar(r.estado === 401 && !r.texto.includes(MARCA), `${ruta.replace(a.id, '…')} → 401 sin datos`, r.estado);
  }
  const rsc = await pedir('/especialista/panel', { headers: { RSC: '1', ...ip(2) } });
  anotar(rsc.estado === 401, 'el panel pedido como navegación interna → 401', rsc.estado);
  const salto = await pedir('/especialista/panel', { headers: { 'x-middleware-subrequest': 'middleware:middleware:middleware:middleware:middleware', ...ip(2) } });
  anotar(salto.estado === 401, 'intento de saltarse el middleware → 401', salto.estado);
  const falsa = await pedir('/api/cotizaciones', { headers: { cookie: `tramo_demo=9999999999.${'0'.repeat(64)}`, ...ip(2) } });
  anotar(falsa.estado === 401, 'cookie de sesión falsificada → 401', falsa.estado);
  const mal = await pedir('/api/cotizaciones', { headers: { 'x-demo-pin': 'pin-equivocado', ...ip(3) } });
  anotar(mal.estado === 401, 'PIN equivocado → 401', mal.estado);
  const crear = await pedir('/api/cotizaciones', { cuerpo: { titulo: MARCA }, headers: ip(2) });
  anotar(crear.estado === 401, 'crear una cotización sin PIN → 401', crear.estado);
  for (let i = 0; i < 5; i++) await pedir('/api/cotizaciones', { headers: { 'x-demo-pin': `adivina-${i}`, ...ip(4) } });
  const bloqueado = await pedir('/api/cotizaciones', { headers: { 'x-demo-pin': PIN, ...ip(4) } });
  anotar(bloqueado.estado === 401, 'tras 5 PIN fallidos, ni el correcto entra durante 10 minutos', bloqueado.estado);

  const entrar = await pedir('/api/demo/sesion', {
    crudo: new URLSearchParams({ pin: PIN, destino: '//ejemplo.invalid' }).toString(),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...ip(5) },
  });
  const cookie = (entrar.headers.get('set-cookie') || '').split(';')[0];
  anotar(
    entrar.estado === 303 && !entrar.headers.get('location').includes('ejemplo.invalid') && /HttpOnly/i.test(entrar.headers.get('set-cookie') || ''),
    'entrar con PIN da cookie HttpOnly y no redirige a otro sitio',
    entrar.estado,
  );
  const conSesion = await pedir('/api/cotizaciones', { headers: { cookie } });
  anotar(conSesion.estado === 200, 'control: con sesión sí se lista', conSesion.estado);
  anotar(!conSesion.texto.includes(TELEFONO), 'la lista no trae teléfonos de clientes');
  const panel = await pedir('/especialista/panel', { headers: { cookie } });
  anotar(panel.estado === 200, 'control: con sesión se abre el panel', panel.estado);

  console.log('\n4. Vistas públicas por token');
  const { data: dueno } = await db.from('proyectos').select('especialista:especialistas(*)').eq('id', a.id).single();
  const secretos = [
    TELEFONO,
    b.token_publico,
    b.id,
    ...Object.entries(dueno?.especialista || {})
      .filter(([k, v]) => /tel|clabe|phone|whats/i.test(k) && typeof v === 'string' && v.length >= 8)
      .map(([, v]) => v),
  ];
  const publicas = [
    `/api/cotizaciones/${a.token_publico}`,
    `/c/${a.token_publico}`,
    `/c/${a.token_publico}/pedido`,
    `/c/${a.token_publico}/revisar`,
    `/c/${a.token_publico}/pagar`,
    `/c/${a.token_publico}/pagar/confirmado?etapaId=${a1.id}`,
    `/c/${a.token_publico}/pagar/confirmado?etapaId=${b1.id}`,
    `/api/pagos/consultar?etapaId=${a1.id}`,
  ];
  for (const ruta of publicas) {
    const r = await pedir(ruta, { headers: ip(6) });
    const fugas = secretos.filter((s) => r.texto.includes(s)).length;
    anotar(
      r.estado < 500 && fugas === 0,
      `${ruta.replace(a.token_publico, '…').replace(a1.id, 'etapa propia').replace(b1.id, 'etapa ajena')} no expone otro pedido, teléfonos ni CLABE`,
      `${r.estado}${fugas ? `, ${fugas} fuga(s)` : ''}`,
    );
  }
  const sinPagar = await pedir(`/c/${a.token_publico}/pagar/confirmado?etapaId=${a1.id}`);
  anotar(sinPagar.estado >= 300 && sinPagar.estado < 400, 'no hay comprobante de una etapa sin pagar', sinPagar.estado);
  const directa = await pedir('/api/pagos/consultar?transactionId=tx_cualquiera', { headers: ip(6) });
  anotar(directa.estado === 401, 'consultar una transacción de Pey sin PIN → 401', directa.estado);

  console.log('\n5. Avances');
  const foto = ['https://example.com/foto.jpg'];
  const subir = (cuerpo, headers) => pedir('/api/avances', { cuerpo: { notas: MARCA, fotos: foto, ...cuerpo }, headers });
  let r = await subir({ token: a.token_publico, etapaId: a2.id }, ip(7));
  anotar(r.estado === 401, 'subir avance sin PIN → 401', r.estado);
  r = await subir({ etapaId: a2.id }, { 'x-demo-pin': PIN, ...ip(7) });
  anotar(r.estado === 403, 'subir avance sin token del pedido → rechazado', r.estado);
  r = await subir({ token: a.token_publico, etapaId: b1.id }, { 'x-demo-pin': PIN, ...ip(7) });
  anotar(r.estado === 403, 'subir avance a la etapa de un pedido ajeno → rechazado', r.estado);
  anotar((await cuantos('avances', a.id)) === 0 && (await cuantos('avances', b.id)) === 0, 'no quedó ningún avance');

  const bueno = await subir({ token: a.token_publico, etapaId: a2.id }, { 'x-demo-pin': PIN, ...ip(8) });
  anotar(bueno.estado === 200, 'control: con token y PIN sí se sube', bueno.estado);
  const avanceId = bueno.json.avance?.id;
  for (const accion of ['aprobar', 'pedir_cambios']) {
    const revisar = (token, etapaId) =>
      pedir('/api/avances/revisar', { cuerpo: { token, avanceId, etapaId, accion, motivoCambios: MARCA }, headers: ip(9) });
    r = await revisar(undefined, a2.id);
    anotar(r.estado === 403, `${accion} sin token → rechazado`, r.estado);
    r = await revisar(b.token_publico, a2.id);
    anotar(r.estado === 403, `${accion} con el token de otro pedido → rechazado`, r.estado);
    r = await revisar(b.token_publico, b1.id);
    anotar(r.estado === 403, `${accion} un avance ajeno desde el propio pedido → rechazado`, r.estado);
  }
  anotar((await estadoEtapa(a2.id)) === 'en_revision', 'la etapa sigue esperando al cliente', await estadoEtapa(a2.id));

  console.log('\n6. Cobros sin PIN y límite de peticiones');
  const cobros = [
    ['/api/pagos/codi-pn', { etapaId: a1.id, proyectoId: a.id, phoneNumber: TELEFONO }],
    ['/api/pagos/codi-qr', { etapaId: a1.id, proyectoId: a.id }],
    ['/api/dev/pagos', { tipo: 'QR', amount: 1 }],
    ['/api/demo/cobro', { accion: 'QR' }],
  ];
  for (const [i, [ruta, cuerpo]] of cobros.entries()) {
    r = await pedir(ruta, { cuerpo, headers: ip(20 + i) });
    anotar(r.estado === 401, `${ruta} sin PIN → 401`, r.estado);
  }
  const rafaga = async (veces, grupo, ruta, cuerpo) => {
    const estados = [];
    for (let i = 0; i < veces; i++) estados.push((await pedir(ruta, { cuerpo, headers: ip(grupo) })).estado);
    return estados;
  };
  let estados = await rafaga(7, 30, '/api/pagos/codi-qr', { etapaId: a1.id, proyectoId: a.id });
  anotar(estados.at(-1) === 429, 'cobros en ráfaga → 429', estados.join(' '));
  estados = await rafaga(12, 31, '/api/solicitudes', {});
  anotar(estados.at(-1) === 429, 'mensajes en ráfaga → 429', estados.join(' '));
  anotar((await cuantos('pagos_codi', a.id)) === 0, 'no se creó ningún cobro');

  const firmado = await pedir('/api/pagos/webhook', { crudo: evento, headers: cabeceras(env.PEY_WEBHOOK_SECRET, evento, new Date()) });
  anotar(firmado.estado === 200 && (await estadoEtapa(a1.id)) === 'pagada', 'control: el aviso con firma válida sí marca el pago', firmado.estado);
} finally {
  for (const id of creados) {
    await db.from('pagos_codi').delete().eq('proyecto_id', id);
    await db.from('proyectos').delete().eq('id', id);
  }
  console.log('\nDatos de prueba borrados.');
}

console.log(fallas ? `\n${fallas} comprobación(es) fallaron.` : '\nTodos los abusos fueron rechazados.');
process.exit(fallas ? 1 : 0);
