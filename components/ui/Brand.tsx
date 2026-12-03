import { cn } from './cn';

/** Marca de Tramo: tres tramos de un mismo trabajo; el último, cobrado. */
export function ArcoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden>
      <rect x="2" y="17" width="7" height="9" rx="1.5" className="fill-cobalt" />
      <rect x="10.5" y="10" width="7" height="16" rx="1.5" className="fill-cobalt" />
      <rect x="19" y="2" width="7" height="24" rx="1.5" className="fill-acento" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-display text-[22px] font-extrabold tracking-tight text-ink', className)}>
      <ArcoMark />
      Tramo
    </span>
  );
}

/** Avatar con corte de arco. Sin foto, muestra las iniciales. */
export function Avatar({
  nombre,
  tamano = 'md',
  className,
}: {
  nombre: string;
  tamano?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const iniciales = nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  const medidas = {
    sm: 'h-14 w-12 text-title-md border-2',
    md: 'h-20 w-[68px] text-headline-sm border-[3px]',
    lg: 'h-28 w-24 text-headline-lg border-4',
  }[tamano];
  return (
    <div
      role="img"
      aria-label={nombre}
      className={cn(
        'grid flex-none place-items-center rounded-arco border-paper bg-cantera font-display font-extrabold text-cobalt shadow-suave',
        medidas,
        className,
      )}
    >
      {iniciales}
    </div>
  );
}

/** Pieza de portafolio mientras no hay foto: plano de color con la silueta del trabajo. */
export function PiezaTrabajo({
  tono = 'cobalto',
  titulo,
  className,
}: {
  tono?: 'cobalto' | 'acento' | 'cantera' | 'claro';
  titulo: string;
  className?: string;
}) {
  const paleta = {
    cobalto: { fondo: 'bg-cobalt', trazo: '#FFFFFF' },
    acento: { fondo: 'bg-acento', trazo: '#FFFFFF' },
    cantera: { fondo: 'bg-cantera', trazo: '#1D3BC1' },
    claro: { fondo: 'bg-cobalt-50', trazo: '#17307C' },
  }[tono];
  return (
    <div className={cn('grid place-items-center', paleta.fondo, className)} role="img" aria-label={titulo}>
      <svg viewBox="0 0 120 90" className="h-3/4 w-3/5" fill="none" stroke={paleta.trazo} strokeWidth="3" aria-hidden>
        <rect x="14" y="8" width="92" height="74" rx="3" />
        <path d="M30 8v74M46 8v74M62 8v74M78 8v74M94 8v74" />
      </svg>
    </div>
  );
}
