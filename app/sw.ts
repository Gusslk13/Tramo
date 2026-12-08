/// <reference lib="webworker" />
/**
 * Service worker de Tramo (Serwist). Regla de oro: nada que tenga que ver con pagos,
 * PIN, webhooks o datos vivos se guarda en caché; siempre va a la red.
 */
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import { CacheFirst, ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist } from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

/** Sube este número si cambia la forma de las cachés en tiempo de ejecución. */
const VERSION = 'v1';

/**
 * Siempre a la red: API (cobros, consultas, webhook, PIN), herramientas de prueba,
 * Digital Asset Links y toda pantalla que muestre el estado de un pago o pedido.
 */
const SOLO_RED = [
  /^\/api\//,
  /^\/dev(\/|$)/,
  /^\/\.well-known\//,
  /^\/c\//, // cotización, pago y pedido del cliente por token
  /^\/pedidos(\/|$)/,
  /^\/especialista\/(panel|pedido)(\/|$)/,
  /^\/cotizaciones(\/|$)/,
  /pag(o|ar)|cobr|webhook|pin/i,
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // El aviso "Hay una nueva versión" decide cuándo cambiar: el SW nuevo espera.
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: ({ url, sameOrigin }) => sameOrigin && SOLO_RED.some((r) => r.test(url.pathname)),
      handler: new NetworkOnly(),
    },
    {
      // Archivos de Next con hash en el nombre: nunca cambian, así que caché primero.
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/_next/static/'),
      handler: new CacheFirst({
        cacheName: `estaticos-${VERSION}`,
        plugins: [new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 365 })],
      }),
    },
    {
      matcher: ({ url }) => url.origin === 'https://fonts.gstatic.com' || url.origin === 'https://fonts.googleapis.com',
      handler: new CacheFirst({
        cacheName: `fuentes-${VERSION}`,
        plugins: [new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 })],
      }),
    },
    {
      matcher: ({ request, url, sameOrigin }) =>
        sameOrigin &&
        (request.destination === 'image' ||
          request.destination === 'font' ||
          /^\/(icons|splash|screenshots)\//.test(url.pathname) ||
          url.pathname.startsWith('/_next/image')),
      handler: new CacheFirst({
        cacheName: `imagenes-${VERSION}`,
        plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 })],
      }),
    },
    {
      // Páginas (y sus datos RSC): red primero, la copia guardada solo si no hay red.
      matcher: ({ request, url, sameOrigin }) =>
        sameOrigin &&
        request.method === 'GET' &&
        (request.mode === 'navigate' || request.headers.get('RSC') === '1' || url.searchParams.has('_rsc')),
      handler: new NetworkFirst({
        cacheName: `paginas-${VERSION}`,
        networkTimeoutSeconds: 5,
        plugins: [new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 7 })],
      }),
    },
  ],
  fallbacks: {
    entries: [{ url: '/offline.html', matcher: ({ request }) => request.destination === 'document' }],
  },
});

serwist.addEventListeners();
