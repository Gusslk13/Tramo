import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { ChromeApp } from '@/components/app/ChromeApp';
import { ProveedorCobro } from '@/components/app/Cobro';
import { SCRIPT_MODO_APP } from '@/lib/modoApp';
import { ActualizacionPwa } from '@/components/pwa/ActualizacionPwa';

// Una sola familia: ancha y pesada en títulos (aire de rótulo), normal en el texto.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-display',
  display: 'swap',
});

const ICONOS =
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block';
const CARGAR_ICONOS = `(function(){var d=document,h=d.documentElement,l=d.createElement('link');
function listo(){h.classList.add('iconos-listos')}
l.rel='stylesheet';l.href=${JSON.stringify(ICONOS)};
l.onload=function(){d.fonts&&d.fonts.load?d.fonts.load('24px "Material Symbols Outlined"').then(listo,listo):listo()};
l.onerror=listo;setTimeout(listo,4000);d.head.appendChild(l)})()`;

/** Pantallas de inicio de iPhone: [archivo, ancho y alto en puntos, densidad]. */
const SPLASH: [string, number, number, number][] = [
  ['1320x2868', 440, 956, 3],
  ['1206x2622', 402, 874, 3],
  ['1290x2796', 430, 932, 3],
  ['1179x2556', 393, 852, 3],
  ['1284x2778', 428, 926, 3],
  ['1170x2532', 390, 844, 3],
  ['1080x2340', 360, 780, 3],
  ['1242x2688', 414, 896, 3],
  ['1125x2436', 375, 812, 3],
  ['828x1792', 414, 896, 2],
  ['750x1334', 375, 667, 2],
  ['640x1136', 320, 568, 2],
];

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://tramo-ten.vercel.app'),
  applicationName: 'Tramo',
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'Tramo',
    statusBarStyle: 'default',
    startupImage: SPLASH.map(([archivo, w, h, d]) => ({
      url: `/splash/splash-${archivo}.png`,
      media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)`,
    })),
  },
  formatDetection: { telephone: false },
  other: { 'mobile-web-app-capable': 'yes' },
  title: 'Tramo — Contrata especialistas y paga conforme avanza el trabajo',
  description:
    'Encuentra especialistas de oficios y págales por etapas con CoDi vía Pey. Los especialistas cobran cada avance sin comisión.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // Tramo no tiene modo oscuro: el mismo blanco del fondo (canvas) en ambos esquemas.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#FFFFFF' },
  ],
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-MX" className={`scroll-smooth ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_MODO_APP }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Íconos sin bloquear el primer pintado: la hoja se agrega al vuelo y los
            íconos quedan invisibles hasta que llega su fuente. */}
        <link rel="preload" as="style" href={ICONOS} />
        <script dangerouslySetInnerHTML={{ __html: CARGAR_ICONOS }} />
        <noscript>
          <link rel="stylesheet" href={ICONOS} />
        </noscript>
      </head>
      <body className="bg-canvas min-h-dvh text-ink antialiased font-body">
        <a href="#contenido" className="salto-contenido">
          Saltar al contenido
        </a>
        <div id="contenido" tabIndex={-1} className="outline-none">
          <AppShell>
            <ProveedorCobro>
              <ChromeApp>{children}</ChromeApp>
            </ProveedorCobro>
          </AppShell>
        </div>
        <ActualizacionPwa />
      </body>
    </html>
  );
}
