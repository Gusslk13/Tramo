'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { cn } from '@/components/ui';
import { instalar, recordarRechazo, useInstalacion } from './estadoPwa';

/**
 * "Instalar app": solo aparece si el navegador lo permite (Android y escritorio) o en
 * Safari de iPhone, donde abre los pasos. Si lo rechazan, no vuelve en 7 días.
 */
export function BotonInstalar({ variante = 'texto', className }: { variante?: 'texto' | 'icono'; className?: string }) {
  const estado = useInstalacion();
  const [pasos, setPasos] = useState(false);
  if (estado === 'nada' && !pasos) return null;

  const abrir = () => (estado === 'ios' ? setPasos(true) : instalar());
  return (
    <>
      {estado !== 'nada' && (
        <button
          type="button"
          onClick={abrir}
          aria-label={variante === 'icono' ? 'Instalar app' : undefined}
          className={cn(
            'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-line-strong text-label-md text-ink-soft transition-colors hover:border-ink hover:text-ink',
            variante === 'icono' ? 'min-w-[40px] px-0' : 'px-3',
            className,
          )}
        >
          <Download className="h-4 w-4 flex-none" strokeWidth={1.9} aria-hidden />
          {variante === 'texto' && 'Instalar app'}
        </button>
      )}
      {pasos && (
        <PasosIphone
          cerrar={(instalada) => {
            setPasos(false);
            if (!instalada) recordarRechazo();
          }}
        />
      )}
    </>
  );
}

function Paso({ n, children, ilustracion }: { n: number; children: React.ReactNode; ilustracion: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line p-3">
      <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-cobalt text-label-md text-white">{n}</span>
      <p className="min-w-0 flex-1 text-body-md text-ink">{children}</p>
      <span className="grid h-12 w-16 flex-none place-items-center rounded-xl bg-cobalt-50" aria-hidden>
        {ilustracion}
      </span>
    </li>
  );
}

/** Hoja con los pasos de Safari: Compartir → "Agregar a pantalla de inicio". */
function PasosIphone({ cerrar }: { cerrar: (instalada: boolean) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    caja.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && cerrar(false);
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [cerrar]);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 sm:items-center" onClick={() => cerrar(false)}>
      <div
        ref={caja}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-instalar"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] overscroll-contain rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl outline-none sm:rounded-3xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="titulo-instalar" className="font-display text-title-lg text-ink">
              Instala Tramo en tu iPhone
            </h2>
            <p className="mt-1 text-body-sm text-ink-soft">Se abre como app, sin barra del navegador.</p>
          </div>
          <button
            type="button"
            onClick={() => cerrar(false)}
            aria-label="Cerrar"
            className="grid h-10 w-10 flex-none place-items-center rounded-full text-ink-soft hover:bg-ink/5"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <ol className="grid gap-2">
          <Paso n={1} ilustracion={<Share className="h-6 w-6 text-[#007AFF]" strokeWidth={1.8} />}>
            Toca <strong>Compartir</strong> en la barra de Safari.
          </Paso>
          <Paso
            n={2}
            ilustracion={
              <span className="flex items-center gap-1 rounded-md bg-white px-1.5 py-1 text-[9px] leading-tight text-ink shadow-sm">
                <SquarePlus className="h-4 w-4" strokeWidth={1.8} />
                Agregar a inicio
              </span>
            }
          >
            Elige <strong>“Agregar a pantalla de inicio”</strong>.
          </Paso>
          <Paso n={3} ilustracion={<span className="text-label-md font-semibold text-[#007AFF]">Agregar</span>}>
            Toca <strong>Agregar</strong>. Tramo aparece junto a tus apps.
          </Paso>
        </ol>
        <button
          type="button"
          onClick={() => cerrar(true)}
          className="mt-4 min-h-[48px] w-full rounded-xl bg-cobalt text-label-lg text-white hover:bg-cobalt-700"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
