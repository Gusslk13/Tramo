'use client';

import { useState } from 'react';
import { Zap } from 'lucide-react';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { EmptyState, ProfessionalCard, cn } from '@/components/ui';
import type { Profesionista } from '@/lib/types';
import { plural } from '@/lib/format';

const oficios = ['Herrero', 'Electricista', 'Plomero', 'Carpintero'];

/** "Lo necesito hoy": solo quienes están disponibles ahorita, de quien responde más rápido a quien menos. */
export function HoyCliente({ profesionistas }: { profesionistas: Profesionista[] }) {
  const [oficio, setOficio] = useState<string | null>(null);

  const lista = profesionistas
    .filter((p) => p.disponible_ahora && (!oficio || p.oficio === oficio))
    .sort((a, b) => a.responde_en_min - b.responde_en_min);

  return (
    <div className="min-h-screen bg-canvas">
      <ClienteHeader actual="/hoy" />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Lo necesito hoy</h1>
        <p className="mt-2 max-w-[56ch] text-body-lg text-ink-soft">
          Estos especialistas están disponibles ahorita. Van primero los que responden más rápido.
        </p>

        <div role="group" aria-label="Oficio" className="mt-6 flex flex-wrap gap-2">
          {oficios.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={oficio === o}
              onClick={() => setOficio(oficio === o ? null : o)}
              className={cn(
                'inline-flex min-h-[40px] items-center rounded-full border px-4 text-label-md transition-colors duration-state-change',
                oficio === o
                  ? 'border-cobalt bg-cobalt text-white'
                  : 'border-line bg-paper text-ink hover:border-cobalt hover:text-cobalt',
              )}
            >
              {o}
            </button>
          ))}
        </div>

        <p className="mt-8 text-label-lg text-ink" aria-live="polite">
          {plural(lista.length, 'especialista disponible', 'especialistas disponibles')}
        </p>

        <div className="mt-4">
          {lista.length === 0 ? (
            <EmptyState
              icono={<Zap />}
              titulo="Nadie de ese oficio está disponible ahorita"
              descripcion="Quita el filtro para ver a todos los que sí lo están, o explora y agenda para otro día."
            />
          ) : (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {lista.map((p) => (
                <li key={p.id} className="min-w-0">
                  <ProfessionalCard profesionista={p} className="h-full" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
