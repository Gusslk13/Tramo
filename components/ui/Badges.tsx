import { Ban, CheckCircle2, Clock3, Eye, type LucideIcon } from 'lucide-react';
import type { EstadoVisual } from '@/lib/types';
import { cn } from './cn';

const config: Record<
  EstadoVisual,
  { etiqueta: string; clases: string; Icono: LucideIcon }
> = {
  pendiente: { etiqueta: 'Pendiente', clases: 'bg-estado-pendiente-bg text-estado-pendiente', Icono: Clock3 },
  en_revision: { etiqueta: 'En revisión', clases: 'bg-estado-revision-bg text-estado-revision', Icono: Eye },
  pagado: { etiqueta: 'Pagado', clases: 'bg-estado-pagado-bg text-estado-pagado', Icono: CheckCircle2 },
  cancelado: { etiqueta: 'Cancelado', clases: 'bg-estado-cancelado-bg text-estado-cancelado', Icono: Ban },
};

/** Estado de un pedido, etapa o pago. Lleva ícono y texto: el color nunca va solo. */
export function StatusBadge({
  estado,
  etiqueta,
  className,
}: {
  estado: EstadoVisual;
  etiqueta?: string;
  className?: string;
}) {
  const { etiqueta: porDefecto, clases, Icono } = config[estado];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-md whitespace-nowrap',
        clases,
        className,
      )}
    >
      <Icono className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      {etiqueta ?? porDefecto}
    </span>
  );
}

/** Marca de CoDi: círculo con palomita, mismo trazo que el resto de íconos. */
export function CodiMark({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="m7.5 12.3 3 3L16.5 9" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * "Pago verificado por CoDi": solo para pagos confirmados por Pey.
 * Con `cantidad` se usa como contador de trabajos pagados.
 */
export function CodiBadge({
  cantidad,
  className,
}: {
  cantidad?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-estado-pagado-bg py-1 pl-2 pr-3 text-label-md text-estado-pagado whitespace-nowrap',
        className,
      )}
    >
      <CodiMark />
      {cantidad === undefined ? (
        'Pago verificado por CoDi'
      ) : (
        <>
          <span className="num">{cantidad}</span>&nbsp;pagos por CoDi
        </>
      )}
    </span>
  );
}

/** Etiqueta que acompaña todo dato de ejemplo. */
export function DemoTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'etiqueta-demo inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1 text-label-md text-ink shadow-suave',
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-acento" aria-hidden />
      Datos de demostración
    </span>
  );
}

/** Punto verde que respira: el profesionista está disponible ahorita. */
export function DisponibleAhora({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-estado-pagado-bg px-3 py-1 text-label-md text-estado-pagado',
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-estado-pagado-dot animate-ping-suave" aria-hidden />
      Disponible ahorita
    </span>
  );
}
