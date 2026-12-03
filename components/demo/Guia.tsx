'use client';

import { useState, type Dispatch } from 'react';
import Link from 'next/link';
import { Check, ChevronDown } from 'lucide-react';
import { irAlPaso, PASOS, pasoDe, type Accion, type Estado } from './estado';

const quien = { especialista: 'Especialista', cliente: 'Cliente' };

/** Guía del recorrido completo: dice qué toca, quién lo hace y lleva a la pantalla. */
export function Guia({ s, d }: { s: Estado; d: Dispatch<Accion> }) {
  const n = pasoDe(s);
  const paso = PASOS[n];
  const [lista, setLista] = useState(false);

  return (
    <section aria-label="Guía del recorrido" className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[16px] font-bold text-ink">Guía paso a paso</h2>
        <span className="num whitespace-nowrap text-label-sm text-ink-faint">
          {Math.min(n + 1, PASOS.length)} de {PASOS.length}
        </span>
      </div>
      <div role="progressbar" aria-label="Avance del recorrido" aria-valuemin={0} aria-valuemax={PASOS.length} aria-valuenow={n} className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-acento transition-[width] duration-300" style={{ width: `${(n / PASOS.length) * 100}%` }} />
      </div>

      <div aria-live="polite">
        {paso ? (
          <>
            <p className={`mt-3 inline-block rounded-md px-2 py-0.5 text-label-sm ${paso.rol === 'cliente' ? 'bg-acento-50 text-acento-700' : 'bg-cobalt-50 text-cobalt-900'}`}>
              Lo hace: {quien[paso.rol]}
            </p>
            <h3 className="mt-2 font-display text-[19px] font-extrabold leading-tight text-ink">{paso.titulo}</h3>
            <p className="mt-1 text-body-md text-ink-soft">{paso.texto}</p>
            <button
              type="button"
              onClick={() => {
                d(irAlPaso(s, paso.id));
                document.getElementById('app-demo')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
              }}
              className="mt-3 min-h-[44px] w-full rounded-xl bg-ink px-4 text-label-lg text-white active:scale-[.98]"
            >
              Ir a este paso
            </button>
          </>
        ) : (
          <>
            <h3 className="mt-3 font-display text-[19px] font-extrabold leading-tight text-ink">Recorrido completo</h3>
            <p className="mt-1 text-body-md text-ink-soft">
              Viste todo el proceso: del registro del taller a la calificación del cliente.
            </p>
            <Link href="/demo/activo" className="mt-3 grid min-h-[44px] place-items-center rounded-xl bg-ink px-4 text-center text-label-lg text-white">
              Ver un taller con actividad
            </Link>
          </>
        )}
      </div>

      <button type="button" aria-expanded={lista} onClick={() => setLista(!lista)} className="mt-2 flex min-h-[44px] w-full items-center justify-between text-label-md text-ink">
        Ver todos los pasos
        <ChevronDown className={`h-4 w-4 transition-transform ${lista ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {lista && (
        <ol className="border-t border-line">
          {PASOS.map((p, i) => (
            <li key={p.id} aria-current={i === n ? 'step' : undefined} className={`flex items-start gap-2 border-b border-line py-2 text-body-md ${i === n ? 'font-bold text-ink' : 'text-ink-soft'}`}>
              <span className={`grid h-6 w-6 flex-none place-items-center rounded-full text-[11px] font-bold ${i < n ? 'bg-acento text-white' : 'border border-line-strong'}`}>
                {i < n ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-label="Hecho" /> : i + 1}
              </span>
              <span className="min-w-0">
                {p.titulo}
                <span className="block text-label-sm font-normal text-ink-faint">{quien[p.rol]}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
