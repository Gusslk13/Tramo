import { Check } from 'lucide-react';
import type { HitoLineaTiempo } from '@/lib/types';
import { StatusBadge } from './Badges';
import { cn } from './cn';

/** Línea de tiempo vertical del pedido: hechos, paso actual y lo que sigue. */
export function Timeline({ hitos }: { hitos: HitoLineaTiempo[] }) {
  return (
    <ol className="relative">
      {hitos.map((h, i) => {
        const ultimo = i === hitos.length - 1;
        return (
          <li key={h.id} className="relative flex gap-4 pb-6 last:pb-0" aria-current={h.situacion === 'actual' ? 'step' : undefined}>
            {!ultimo && (
              <span
                className={cn(
                  'absolute left-[13px] top-7 -bottom-0 w-0.5',
                  h.situacion === 'hecho' ? 'bg-cobalt' : 'bg-line-strong',
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(
                'relative z-10 grid h-7 w-7 flex-none place-items-center rounded-full border-2',
                h.situacion === 'hecho' && 'border-cobalt bg-cobalt text-white',
                h.situacion === 'actual' && 'border-cobalt bg-paper',
                h.situacion === 'pendiente' && 'border-line-strong bg-paper',
              )}
            >
              {h.situacion === 'hecho' && <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden />}
              {h.situacion === 'actual' && <span className="h-2.5 w-2.5 rounded-full bg-cobalt" aria-hidden />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className={cn('text-label-lg', h.situacion === 'pendiente' ? 'text-ink-soft' : 'text-ink')}>
                  {h.titulo}
                </p>
                {h.estado && <StatusBadge estado={h.estado} />}
              </div>
              {h.descripcion && <p className="mt-0.5 text-body-sm text-ink-soft">{h.descripcion}</p>}
              {h.fecha && <p className="num mt-1 text-label-sm text-ink-faint">{h.fecha}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
