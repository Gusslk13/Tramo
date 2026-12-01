'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const BottomNav: React.FC = () => {
  const pathname = usePathname();

  return (
    <nav 
      aria-label="Navegación principal" 
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[410px] bg-surface-container border-t border-outline-variant z-30"
    >
      <ul className="grid grid-cols-4 h-16">
        <li>
          <Link 
            href="/" 
            className={`h-full flex flex-col items-center justify-center gap-gutter-xs transition-colors ${
              pathname === '/' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span 
              className="material-symbols-outlined text-[22px]" 
              style={{ fontVariationSettings: pathname === '/' ? "'FILL' 1" : "'FILL' 0" }}
            >
              home
            </span>
            <span className="font-label text-label-sm">Inicio</span>
          </Link>
        </li>
        <li>
          <Link 
            href="/" 
            className={`h-full flex flex-col items-center justify-center gap-gutter-xs transition-colors ${
              pathname.includes('/pedido') ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">construction</span>
            <span className="font-label text-label-sm">Chambas</span>
          </Link>
        </li>
        <li>
          <Link 
            href="/cotizaciones/nueva" 
            className={`h-full flex flex-col items-center justify-center gap-gutter-xs transition-colors ${
              pathname.includes('/cotizaciones') ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">post_add</span>
            <span className="font-label text-label-sm">Cotizar</span>
          </Link>
        </li>
        <li>
          <div 
            className="h-full flex flex-col items-center justify-center gap-gutter-xs text-on-surface-variant cursor-pointer opacity-70"
            title="Herrería Hernández"
          >
            <span className="material-symbols-outlined text-[22px]">store</span>
            <span className="font-label text-label-sm">Taller</span>
          </div>
        </li>
      </ul>
    </nav>
  );
};
