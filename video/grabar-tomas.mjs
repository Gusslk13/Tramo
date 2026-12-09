/**
 * Graba las tomas web del video de entrega (T1–T8) contra producción, en simulación.
 * Nunca enciende el cobro real, nunca escribe un PIN y nunca genera cobros.
 *
 *   npm i --no-save puppeteer-core@23      (una vez)
 *   node video/grabar-tomas.mjs [T1 T2 …]   (sin argumentos graba todas)
 *
 * Necesita Google Chrome instalado y ffmpeg en el PATH. Deja video/tomas/T*.webm.
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = 'https://tramo-ten.vercel.app';
const SALIDA = new URL('./tomas/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
mkdirSync(SALIDA, { recursive: true });

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Cursor visible (los videos de Chrome no dibujan el puntero). */
const CURSOR = `(() => {
  document.documentElement.style.scrollBehavior = 'auto'; // el desplazamiento lo anima este script
  if (innerWidth > 1000 && location.pathname === '/') document.documentElement.style.zoom = '1.5';
  if (document.getElementById('cursor-video')) return;
  const c = document.createElement('div');
  c.id = 'cursor-video';
  c.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 2l15 9-7 1.5L8.5 20z" fill="#0B0E1A" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  Object.assign(c.style, { position: 'fixed', left: '0', top: '0', zIndex: 2147483647, pointerEvents: 'none',
    transform: 'translate(960px,540px)', transition: 'transform 16ms linear' });
  document.documentElement.appendChild(c);
  addEventListener('mousemove', (e) => (c.style.transform = 'translate(' + (e.clientX - 3) + 'px,' + (e.clientY - 2) + 'px)'), true);
  addEventListener('mousedown', () => (c.firstChild.style.transform = 'scale(.85)'), true);
  addEventListener('mouseup', () => (c.firstChild.style.transform = ''), true);
})()`;

let pos = { x: 960, y: 540 };
async function mover(p, x, y, ms = 700) {
  const pasos = Math.max(12, Math.round(ms / 16));
  const a = { ...pos };
  for (let i = 1; i <= pasos; i++) {
    const t = i / pasos;
    const s = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; // suave al salir y al llegar
    await p.mouse.move(a.x + (x - a.x) * s, a.y + (y - a.y) * s);
    await espera(16);
  }
  pos = { x, y };
}

/** Busca un elemento visible por su texto (o selector) y le da clic con el cursor. */
async function clic(p, texto, { selector = 'button, a, [role=button], [role=tab]', pausa = 900, exacto = false } = {}) {
  const caja = await p.evaluate(
    ({ texto, selector, exacto }) => {
      const els = [...document.querySelectorAll(selector)].filter((e) => {
        const r = e.getBoundingClientRect();
        const t = (e.innerText || e.getAttribute('aria-label') || '').trim();
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && (exacto ? t === texto : t.includes(texto));
      });
      const e = els[els.length - 1];
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    },
    { texto, selector, exacto },
  );
  if (!caja) throw new Error(`No encontré "${texto}"`);
  await mover(p, caja.x, caja.y);
  await espera(250);
  await p.mouse.click(caja.x, caja.y);
  await espera(pausa);
}

async function bajar(p, hastaY, ms) {
  // Desplazamiento suave y continuo de la página.
  await p.evaluate(
    ({ hastaY, ms }) =>
      new Promise((listo) => {
        const y0 = scrollY, t0 = performance.now();
        const paso = (t) => {
          const k = Math.min(1, (t - t0) / ms);
          const s = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
          scrollTo(0, y0 + (hastaY - y0) * s);
          k < 1 ? requestAnimationFrame(paso) : listo();
        };
        requestAnimationFrame(paso);
      }),
    { hastaY, ms },
  );
}

/** scrollY con el que `sel` queda en el lugar pedido (centro o arriba); funciona con zoom. */
const yDe = (p, sel, donde = 'center') =>
  p.evaluate(({ sel, donde }) => {
    const e = sel.startsWith('#') ? document.querySelector(sel)
      : [...document.querySelectorAll('h1,h2,h3,p')].find((x) => x.textContent.includes(sel));
    if (!e) return scrollY;
    const antes = scrollY;
    e.scrollIntoView({ block: donde });
    const y = scrollY;
    scrollTo(0, antes);
    return y;
  }, { sel, donde });

async function abrirDemo(p, escena) {
  await p.goto(`${BASE}/demo${escena > 1 ? `#escena-${escena}` : ''}`, { waitUntil: 'networkidle0' });
  await p.evaluate(CURSOR);
  await espera(800);
}

/** Cada toma: qué hacer mientras se graba. */
const TOMAS = {
  async T1(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
    await p.evaluate(CURSOR);
    await espera(400);
    return async () => {
      await mover(p, 700, 420, 900);
      await espera(1600);
      await bajar(p, await yDe(p, '73.5%'), 3200);
      await espera(1800);
      await bajar(p, await yDe(p, '#calculadora', 'center'), 2600);
      await mover(p, 1100, 640, 900);
      await espera(2000);
    };
  },
  async T2(p) {
    await abrirDemo(p, 1);
    return async () => {
      await espera(800);
      await clic(p, 'Modo presentación', { pausa: 1400 });
      await clic(p, 'Buscar por oficio', { selector: 'input[type=search]', pausa: 300 });
      await p.keyboard.type('herrero', { delay: 140 });
      await espera(1600);
      await clic(p, 'Herrería Quiroz', { selector: 'article, li [role=button], button, a', pausa: 2200 });
      await mover(p, 960, 760, 1200);
      await espera(2600);
    };
  },
  async T3(p) {
    await abrirDemo(p, 2);
    return async () => {
      await clic(p, 'Modo presentación', { pausa: 1000 });
      await espera(1200);
      await clic(p, 'Enviar mensaje', { pausa: 3800 });
      await mover(p, 1000, 500, 900);
      await espera(1800);
    };
  },
  async T4(p) {
    await abrirDemo(p, 3);
    return async () => {
      await clic(p, 'Modo presentación', { pausa: 1000 });
      await espera(1400);
      await clic(p, 'Armar oferta', { pausa: 2600 }).catch(() => clic(p, 'oferta', { pausa: 2600 }));
      await mover(p, 960, 600, 900);
      await espera(1500);
      await clic(p, 'Enviar oferta', { pausa: 3500 });
      await espera(1500);
    };
  },
  async T5(p) {
    await abrirDemo(p, 4);
    return async () => {
      await clic(p, 'Modo presentación', { pausa: 1000 });
      await espera(1200);
      // Solo señala el botón: no se toca el interruptor de cobro real ni se paga.
      const b = await p.evaluate(() => {
        const e = [...document.querySelectorAll('button')].find((x) => x.innerText.trim() === 'Aceptar y pagar anticipo');
        const r = e.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      await mover(p, b.x, b.y, 1400);
      await espera(4500);
    };
  },
  async T6(p) {
    await abrirDemo(p, 5);
    return async () => {
      await clic(p, 'Modo presentación', { pausa: 1200 });
      await espera(2600);
      await clic(p, 'Mi QR', { pausa: 3200 });
      await clic(p, 'Mi panel', { pausa: 3600 });
      await mover(p, 960, 520, 900);
      await espera(1200);
    };
  },
  async T7(p) {
    await p.goto(BASE + '/#codi', { waitUntil: 'networkidle0' });
    await p.evaluate(CURSOR);
    await p.evaluate(() => scrollTo(0, Math.max(0, scrollY - 500)));
    await espera(600);
    return async () => {
      await bajar(p, await yDe(p, '#codi', 'start'), 1800);
      await mover(p, 960, 560, 1000);
      await espera(4000);
      await mover(p, 1290, 900, 1400);
      await espera(2600);
    };
  },
  async T8(p) {
    // "App instalada": ventana sin barra del navegador, tamaño de celular, abierta desde start_url.
    await p.goto(BASE + '/?source=pwa', { waitUntil: 'networkidle0' });
    await p.evaluate(CURSOR);
    await p.evaluate(() => document.documentElement.classList.add('pwa-instalada'));
    return async () => {
      await espera(1500);
      await clic(p, 'Busco un especialista', { pausa: 2600 });
      await p.evaluate(() => document.documentElement.classList.add('pwa-instalada'));
      await espera(2500);
    };
  },
};

const pedidas = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TOMAS);
const navegador = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--window-size=1920,1080'],
});
for (const id of pedidas) {
  const p = await navegador.newPage();
  const movil = id === 'T8';
  // Sin pantalla completa real: el modo presentación se activa igual y la captura no cambia de tamaño.
  await p.evaluateOnNewDocument(() => { Element.prototype.requestFullscreen = () => Promise.resolve(); });
  await p.setViewport(movil ? { width: 430, height: 932, deviceScaleFactor: 2, isMobile: true, hasTouch: false } : { width: 1920, height: 1080, deviceScaleFactor: 1 });
  if (movil) await p.emulateMediaFeatures([{ name: 'display-mode', value: 'standalone' }]).catch(() => {});
  pos = { x: movil ? 215 : 960, y: movil ? 466 : 540 };
  const accion = await TOMAS[id](p);
  const grabacion = await p.screencast({ path: `${SALIDA}${id}.webm` });
  const t0 = Date.now();
  await accion();
  await grabacion.stop();
  console.log(`${id}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await p.close();
}
await navegador.close();
