import { cn } from './cn';

/** Marca de Tramo: dos escaleras que encajan, cliente y especialista avanzando por tramos. */
export function ArcoMark({ className = 'h-7 w-7', invertido = false }: { className?: string; invertido?: boolean }) {
  return (
    <svg viewBox="24 24 208 208" className={className} aria-hidden>
      <path d="M44,24H156V86H86V156H24V44A20,20 0 0 1 44,24Z" className={invertido ? 'fill-[#A9B6F2]' : 'fill-acento'} />
      <path d="M170,24H212A20,20 0 0 1 232,44V212A20,20 0 0 1 212,232H44A20,20 0 0 1 24,212V170H100V100H170Z" className={invertido ? 'fill-white' : 'fill-cobalt'} />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-ink', className)}>
      <ArcoMark className="h-6 w-6" />
      <svg viewBox="0 -142 548 144" className="h-6 w-auto fill-current" role="img" aria-label="Tramo">
        <path transform="translate(0,0)" d="M0,-140H112V-112H71V0H41V-112H0Z" />
        <path transform="translate(91,0)" d="M0,0V-100H30V-85C38,-96 50,-102 66,-102V-72C44,-72 30,-60 30,-40V0Z" />
        <path transform="translate(161,0)" d="M0,-50A50,51.5 0 1 1 100,-50A50,51.5 0 1 1 0,-50ZM70,-100H100V0H70ZM30,-50A20,23 0 1 0 70,-50A20,23 0 1 0 30,-50Z" />
        <path transform="translate(278,0)" d="M0,0V-100H30V-88C37,-97 47,-102 60,-102C73,-102 83,-96 88,-85C96,-96 108,-102 122,-102C143,-102 156,-87 156,-62V0H126V-59C126,-70 120,-75 111,-75C100,-75 93,-67 93,-54V0H63V-59C63,-70 57,-75 48,-75C37,-75 30,-67 30,-54V0Z" />
        <path transform="translate(444,0)" d="M0,-50A52,51.5 0 1 1 104,-50A52,51.5 0 1 1 0,-50ZM30,-50A22,23 0 1 0 74,-50A22,23 0 1 0 30,-50Z" />
      </svg>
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
