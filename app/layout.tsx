import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/AppShell';

// Una sola familia: ancha y pesada en títulos (aire de rótulo), normal en el texto.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tramo — Contrata especialistas y paga conforme avanza el trabajo',
  description:
    'Encuentra especialistas de oficios y págales por etapas con CoDi vía Pey. Los especialistas cobran cada avance sin comisión.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FFFFFF',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-MX" className={`scroll-smooth ${archivo.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" 
          rel="stylesheet" 
        />
      </head>
      <body className="bg-canvas min-h-dvh text-ink antialiased font-body">
        <a href="#contenido" className="salto-contenido">
          Saltar al contenido
        </a>
        <div id="contenido" tabIndex={-1} className="outline-none">
          <AppShell>{children}</AppShell>
        </div>
      </body>
    </html>
  );
}
