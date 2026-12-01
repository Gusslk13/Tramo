import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tramo — Cotizaciones por etapas y cobros con CoDi',
  description: 'Herramienta de cobros por etapas con CoDi para especialistas de oficios en México.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Besley:wght@700;800&family=Recursive:wght@400;600;700&family=Spline+Sans+Mono:wght@500&display=swap" 
          rel="stylesheet" 
        />
        <link 
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" 
          rel="stylesheet" 
        />
      </head>
      <body className="bg-[#EFEFEA] min-h-screen text-on-surface antialiased flex justify-center items-start">
        <div className="w-full max-w-[410px] min-h-screen bg-surface shadow-2xl relative flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
