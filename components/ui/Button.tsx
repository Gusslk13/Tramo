import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type Variante = 'primario' | 'secundario' | 'fantasma' | 'acento' | 'peligro';
type Tamano = 'sm' | 'md' | 'lg';

interface BaseProps {
  variante?: Variante;
  tamano?: Tamano;
  /** Muestra el indicador y bloquea el clic mientras se procesa. */
  cargando?: boolean;
  icono?: ReactNode;
  bloque?: boolean;
  children: ReactNode;
  className?: string;
}

const variantes: Record<Variante, string> = {
  primario:
    'bg-cobalt text-white hover:bg-cobalt-700 hover:shadow-cobalto active:scale-[.98]',
  secundario:
    'bg-paper text-ink border-line hover:border-cobalt hover:text-cobalt active:scale-[.98]',
  fantasma: 'bg-transparent text-ink-soft hover:bg-ink/5 active:bg-ink/10',
  acento: 'bg-acento text-white hover:bg-acento-700 active:scale-[.98]',
  peligro: 'bg-paper text-estado-cancelado border-estado-cancelado/30 hover:bg-estado-cancelado-bg',
};

const tamanos: Record<Tamano, string> = {
  sm: 'min-h-[44px] px-4 text-label-md',
  md: 'min-h-[44px] px-5 text-label-lg',
  lg: 'min-h-[52px] px-7 text-title-md',
};

export function estilosBoton({
  variante = 'primario',
  tamano = 'md',
  bloque,
  className,
}: Pick<BaseProps, 'variante' | 'tamano' | 'bloque' | 'className'>) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full border border-transparent font-body',
    'transition-[background-color,box-shadow,transform,border-color,color] duration-state-change ease-state-change',
    'disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:shadow-none',
    variantes[variante],
    tamanos[tamano],
    bloque && 'w-full',
    className,
  );
}

type BotonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & { href?: undefined };
type EnlaceProps = BaseProps & { href: string; 'aria-label'?: string };

/** Botón de acción. Con `href` se convierte en enlace (navegación). */
export function Button(props: BotonProps | EnlaceProps) {
  const { variante, tamano, cargando, icono, bloque, children, className } = props;
  const clases = estilosBoton({ variante, tamano, bloque, className });
  const contenido = (
    <>
      {cargando ? (
        <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.75} aria-hidden />
      ) : (
        icono
      )}
      <span>{children}</span>
    </>
  );

  if (props.href !== undefined) {
    return (
      <Link href={props.href} className={clases} aria-label={props['aria-label']}>
        {contenido}
      </Link>
    );
  }

  const {
    variante: _v,
    tamano: _t,
    cargando: _c,
    icono: _i,
    bloque: _b,
    children: _ch,
    className: _cl,
    href: _h,
    type = 'button',
    disabled,
    ...resto
  } = props;
  return (
    <button
      type={type}
      className={clases}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...resto}
    >
      {contenido}
    </button>
  );
}
