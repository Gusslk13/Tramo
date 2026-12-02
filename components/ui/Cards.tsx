import Link from 'next/link';
import { Clock3, MapPin, Star } from 'lucide-react';
import type { Profesionista, Servicio, ModalidadCobro } from '@/lib/types';
import { mxn } from '@/lib/format';
import { Card } from './Card';
import { Avatar, PiezaTrabajo } from './Brand';
import { CodiBadge, DemoTag, DisponibleAhora } from './Badges';
import { cn } from './cn';

export const etiquetaModalidad: Record<ModalidadCobro, string> = {
  visita: 'Por visita',
  hora: 'Por hora',
  dia: 'Por día',
  precio_fijo: 'Precio fijo',
  por_etapas: 'Proyecto por etapas',
};

/** Tarjeta de profesionista para resultados y listas. */
export function ProfessionalCard({
  profesionista: p,
  className,
}: {
  profesionista: Profesionista;
  className?: string;
}) {
  return (
    <Card as="article" interactiva className={cn('relative overflow-hidden', className)}>
      <Link
        href={`/profesionistas/${p.slug}`}
        className="flex flex-col outline-offset-[-3px]"
        aria-label={`Ver perfil de ${p.nombre_negocio}`}
      >
        <div className="grid h-28 grid-cols-3 gap-px bg-line" aria-hidden>
          {p.portafolio.slice(0, 3).map((t, i) => (
            <PiezaTrabajo key={t.id} tono={t.tono ?? (['cobalto', 'cantera', 'acento'] as const)[i]} titulo={t.titulo} />
          ))}
        </div>
        <div className="flex gap-4 p-4">
          <Avatar nombre={p.nombre_negocio} tamano="sm" className="-mt-10" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-title-lg text-ink">{p.nombre_negocio}</h3>
            <p className="truncate text-body-sm text-ink-soft">{p.especialidad}</p>
          </div>
          {p.calificacion !== undefined && (
            <div className="flex flex-none items-center gap-1 text-label-lg text-ink">
              <Star className="h-4 w-4 fill-acento text-acento" strokeWidth={0} aria-hidden />
              <span className="num">{p.calificacion.toFixed(1)}</span>
              <span className="sr-only"> de 5</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 text-body-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            {p.distancia_km !== undefined ? <span className="num">{p.distancia_km.toFixed(1)} km</span> : p.zona[0]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Responde en <span className="num">{p.responde_en_min}</span>&nbsp;min
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 px-4">
          {p.disponible_ahora && <DisponibleAhora />}
          <CodiBadge cantidad={p.trabajos_pagados_codi} />
        </div>
        <div className="mt-4 flex items-end justify-between border-t border-line px-4 py-3">
          <span className="text-body-sm text-ink-soft">Desde</span>
          <span className="num font-display text-title-lg text-ink">{mxn(p.precio_desde)}</span>
        </div>
      </Link>
      {p.es_demo && <DemoTag className="absolute left-3 top-3" />}
    </Card>
  );
}

/** Tarjeta de servicio: título, modalidad de cobro y precio base. */
export function ServiceCard({ servicio: s, className }: { servicio: Servicio; className?: string }) {
  return (
    <Card as="article" interactiva className={cn('flex flex-col gap-3 p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-title-lg text-ink">{s.titulo}</h3>
        <span className="flex-none rounded-full bg-cobalt-50 px-3 py-1 text-label-sm text-cobalt-700">
          {etiquetaModalidad[s.modalidad]}
        </span>
      </div>
      <p className="text-body-md text-ink-soft">{s.descripcion}</p>
      <div className="mt-auto flex items-end justify-between pt-2">
        <span className="text-body-sm text-ink-soft">
          {s.paquetes.length} {s.paquetes.length === 1 ? 'paquete' : 'paquetes'}
        </span>
        <span className="text-right">
          <span className="block text-body-sm text-ink-soft">Desde</span>
          <span className="num font-display text-headline-sm text-ink">{mxn(s.desde)}</span>
        </span>
      </div>
    </Card>
  );
}
