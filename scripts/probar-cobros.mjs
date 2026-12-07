/**
 * Prueba el camino de un pago: webhook firmado, consulta de respaldo y guardado en la base,
 * para un QR y una notificación push de /dev/pagos y para las etapas de un pedido.
 *
 *   python -I scripts/pey-falso.py        (en otra terminal)
 *   node scripts/probar-cobros.mjs [http://localhost:3100]
 *
 * El servidor debe correr con PAGOS_MODO=pey, PEY_API_BASE_URL=http://127.0.0.1:4010, un DEMO_PIN
 * y un PEY_WEBHOOK_SECRET de prueba (por ejemplo en .env.development.local).
 * Solo habla con el Pey falso: se niega a correr contra la dirección real de Pey.
 */
import { createClient } from '@supabase/supabase-js';
import { Webhook } from 'standardwebhooks';
import { leerEnv } from './env.mjs';

const BASE = process.argv[2] || 'http://localhost:3100';
const PEY_FALSO = 'http://127.0.0.1:4010';
const env = leerEnv();
if (env.PEY_API_BASE_URL !== PEY_FALSO || env.PAGOS_MODO !== 'pey' || !env.DEMO_PIN || !env.PEY_WEBHOOK_SECRET) {
  console.error(`Necesita PAGOS_MODO=pey, PEY_API_BASE_URL=${PEY_FALSO}, DEMO_PIN y PEY_WEBHOOK_SECRET de prueba. No se hace nada.`);
  process.exit(2);
}
const modo = await (await fetch(`${BASE}/api/dev/pagos`)).json().catch(() => ({}));
if (modo.pagosModo !== 'pey' || modo.peyBaseUrl !== PEY_FALSO) {
  console.error('El servidor no está usando el Pey falso. No se hace nada.');
  process.exit(2);
}

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const PIN = { 'x-demo-pin': env.DEMO_PIN };
const corrida = Math.floor(Math.random() * 200) + 1;
let grupo = 0;
const ip = () => ({ 'x-forwarded-for': `10.${corrida}.1.${++grupo}` });

let fallas = 0;
const anotar = (bien, texto, detalle = '') => {
  if (!bien) fallas++;
  console.log(`${bien ? 'BIEN ' : 'FALLA'}  ${texto}${detalle !== '' ? `  [${detalle}]` : ''}`);
};
const pedir = async (ruta, { cuerpo, headers = {}, crudo } = {}) => {
  const post = cuerpo !== undefined || crudo !== undefined;
  const r = await fetch(BASE + ruta, {
    method: post ? 'POST' : 'GET',
    headers: { ...(post ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: post ? crudo ?? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await r.text();
  let json = {};
  try { json = JSON.parse(texto); } catch {}
  return { estado: r.status, json, texto };
};
const pagarEnPeyFalso = (id) => fetch(`${PEY_FALSO}/_pagar/${id}`, { method: 'POST', body: '{}' });

// Un evento como los de la documentación de Pey, firmado con Standard Webhooks.
const enviarWebhook = (evento) => {
  const crudo = JSON.stringify(evento);
  const ahora = new Date();
  const id = `msg_${Math.random().toString(36).slice(2)}`;
  return pedir('/api/pagos/webhook', {
    crudo,
    headers: {
      'webhook-id': id,
      'webhook-timestamp': String(Math.floor(ahora.getTime() / 1000)),
      'webhook-signature': new Webhook(env.PEY_WEBHOOK_SECRET).sign(id, ahora, crudo),
    },
  });
};
const eventoQr = (codiQrId, transactionId, externalMetadata) => ({
  amount: 0.01, apiKeyId: 'KEYPRUEBA', codiQrId, concept: 'Prueba', datePaid: Math.floor(Date.now() / 1000), numRef: '12345',
  transactionId, type: 'codi.qr.payment_received',
  metadata: { clabe: '000000000000000000', bankCode: 40012, accountType: 40, description: 'Prueba', trackingKey: '0192191042', externalMetadata },
});
const eventoPn = (transactionId, externalMetadata) => ({
  amount: 0.01, apiKeyId: 'KEYPRUEBA', concept: 'Prueba', datePaid: Math.floor(Date.now() / 1000), numRef: '12345',
  transactionId, type: 'codi.pn.payment_received',
  metadata: { clabe: '000000000000000000', bankCode: 40012, accountType: 40, description: 'Prueba', trackingKey: '0192191042', externalMetadata },
});

const fila = async (col, valor) => (await db.from('pagos_codi').select('*').eq(col, valor).order('created_at', { ascending: false }).limit(1).maybeSingle()).data;
const lista = async () => (await pedir('/api/dev/pagos?cobros=1', { headers: { ...PIN, ...ip() } })).json.cobros ?? [];
const cobroDev = (tipo) => pedir('/api/dev/pagos', { cuerpo: { tipo, phoneNumber: '5500000000', amount: 0.01 }, headers: { ...PIN, ...ip() } });
const avisosDePago = async (proyectoId) =>
  (await db.from('linea_tiempo').select('id').eq('proyecto_id', proyectoId).in('tipo_evento', ['anticipo_pagado', 'etapa_pagada'])).data.length;
const dev = { source: 'tramo-dev-pagos', devTest: 'true' };

const proyectos = [];
const refs = [];
try {
  console.log('\n1. QR de /dev/pagos: el webhook lo marca pagado');
  const q1 = await cobroDev('QR');
  const qr1 = q1.json.data?.id;
  refs.push(qr1);
  anotar(q1.estado === 200 && q1.json.guardado === true, 'el cobro se crea y se guarda', `${q1.estado}`);
  const f1 = await fila('pey_resource_id', qr1);
  anotar(f1?.estado === 'PENDING' && f1?.pey_transaction_id === null, 'queda pendiente y sin transacción falsa (el QR aún no tiene)');
  anotar((await lista()).some((c) => c.referencia === qr1 && c.estado === 'PENDING'), 'aparece en la lista guardada como pendiente');
  const w1 = await enviarWebhook(eventoQr(qr1, '01ULIDDEPAGO1', dev));
  anotar(w1.estado === 200 && w1.json.guardado === true, 'webhook firmado de QR → 200 y encontró el cobro', `${w1.estado} ${w1.texto.slice(0, 80)}`);
  const f1b = await fila('pey_resource_id', qr1);
  anotar(f1b?.estado === 'PAID' && f1b?.pey_transaction_id === '01ULIDDEPAGO1', 'la base dice PAID con la transacción del pago');
  anotar(!JSON.stringify(f1b?.raw_data).includes('000000000000000000'), 'no se guardó la CLABE del pagador');
  const c1 = await pedir(`/api/pagos/consultar?qrId=${qr1}`, { headers: { ...PIN, ...ip() } });
  anotar(c1.json.status === 'PAID' && c1.json.origen === 'webhook', 'la consulta lo ve PAID por lo que guardó el webhook', c1.json.status);
  anotar((await lista()).some((c) => c.referencia === qr1 && c.estado === 'PAID'), 'la lista guardada lo muestra PAID (sobrevive a recargar)');

  console.log('\n2. QR de /dev/pagos: el webhook falla y la consulta de respaldo lo detecta');
  const q2 = await cobroDev('QR');
  const qr2 = q2.json.data?.id;
  refs.push(qr2);
  const antes = await pedir(`/api/pagos/consultar?qrId=${qr2}`, { headers: { ...PIN, ...ip() } });
  anotar(antes.json.status === 'PENDING', 'sin pago sigue pendiente', antes.json.status);
  await pagarEnPeyFalso(qr2);
  const c2 = await pedir(`/api/pagos/consultar?qrId=${qr2}`, { headers: { ...PIN, ...ip() } });
  anotar(c2.json.status === 'PAID' && c2.json.origen === 'consulta', 'tras pagarse, la consulta a Pey lo detecta', `${c2.json.status} ${c2.json.origen}`);
  const f2 = await fila('pey_resource_id', qr2);
  anotar(f2?.estado === 'PAID' && f2?.pey_transaction_id?.startsWith('01TXQR'), 'y lo deja guardado como PAID con su transacción');

  console.log('\n3. Notificación push de /dev/pagos');
  const p1 = await cobroDev('PN');
  const tx1 = p1.json.data?.transactionId;
  refs.push(tx1);
  anotar(p1.estado === 200 && p1.json.guardado === true, 'el push se crea y se guarda', `${p1.estado}`);
  const wp = await enviarWebhook(eventoPn(tx1, dev));
  anotar(wp.estado === 200 && (await fila('pey_transaction_id', tx1))?.estado === 'PAID', 'webhook firmado de push → PAID en la base', `${wp.estado}`);
  const p2 = await cobroDev('PN');
  const tx2 = p2.json.data?.transactionId;
  refs.push(tx2);
  await pagarEnPeyFalso(tx2);
  const cp = await pedir(`/api/pagos/consultar?transactionId=${tx2}`, { headers: { ...PIN, ...ip() } });
  anotar(cp.json.status === 'PAID', 'push sin webhook: la consulta lo detecta', cp.json.status);

  console.log('\n4. Etapas de un pedido');
  const crear = async (sufijo) => {
    const r = await pedir('/api/cotizaciones', {
      headers: { ...PIN, ...ip() },
      cuerpo: { titulo: `prueba-cobros-${Date.now()}-${sufijo}`, cliente_nombre: 'prueba', cliente_telefono: '5500000000', etapas: [{ nombre: 'Anticipo', monto: 2 }, { nombre: 'Entrega', monto: 1 }] },
    });
    const p = r.json.proyecto;
    proyectos.push(p.id);
    p.etapas.sort((a, b) => a.numero - b.numero);
    return p;
  };
  const A = await crear('A');
  const [a1, a2] = A.etapas;
  const qa = await pedir('/api/pagos/codi-qr', { cuerpo: { etapaId: a1.id, proyectoId: A.id }, headers: { ...PIN, ...ip() } });
  const filaA = await fila('etapa_id', a1.id);
  anotar(qa.estado === 200 && filaA?.pey_transaction_id === null && Boolean(filaA?.pey_resource_id), 'el QR de la etapa guarda su ID de QR y no una transacción inventada', `${qa.estado}`);
  const sinPagar = await pedir(`/api/pagos/consultar?etapaId=${a1.id}`);
  anotar(sinPagar.json.status === 'PENDING', 'sin pago, la etapa sigue pendiente');
  await pagarEnPeyFalso(filaA.pey_resource_id);
  const conPago = await pedir(`/api/pagos/consultar?etapaId=${a1.id}`);
  anotar(conPago.json.status === 'PAID', 'sin webhook, la consulta de respaldo detecta el QR pagado', conPago.json.status);
  const { data: etA } = await db.from('etapas').select('numero, estado').eq('proyecto_id', A.id).order('numero');
  anotar(etA[0].estado === 'pagada' && etA[1].estado === 'en_chamba', 'la etapa 1 queda pagada y se activa la 2', etA.map((e) => e.estado).join(', '));
  anotar((await avisosDePago(A.id)) === 1, 'un solo aviso de pago en la línea de tiempo', String(await avisosDePago(A.id)));
  const tarde = await enviarWebhook(eventoQr(filaA.pey_resource_id, '01ULIDETAPAA', { projectId: A.id, stageId: a1.id, tipo: 'etapa' }));
  anotar(tarde.estado === 200 && tarde.json.alreadyPaid === true && (await avisosDePago(A.id)) === 1, 'si el webhook llega después, no duplica nada', `${tarde.estado}`);

  const B = await crear('B');
  const [b1] = B.etapas;
  await pedir('/api/pagos/codi-qr', { cuerpo: { etapaId: b1.id, proyectoId: B.id }, headers: { ...PIN, ...ip() } });
  const filaB = await fila('etapa_id', b1.id);
  const ev = eventoQr(filaB.pey_resource_id, '01ULIDETAPAB', { projectId: B.id, stageId: b1.id, tipo: 'etapa' });
  const wb = await enviarWebhook(ev);
  const { data: etB } = await db.from('etapas').select('numero, estado').eq('proyecto_id', B.id).order('numero');
  anotar(wb.estado === 200 && etB[0].estado === 'pagada' && etB[1].estado === 'en_chamba', 'el webhook de QR marca la etapa pagada y activa la siguiente', `${wb.estado}`);
  const repetido = await enviarWebhook(ev);
  anotar(repetido.json.alreadyPaid === true && (await avisosDePago(B.id)) === 1, 'el mismo webhook repetido no cambia nada');

  const C = await crear('C');
  const [c1e] = C.etapas;
  const pnc = await pedir('/api/pagos/codi-pn', { cuerpo: { etapaId: c1e.id, proyectoId: C.id, phoneNumber: '5500000000' }, headers: { ...PIN, ...ip() } });
  const filaC = await fila('etapa_id', c1e.id);
  const wc = await enviarWebhook(eventoPn(filaC.pey_transaction_id, { projectId: C.id, stageId: c1e.id, tipo: 'etapa' }));
  anotar(pnc.estado === 200 && wc.estado === 200 && (await db.from('etapas').select('estado').eq('id', c1e.id).single()).data.estado === 'pagada', 'el webhook de push marca la etapa pagada', `${wc.estado}`);

  console.log('\n5. Rechazos');
  const sin = await pedir('/api/pagos/webhook', { crudo: JSON.stringify(eventoQr(qr1, 'x', dev)) });
  anotar(sin.estado === 401, 'webhook sin firma → 401', sin.estado);
  const lSinPin = await pedir('/api/dev/pagos?cobros=1', { headers: ip() });
  anotar(lSinPin.estado === 401, 'la lista de cobros guardados sin PIN → 401', lSinPin.estado);
} finally {
  for (const r of refs.filter(Boolean)) {
    await db.from('pagos_codi').delete().or(`pey_resource_id.eq.${r},pey_transaction_id.eq.${r}`);
  }
  for (const id of proyectos) {
    await db.from('pagos_codi').delete().eq('proyecto_id', id);
    await db.from('proyectos').delete().eq('id', id);
  }
  console.log('\nDatos de prueba borrados.');
}

console.log(fallas ? `\n${fallas} comprobación(es) fallaron.` : '\nTodos los caminos de pago funcionan.');
process.exit(fallas ? 1 : 0);
