import React from 'react';
import Link from 'next/link';

interface HeaderBarraganProps {
  tag?: string;
  title: string;
  backHref?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const HeaderBarragan: React.FC<HeaderBarraganProps> = ({
  tag = 'Tramo · Taller activo',
  title,
  backHref,
  subtitle,
  action,
}) => {
  return (
    <header className="bg-secondary text-on-secondary px-page-margin pt-gutter-lg pb-gutter-xl relative overflow-hidden">
      {/* Bloque arquitectónico Barragán azul primario */}
      <div className="absolute right-0 top-0 w-24 h-full bg-primary" aria-hidden="true" />
      
      <div className="relative z-10 pr-16 flex flex-col gap-gutter-xs">
        {backHref && (
          <Link 
            href={backHref}
            className="inline-flex items-center gap-1 text-secondary-container hover:text-white text-label-sm font-label mb-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Volver</span>
          </Link>
        )}

        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-secondary-container tracking-wide">
            {tag}
          </span>
          {action}
        </div>

        <h1 className="font-headline text-display-lg-mobile text-on-secondary text-balance leading-tight">
          {title}
        </h1>

        {subtitle && (
          <p className="font-body text-body-md text-secondary-container/90 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
};
