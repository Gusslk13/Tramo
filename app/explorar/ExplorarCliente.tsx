'use client';

import { useEffect, useMemo, useState } from 'react';
import { List, Map as MapaIcono, MapPin, Search, SearchX } from 'lucide-react';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { EmptyState, ProfessionalCard, DemoTag, cn } from '@/components/ui';
import type { Profesionista } from '@/lib/types';
import { plural } from '@/lib/format';

const oficios = ['Todos', 'Herrero', 'Electricista', 'Plomero', 'Carpintero'];
type Orden = 'cercania' | 'calificacion' | 'precio';

function Interruptor({
  activo,
  onCambio,
  children,
}: {
  activo: boolean;
  onCambio: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => onCambio(!activo)}
      className={cn(
        'inline-flex min-h-[40px] items-center rounded-full border px-4 text-label-md transition-colors duration-state-change',
        activo ? 'border-cobalt bg-cobalt-50 text-cobalt' : 'border-line bg-paper text-ink-soft hover:border-line-strong',
      )}
    >
      {children}
    </button>
  );
}

export function ExplorarCliente({ profesionistas }: { profesionistas: Profesionista[] }) {
  const [texto, setTexto] = useState('');
  const [oficio, setOficio] = useState('Todos');
  const [ahora, setAhora] = useState(false);
  const [garantia, setGarantia] = useState(false);
  const [orden, setOrden] = useState<Orden>('cercania');
  const [vista, setVista] = useState<'lista' | 'mapa'>('lista');

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const q = p.get('q');
    const o = p.get('oficio');
    if (q) setTexto(q);
    if (o && oficios.includes(o)) setOficio(o);
  }, []);

  const resultados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return profesionistas
      .filter((p) => oficio === 'Todos' || p.oficio === oficio)
      .filter((p) => !ahora || p.disponible_ahora)
      .filter((p) => !garantia || p.garantia)
      .filter(
        (p) =>
          !q ||
          [p.nombre_negocio, p.oficio, p.especialidad, ...p.zona].some((t) => t.toLowerCase().includes(q)),
      )
      .sort((a, b) =>
        orden === 'cercania'
          ? (a.distancia_km ?? 99) - (b.distancia_km ?? 99)
          : orden === 'calificacion'
            ? (b.calificacion ?? 0) - (a.calificacion ?? 0)
            : a.precio_desde - b.precio_desde,
      );
  }, [texto, oficio, ahora, garantia, orden]);

  const limpiar = () => {
    setTexto('');
    setOficio('Todos');
    setAhora(false);
    setGarantia(false);
  };

  return (
    <div className="min-h-dvh bg-canvas">
      <ClienteHeader actual="/explorar" />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">
          ¿Qué necesitas arreglar?
        </h1>
        <p className="mt-2 max-w-[56ch] text-body-lg text-ink-soft">
          Encuentra especialistas cerca de ti, mira su trabajo y paga cada etapa con CoDi.
        </p>

        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6">
          <label htmlFor="buscar" className="sr-only">
            Buscar por oficio, nombre o colonia
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint"
              strokeWidth={1.75}
              aria-hidden
            />
            <input
              id="buscar"
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Portón, fuga, colonia…"
              className="min-h-[56px] w-full rounded-full border border-line bg-paper pl-12 pr-5 text-body-lg text-ink shadow-suave placeholder:text-ink-faint hover:border-line-strong focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15"
            />
          </div>
        </form>

        {/* Filtros */}
        <div className="mt-5 flex flex-col gap-3">
          <div role="group" aria-label="Oficio" className="flex flex-wrap gap-2">
            {oficios.map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={oficio === o}
                onClick={() => setOficio(o)}
                className={cn(
                  'inline-flex min-h-[44px] items-center rounded-full border px-4 text-label-md transition-colors duration-state-change',
                  oficio === o
                    ? 'border-cobalt bg-cobalt text-white'
                    : 'border-line bg-paper text-ink hover:border-cobalt hover:text-cobalt',
                )}
              >
                {o}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Interruptor activo={ahora} onCambio={setAhora}>
              Disponible ahorita
            </Interruptor>
            <Interruptor activo={garantia} onCambio={setGarantia}>
              Con garantía
            </Interruptor>
            <label className="ml-auto inline-flex items-center gap-2 text-label-md text-ink-soft">
              Ordenar por
              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value as Orden)}
                className="min-h-[40px] rounded-full border border-line bg-paper px-3 text-label-md text-ink focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15"
              >
                <option value="cercania">Cercanía</option>
                <option value="calificacion">Calificación</option>
                <option value="precio">Precio más bajo</option>
              </select>
            </label>
          </div>
        </div>

        {/* Resultados */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-label-lg text-ink" aria-live="polite">
            {plural(resultados.length, 'especialista', 'especialistas')}
          </p>
          <div role="group" aria-label="Tipo de vista" className="inline-flex rounded-full border border-line bg-paper p-1">
            {(
              [
                ['lista', 'Lista', List],
                ['mapa', 'Mapa', MapaIcono],
              ] as const
            ).map(([id, etiqueta, Icono]) => (
              <button
                key={id}
                type="button"
                aria-pressed={vista === id}
                onClick={() => setVista(id)}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-label-md transition-colors duration-state-change',
                  vista === id ? 'bg-cobalt text-white' : 'text-ink-soft hover:text-ink',
                )}
              >
                <Icono className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {etiqueta}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          {resultados.length === 0 ? (
            <EmptyState
              icono={<SearchX />}
              titulo="No encontramos a nadie con esos filtros"
              descripcion="Prueba con otro oficio, quita “Disponible ahorita” o busca por colonia."
              accion={
                <button
                  type="button"
                  onClick={limpiar}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-cobalt px-5 text-label-lg text-white hover:bg-cobalt-700"
                >
                  Quitar filtros
                </button>
              }
            />
          ) : vista === 'lista' ? (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {resultados.map((p) => (
                <li key={p.id} className="min-w-0">
                  <ProfessionalCard profesionista={p} className="h-full" />
                </li>
              ))}
            </ul>
          ) : (
            <Mapa resultados={resultados} />
          )}
        </div>
      </main>
    </div>
  );
}

/** Mapa esquemático de ejemplo: los pines se colocan por distancia, no por coordenadas reales. */
function Mapa({ resultados }: { resultados: Profesionista[] }) {
  const posiciones = [
    { x: 62, y: 38 },
    { x: 30, y: 58 },
    { x: 74, y: 70 },
    { x: 22, y: 26 },
  ];
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-cantera/50 bg-[linear-gradient(#E6E7EC_1px,transparent_1px),linear-gradient(90deg,#E6E7EC_1px,transparent_1px)] bg-[length:48px_48px] lg:aspect-auto lg:min-h-[420px]">
        <DemoTag className="absolute left-3 top-3 z-10" />
        <span className="absolute left-1/2 top-1/2 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cobalt ring-4 ring-cobalt/20">
          <span className="sr-only">Tu ubicación</span>
        </span>
        {resultados.map((p, i) => {
          const pos = posiciones[i % posiciones.length];
          return (
            <a
              key={p.id}
              href={`/profesionistas/${p.slug}`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute inline-flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full bg-paper px-3 py-1.5 text-label-sm text-ink shadow-elevada hover:bg-cobalt hover:text-white"
            >
              <MapPin className="h-4 w-4 text-acento" strokeWidth={1.75} aria-hidden />
              {p.nombre_negocio}
            </a>
          );
        })}
      </div>
      <ul className="grid gap-4 content-start">
        {resultados.map((p) => (
          <li key={p.id}>
            <ProfessionalCard profesionista={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
