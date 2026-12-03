import React from 'react';
import Link from 'next/link';

interface HeaderBarraganProps {
  tag?: string;
  title: string;
  backHref?: string;
  subtitle?: string;
  action?: React.ReactNode;
  /** Marca el proyecto como dato de ejemplo. */
  demo?: boolean;
}

export const HeaderBarragan: React.FC<HeaderBarraganProps> = ({
  tag = 'Tramo · Taller activo',
  title,
  backHref,
  subtitle,
  action,
  demo,
}) => {
  return (
    <header className="relative bg-white px-page-margin pb-gutter-xl pt-gutter-lg text-ink">
      <div className="relative z-10 flex flex-col gap-gutter-xs">
        {backHref && (
          <Link 
            href={backHref}
            className="inline-flex min-h-[44px] items-center gap-1 text-ink-soft hover:text-cobalt text-label-sm font-label mb-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Volver</span>
          </Link>
        )}

        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-ink-soft tracking-wide">
            {tag}
            {demo && <span className="ml-2 rounded-full border border-line-strong px-2 py-0.5 text-[11px] text-ink-soft">Datos de demostración</span>}
          </span>
          {action}
        </div>

        <h1 className="font-headline text-display-lg-mobile text-ink text-balance leading-tight">
          {title}
        </h1>

        {subtitle && (
          <p className="font-body text-body-md text-ink-soft mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
};
