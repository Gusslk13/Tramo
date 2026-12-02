import type { ReactNode } from 'react';
import { cn } from './cn';

/** Estado vacío: explica qué falta y ofrece el siguiente paso. */
export function EmptyState({
  icono,
  titulo,
  descripcion,
  accion,
  className,
}: {
  icono: ReactNode;
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-paper px-6 py-10 text-center', className)}>
      <div className="grid h-14 w-14 place-items-center rounded-full bg-cobalt-50 text-cobalt [&>svg]:h-7 [&>svg]:w-7">
        {icono}
      </div>
      <h3 className="mt-4 font-display text-title-lg text-ink">{titulo}</h3>
      <p className="mt-1 max-w-[42ch] text-body-md text-ink-soft">{descripcion}</p>
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}

/** Bloque gris con brillo que cruza. Se detiene si la persona pidió menos movimiento. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('relative overflow-hidden rounded-md bg-line', className)}
      aria-hidden
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}

/** Esqueleto con la forma de la tarjeta de profesionista. */
export function ProfessionalCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-suave" role="status" aria-label="Cargando profesionista">
      <Skeleton className="h-28 rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex gap-4">
          <Skeleton className="-mt-10 h-14 w-12 rounded-arco" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-7 w-40 rounded-full" />
      </div>
    </div>
  );
}
