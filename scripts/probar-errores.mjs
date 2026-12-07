/**
 * Prueba los mensajes de error de cobro contra el Pey falso: cada falla de Pey debe llegar
 * al navegador como un mensaje claro, sin JSON, códigos HTTP, rutas ni requestId.
 *
 *   python -I scripts/pey-falso.py        (en otra terminal)
 *   node scripts/probar-errores.mjs [http://localhost:3100]
 *
 * Mismos requisitos que probar-cobros.mjs. Se niega a correr contra el Pey real.
 */
import { leerEnv } from './env.mjs';

const BASE = process.argv[2] || 'http://localhost:3100';
const PEY_FALSO = 'http://127.0.0.1:4010';
const env = leerEnv();
if (env.PEY_API_BASE_URL !== PEY_FALSO || env.PAGOS_MODO !== 'pey' || !env.DEMO_PIN) {
  console.error(`Necesita PAGOS_MODO=pey, PEY_API_BASE_URL=${PEY_FALSO} y DEMO_PIN de prueba. No se hace nada.`);
  process.exit(2);
}
const modo = await (await fetch(`${BASE}/api/dev/pagos`)).json().catch(() => ({}));
if (modo.pagosModo !== 'pey' || modo.peyBaseUrl !== PEY_FALSO) {
  console.error('El servidor no está usando el Pey falso. No se hace nada.');
  process.exit(2);
}

let fallas = 0;
let ip = Math.floor(Math.random() * 200);
const anotar = (bien, texto, detalle = '') => {
  if (!bien) fallas++;
  console.log(`${bien ? 'BIEN ' : 'FALLA'}  ${texto}${detalle ? `  [${detalle}]` : ''}`);
};
const TECNICO = /[{}]|requestid|req_prueba|pey api|\/codi|\/transaction|\b(400|403|418|429|500|503)\b|error en/i;

const ESPERADO = {
  banxico: ['sin-codi', 'Este número no tiene CoDi activado. Activa CoDi en la app de tu banco o paga con el código QR.'],
  telefono: ['telefono', 'Revisa el número: deben ser 10 dígitos, sin lada ni espacios.'],
  sincodi: ['no-disponible', 'Los cobros con CoDi aún no están disponibles para este negocio. Intenta más tarde.'],
  expirado: ['expirado', 'El cobro expiró. Genera uno nuevo para continuar.'],
  limite: ['limite', 'Demasiados intentos. Espera unos segundos e intenta de nuevo.'],
  caido: ['caido', 'No pudimos conectar con el servicio de pagos. Intenta de nuevo o paga con el código QR.'],
  lento: ['caido', 'No pudimos conectar con el servicio de pagos. Intenta de nuevo o paga con el código QR.'],
  raro: ['otro', 'No pudimos generar el cobro. Intenta de nuevo.'],
};

const RUTAS = [
  ['/dev/pagos PN', '/api/dev/pagos', { tipo: 'PN', phoneNumber: '5512345678', amount: 0.01 }],
  ['/dev/pagos QR', '/api/dev/pagos', { tipo: 'QR', amount: 0.01 }],
  ['demo escena 4 PN', '/api/demo/cobro', { accion: 'PN', telefono: '5512345678' }],
  ['demo escena 4 QR', '/api/demo/cobro', { accion: 'QR' }],
];

async function probar(modoFalla, [nombre, ruta, cuerpo]) {
  await fetch(`${PEY_FALSO}/_falla/${modoFalla}`, { method: 'POST', body: '{}' });
  const r = await fetch(`${BASE}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-demo-pin': env.DEMO_PIN, 'x-forwarded-for': `10.77.${++ip % 250}.9` },
    body: JSON.stringify(cuerpo),
  });
  const texto = await r.text();
  let j = {};
  try {
    j = JSON.parse(texto);
  } catch {}
  const [codigo, mensaje] = ESPERADO[modoFalla];
  const bien = !r.ok && j.codigo === codigo && j.error === mensaje && j.mensaje === mensaje && j.titulo;
  const visible = [j.error, j.titulo, j.mensaje].join(' ');
  anotar(bien, `${modoFalla.padEnd(8)} ${nombre}: "${j.titulo}"`, bien ? '' : texto.slice(0, 160));
  anotar(!TECNICO.test(visible) && !/req_prueba|requestId|Pey API/.test(texto), `${modoFalla.padEnd(8)} ${nombre}: nada técnico en la respuesta`);
}

for (const falla of Object.keys(ESPERADO)) {
  for (const ruta of RUTAS) {
    if (falla === 'lento' && ruta !== RUTAS[0] && ruta !== RUTAS[2]) continue; // 20 s cada una
    await probar(falla, ruta);
  }
}

// PIN incorrecto: se muestra solo "PIN incorrecto."
const r = await fetch(`${BASE}/api/dev/pagos`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-demo-pin': 'no-es-el-pin', 'x-forwarded-for': '10.78.1.1' },
  body: JSON.stringify({ tipo: 'QR' }),
});
const j = await r.json();
anotar(r.status === 401 && j.error === 'PIN incorrecto.' && j.pin === true, 'PIN incorrecto → "PIN incorrecto."');

console.log(fallas ? `\n${fallas} falla(s).` : '\nTodo bien.');
process.exit(fallas ? 1 : 0);
