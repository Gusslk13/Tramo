'use client';

import { Check } from 'lucide-react';
import { useId } from 'react';
import type { Paquete } from '@/lib/types';
import { mxn } from '@/lib/format';
import { cn } from './cn';

/**
 * Selector de paquetes con semántica de radio: se navega con flechas y
 * el paquete elegido muestra qué incluye y cómo se reparte el pago.
 */
export function PackageSelector({
  paquetes,
  valor,
  onCambio,
  nombre = 'paquete',
}: {
  paquetes: Paquete[];
  valor: string;
  onCambio: (id: string) => void;
  nombre?: string;
}) {
  const grupo = useId();
  const elegido = paquetes.find((p) => p.id === valor) ?? paquetes[0];

  return (
    <div>
      <fieldset className="grid min-w-0 gap-3 border-0 p-0 lg:grid-cols-3">
        <legend className="sr-only">Elige un paquete</legend>
        {paquetes.map((p) => {
          const activo = p.id === elegido.id;
          return (
            <label key={p.id} className="relative block cursor-pointer">
              <input
                type="radio"
                name={`${nombre}-${grupo}`}
                value={p.id}
                checked={activo}
                onChange={() => onCambio(p.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'grid h-full grid-cols-[1fr_auto] gap-x-3 gap-y-1 rounded-lg border-[1.5px] bg-paper p-4',
                  'transition-[border-color,box-shadow,background-color] duration-state-change ease-state-change',
                  'peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt',
                  activo
                    ? 'border-cobalt bg-cobalt-50 shadow-[0_0_0_1px_#1D3BC1]'
                    : 'border-line hover:border-cobalt-300',
                )}
              >
                <span className="flex items-center gap-2 font-display text-title-lg text-ink lg:order-1">
                  {p.nombre}
                  {p.recomendado && (
                    <span className="rounded-full bg-acento-50 px-2 py-0.5 font-body text-label-xs text-acento-700">
                      El más pedido
                    </span>
                  )}
                </span>
                <span className="num text-right font-display text-headline-sm text-ink lg:order-2 lg:text-left">
                  {mxn(p.precio)}
                </span>
                <span className="col-span-2 text-body-sm text-ink-soft lg:order-3">{p.descripcion}</span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <div
        className="mt-4 rounded-lg border border-line bg-canvas/60 p-5"
        aria-live="polite"
      >
        <h4 className="mb-3 font-display text-title-md text-ink">Qué incluye el paquete {elegido.nombre}</h4>
        <ul className="grid gap-2 text-body-md">
          {elegido.incluye.map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-5 w-5 flex-none text-cobalt" strokeWidth={1.75} aria-hidden />
              {t}
            </li>
          ))}
        </ul>
        {elegido.etapas && elegido.etapas.length > 0 && (
          <div className="mt-5">
            <div className="flex h-2.5 gap-1.5 overflow-hidden rounded-full" aria-hidden>
              {elegido.etapas.map((e, i) => (
                <i
                  key={e.nombre}
                  className="block"
                  style={{
                    flex: e.porcentaje,
                    background: ['#1D3BC1', '#5C73DE', '#A9B6F2', '#DCE2FB'][i % 4],
                  }}
                />
              ))}
            </div>
            <ul className="mt-2 flex justify-between gap-2 text-body-sm text-ink-soft">
              {elegido.etapas.map((e) => (
                <li key={e.nombre}>
                  <b className="num font-semibold text-ink">{mxn((elegido.precio * e.porcentaje) / 100)}</b>{' '}
                  {e.nombre.toLowerCase()}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
