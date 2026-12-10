/**
 * Graba las tomas web del video (T1–T7) con Playwright contra producción, en simulación.
 * Nunca enciende el cobro real, nunca escribe un PIN y nunca genera cobros.
 *
 *   npm i --prefix video --no-save playwright-core@1     (una vez; usa el Chrome instalado)
 *   node video/grabar-tomas.mjs [T1 T2 …]
 *
 * Escritorio: 1920x1080 (ventana 1280x720 a 1.5x). App: celular 390x844 como app instalada (standalone), a 3x.
 * Captura los cuadros de Chrome y ffmpeg los deja a 30 fps en video/tomas/T*.mp4.
 */
import { chromium } from 'playwright-core';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const BASE = 'https://tramo-ten.vercel.app';
const DIR = fileURLToPath(new URL('.', import.meta.url));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Puntero visible: flecha en escritorio, círculo de "dedo" en la app. */
const PUNTERO = (movil) => `(() => { const listo = () => {
  if (document.getElementById('puntero')) return;
  document.documentElement.style.scrollBehavior = 'auto';
  const c = document.createElement('div'); c.id = 'puntero';
  c.innerHTML = ${JSON.stringify(
    movil
      ? '<div style="width:34px;height:34px;margin:-17px;border-radius:50%;background:rgba(29,59,193,.28);border:2px solid rgba(29,59,193,.7);transition:transform .12s"></div>'
      : '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l15 9-7 1.5L8.5 20z" fill="#0B0E1A" stroke="#fff" stroke-width="1.6"/></svg>',
  )};
  Object.assign(c.style, { position:'fixed', left:0, top:0, zIndex:2147483647, pointerEvents:'none', transform:'translate(-99px,-99px)' });
  document.documentElement.appendChild(c);
  addEventListener('mousemove', e => c.style.transform = 'translate('+e.clientX+'px,'+e.clientY+'px)', true);
  addEventListener('mousedown', () => c.firstChild.style.transform = 'scale(.75)', true);
  addEventListener('mouseup', () => c.firstChild.style.transform = '', true);
}; document.body ? listo() : addEventListener('DOMContentLoaded', listo); })()`;

let pos = { x: 0, y: 0 };
async function mover(p, x, y, ms = 700) {
  const a = { ...pos };
  const n = Math.max(10, Math.round(ms / 20));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const s = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    await p.mouse.move(a.x + (x - a.x) * s, a.y + (y - a.y) * s);
    await espera(14);
  }
  pos = { x, y };
}

/** Desplazamiento suave de la página o de la caja que contiene `el`. */
const deslizar = (loc, donde = 'center', ms = 900) =>
  loc.evaluate(
    (el, { donde, ms }) =>
      new Promise((fin) => {
        let caja = el.parentElement;
        while (caja && !(caja.scrollHeight > caja.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(caja).overflowY))) caja = caja.parentElement;
        const raiz = !caja || caja === document.body || caja === document.documentElement;
        const s = raiz ? document.scrollingElement : caja;
        const alto = raiz ? innerHeight : s.clientHeight;
        const r = el.getBoundingClientRect();
        const arriba = r.top - (raiz ? 0 : s.getBoundingClientRect().top);
                const meta = Math.max(0, Math.min(s.scrollHeight - s.clientHeight, s.scrollTop + (donde === 'start' ? arriba - 70 : arriba - (alto - r.height) / 2)));
        const y0 = s.scrollTop, t0 = performance.now();
        const paso = (t) => {
          const k = Math.min(1, (t - t0) / ms);
          s.scrollTop = y0 + (meta - y0) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
          k < 1 ? requestAnimationFrame(paso) : fin();
        };
        requestAnimationFrame(paso);
      }),
    { donde, ms },
  );

async function tocar(p, loc, pausa = 1200) {
  await loc.waitFor({ state: 'visible', timeout: 15000 });
  let c = await loc.boundingBox();
  const v = p.viewportSize();
  if (c.y < 60 || c.y + c.height > v.height - 70) {
    await deslizar(loc);
    c = await loc.boundingBox();
  }
  await mover(p, c.x + c.width / 2, c.y + c.height / 2);
  await espera(200);
  await p.mouse.down();
  await espera(90);
  await p.mouse.up();
  await espera(pausa);
}

const nav = (p, t) => p.locator('nav[aria-label="Navegación de la app"] a', { hasText: t });
const abrir = async (p, url) => {
  await p.goto(BASE + url, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await espera(1500);
};

/** Cada toma: prepara y regresa lo que se hace mientras se graba. */
const TOMAS = {
  async T1(p) {
    await abrir(p, '/');
    await espera(600);
    return async () => {
      await mover(p, 507, 373, 900);
      await espera(2200);
      await deslizar(p.getByText('73.5%').first(), 'center', 2600);
      await espera(2800);
      await deslizar(p.locator('#calculadora'), 'center', 2200);
      await mover(p, 1000, 600, 900);
      await espera(3500);
    };
  },
  async T2(p) {
    await abrir(p, '/app?source=pwa');
    return async () => {
      await espera(1800);
      await tocar(p, p.getByRole('button', { name: /Busco un especialista/ }), 2000);
      await deslizar(p.getByText('Cerca de ti'), 'start', 1400);
      await espera(2200);
    };
  },
  async T3(p) {
    await abrir(p, '/app/cliente?source=pwa');
    return async () => {
      const buscador = p.getByRole('searchbox');
      await espera(500);
      await tocar(p, buscador, 300);
      await p.keyboard.type('herrero', { delay: 130 });
      await espera(500);
      await p.keyboard.press('Enter');
      await espera(2200);
      await tocar(p, p.getByRole('heading', { name: 'Herrería Quiroz' }).first(), 1900);
      await deslizar(p.locator('#servicios'), 'start', 1100);
      await espera(1100);
      await tocar(p, p.getByRole('link', { name: /Ver servicio/ }).first(), 1900);
      await deslizar(p.getByRole('button', { name: 'Solicitar este paquete' }), 'center', 1300);
      await espera(900);
      await tocar(p, p.getByRole('button', { name: 'Regresar' }), 900);
      await deslizar(p.getByRole('link', { name: 'Pedir cotización' }), 'center', 800);
      await tocar(p, p.getByRole('link', { name: 'Pedir cotización' }), 1500);
    };
  },
  async T4(p) {
    await abrir(p, '/chat/herreria-quiroz?source=pwa');
    // El chat abre al final; se regresa al principio para ver llegar la conversación.
    await p.getByRole('log').evaluate((e) => (e.scrollTop = 0));
    return async () => {
      await espera(1300);
      await deslizar(p.getByText('Oferta personalizada').first(), 'start', 2600);
      await espera(2000);
      await deslizar(p.getByRole('button', { name: 'Aceptar y pagar anticipo' }), 'center', 1600);
      await espera(1200);
    };
  },
  async T5(p) {
    await abrir(p, '/chat/herreria-quiroz?source=pwa');
    return async () => {
      const b = p.getByRole('button', { name: 'Aceptar y pagar anticipo' });
      await espera(500);
      const c = await b.boundingBox();
      await mover(p, c.x + c.width / 2, c.y + c.height / 2, 1400); // solo se señala: no se paga
      await espera(3000);
    };
  },
  async T6(p) {
    await abrir(p, '/app/perfil?source=pwa');
    return async () => {
      await espera(900);
      await tocar(p, p.getByRole('button', { name: 'Cambiar a especialista' }), 3000);
      await tocar(p, nav(p, 'Pedidos'), 1600);
      await deslizar(p.getByRole('heading', { name: 'Barandal de escalera' }), 'center', 1100);
      await espera(1200);
      await tocar(p, nav(p, 'Cobros'), 2600);
      await tocar(p, nav(p, 'Perfil'), 900);
      await tocar(p, p.getByRole('link', { name: 'Mi QR de presentación' }), 1800);
      await deslizar(p.getByText('Escanea y mira mi trabajo'), 'center', 1100);
      await espera(2000);
    };
  },
  async T7(p) {
    await abrir(p, '/');
    await deslizar(p.locator('#calculadora'), 'center', 10);
    await espera(600);
    return async () => {
      await deslizar(p.locator('#codi'), 'start', 2200);
      await mover(p, 640, 507, 1200);
      await espera(2200);
      await mover(p, 933, 413, 900);
      await espera(1200);
    };
  },
};

const APP = ['T2', 'T3', 'T4', 'T5', 'T6'];
const pedidas = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TOMAS);
mkdirSync(`${DIR}tomas`, { recursive: true });

for (const id of pedidas) {
  const movil = APP.includes(id);
  const navegador = await chromium.launch({
    channel: 'chrome',
    args: ['--hide-scrollbars', '--force-color-profile=srgb', ...(movil ? ['--force-device-scale-factor=3'] : ['--force-device-scale-factor=1.5'])],
  });
  const ctx = await navegador.newContext(
    movil
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, locale: 'es-MX', timezoneId: 'America/Mexico_City' }
      : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, locale: 'es-MX', timezoneId: 'America/Mexico_City' },
  );
  if (movil)
    await ctx.addInitScript(() => {
      const m = window.matchMedia.bind(window);
      window.matchMedia = (q) =>
        q.includes('display-mode: standalone') ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : m(q);
    });
  await ctx.addInitScript(PUNTERO(movil));
  const p = await ctx.newPage();
  pos = movil ? { x: 195, y: 700 } : { x: 640, y: 360 };
  const accion = await TOMAS[id](p);

  const cuadros = `${DIR}tmp/cuadros/${id}`;
  rmSync(cuadros, { recursive: true, force: true });
  mkdirSync(cuadros, { recursive: true });
  const cdp = await ctx.newCDPSession(p);
  const lista = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const nombre = `${String(lista.length).padStart(5, '0')}.jpg`;
    writeFileSync(`${cuadros}/${nombre}`, Buffer.from(data, 'base64'));
    lista.push([nombre, metadata.timestamp]);
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 3000, maxHeight: 3000, everyNthFrame: 1 });
  await espera(300);
  await accion();
  const fin = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  await navegador.close();

  // Cada cuadro dura hasta que llega el siguiente.
  const guion = lista.map(([n, t], i) => `file '${n}'\nduration ${Math.max(0.001, (lista[i + 1]?.[1] ?? Math.max(fin, t + 0.04)) - t).toFixed(4)}`);
  guion.push(`file '${lista.at(-1)[0]}'`);
  writeFileSync(`${cuadros}/lista.txt`, guion.join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${cuadros}/lista.txt`,
    '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', `${DIR}tomas/${id}.mp4`]);
  const info = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', `${DIR}tomas/${id}.mp4`]).toString();
  console.log(id, lista.length, 'cuadros →', info.trim().replace(/\s+/g, ' '));
}
