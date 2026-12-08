import type { MetadataRoute } from 'next';

/** Colores de tailwind.config.js: canvas (#FFFFFF) es el fondo de toda la app. */
export const COLOR_FONDO = '#FFFFFF';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Tramo — Contrata especialistas y paga por avance',
    short_name: 'Tramo',
    description:
      'Encuentra especialistas de oficios y págales por etapas con CoDi. Los especialistas cobran cada avance sin comisión.',
    lang: 'es-MX',
    dir: 'ltr',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    theme_color: COLOR_FONDO,
    background_color: COLOR_FONDO,
    categories: ['business', 'finance', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/monochrome-512.png', sizes: '512x512', type: 'image/png', purpose: 'monochrome' },
    ],
    shortcuts: [
      {
        name: 'Buscar especialista',
        short_name: 'Buscar',
        url: '/explorar?source=pwa-atajo',
        icons: [{ src: '/icons/atajo-buscar.png', sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Mis pedidos',
        short_name: 'Pedidos',
        url: '/pedidos?source=pwa-atajo',
        icons: [{ src: '/icons/atajo-pedidos.png', sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Ver demo',
        short_name: 'Demo',
        url: '/demo?source=pwa-atajo',
        icons: [{ src: '/icons/atajo-demo.png', sizes: '96x96', type: 'image/png' }],
      },
    ],
    // Next 14 aún no tipa form_factor ni label; el navegador sí los usa.
    screenshots: [
      { src: '/screenshots/inicio-movil.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Inicio de Tramo' },
      { src: '/screenshots/explorar-movil.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Buscar especialistas' },
      { src: '/screenshots/demo-movil.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Demo: pagar por avance con CoDi' },
      { src: '/screenshots/inicio-escritorio.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Tramo en escritorio' },
    ] as unknown as MetadataRoute.Manifest['screenshots'],
  };
}
