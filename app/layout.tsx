import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Hanken_Grotesk } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/AppShell';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});
const body = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tramo — Cobra cada etapa de tu chamba, al instante y sin comisión',
  description:
    'Tramo ayuda a especialistas de oficios a cotizar por etapas y cobrar cada avance con CoDi vía Pey, directo a su cuenta.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#F6F1EA',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-MX" className={`scroll-smooth ${display.variable} ${body.variable}`}>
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
