'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  // Páginas de ancho completo (landing y sistema de diseño); el resto vive en el marco móvil v1
  const anchoCompleto = ['/app', '/explorar', '/hoy', '/profesionistas', '/servicios', '/chat', '/comparar', '/pedidos', '/especialista/registro', '/especialista/panel', '/especialista/servicios', '/especialista/horas', '/especialista/qr', '/especialista/historial', '/especialista/oferta', '/especialista/avance', '/privacidad', '/terminos', '/ingresar'];
  // En Vercel, Next 15 prerenderiza la portada como "/index": también es la portada.
  const isLanding =
    !pathname ||
    pathname === '/' ||
    pathname === '/index' ||
    pathname?.startsWith('/demo') ||
    anchoCompleto.some((r) => pathname?.startsWith(r));

  if (isLanding) {
    return (
      <div className="w-full min-h-dvh bg-surface text-on-surface relative flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <div className="bg-white min-h-dvh w-full text-on-surface antialiased flex justify-center items-start">
      <div className="w-full max-w-[410px] min-h-dvh bg-surface sm:border-x sm:border-line relative flex flex-col">
        {children}
      </div>
    </div>
  );
};
