import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock3, GraduationCap, MapPin, ShieldCheck, Star } from 'lucide-react';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import {
  Avatar,
  Button,
  Card,
  CodiBadge,
  DemoTag,
  DisponibleAhora,
  PiezaTrabajo,
  ServiceCard,
} from '@/components/ui';
import { getProfesionista, getResenas, getServicios } from '@/lib/data/marketplace';
import { mxn, plural } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function PerfilPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProfesionista(slug);
  if (!p) notFound();

  const susServicios = (await getServicios()).filter((s) => s.profesionista_id === p.id);
  const susResenas = await getResenas(p.id);
  const visita = susServicios.find((s) => s.modalidad === 'visita');
  const proyectos = susServicios.filter((s) => s.modalidad !== 'visita');

  return (
    <div className="min-h-dvh bg-canvas">
      <ClienteHeader />
      <main className="mx-auto max-w-pagina px-5 pb-28 pt-6 sm:px-8 lg:pb-16">
        <Link href="/explorar" className="solo-navegador inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
          ← Volver a los resultados
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            {/* Encabezado */}
            <section className="flex flex-col gap-5 sm:flex-row sm:items-end">
              <Avatar nombre={p.nombre_negocio} tamano="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {p.es_demo && <DemoTag />}
                  {p.disponible_ahora && <DisponibleAhora />}
                </div>
                <h1 className="mt-2 font-display text-display-lg-mobile text-ink sm:text-display-lg">
                  {p.nombre_negocio}
                </h1>
                <p className="text-body-lg text-ink-soft">
                  {p.titular} · {p.oficio} · {plural(p.anios_oficio, 'año', 'años')} de oficio
                </p>
              </div>
            </section>

            <p className="mt-5 max-w-[62ch] text-body-lg text-ink">{p.descripcion}</p>

            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-body-md text-ink-soft">
              {p.calificacion !== undefined && (
                <li className="inline-flex items-center gap-1.5 text-ink">
                  <Star className="h-4 w-4 fill-acento text-acento" strokeWidth={0} aria-hidden />
                  <span className="num font-semibold">{p.calificacion.toFixed(1)}</span>
                  <span className="text-ink-soft">({plural(p.resenas_verificadas, 'reseña', 'reseñas')})</span>
                </li>
              )}
              <li className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {p.zona.join(', ')}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Clock3 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Responde en <span className="num">{p.responde_en_min}</span>&nbsp;min
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CodiBadge cantidad={p.trabajos_pagados_codi} />
              <span className="solo-app">
                <Button href={`/chat/${p.slug}`} tamano="sm">
                  Pedir cotización
                </Button>
              </span>
              <span className="solo-navegador">
                <Button href={`/chat/${p.slug}`} variante="secundario" tamano="sm">
                  Escribirle por el chat
                </Button>
              </span>
            </div>

            {/* Portafolio */}
            <section className="mt-10" aria-labelledby="portafolio">
              <h2 id="portafolio" className="font-display text-headline-md text-ink">
                Trabajos recientes
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {p.portafolio.map((t) => (
                  <li key={t.id}>
                    <PiezaTrabajo tono={t.tono} titulo={t.titulo} className="aspect-square w-full rounded-xl" />
                  </li>
                ))}
              </ul>
            </section>

            {/* Servicios */}
            <section className="mt-10" aria-labelledby="servicios">
              <h2 id="servicios" className="font-display text-headline-md text-ink">
                Servicios
              </h2>
              {proyectos.length === 0 ? (
                <p className="mt-3 text-body-md text-ink-soft">Por ahora solo atiende con visita de diagnóstico.</p>
              ) : (
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {proyectos.map((s) => (
                    <li key={s.id}>
                      <Link href={`/servicios/${s.id}`} className="block h-full rounded-2xl" aria-label={`Ver servicio ${s.titulo}`}>
                        <ServiceCard servicio={s} className="h-full" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Preparación y garantía */}
            <section className="mt-10 grid gap-5 sm:grid-cols-2" aria-label="Preparación y garantía">
              <Card className="p-5">
                <h2 className="flex items-center gap-2 font-display text-title-lg text-ink">
                  <GraduationCap className="h-5 w-5 text-cobalt" strokeWidth={1.75} aria-hidden />
                  Preparación
                </h2>
                <ul className="mt-3 grid gap-2 text-body-md text-ink-soft">
                  {p.preparacion.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </Card>
              <Card className="p-5">
                <h2 className="flex items-center gap-2 font-display text-title-lg text-ink">
                  <ShieldCheck className="h-5 w-5 text-cobalt" strokeWidth={1.75} aria-hidden />
                  Garantía del profesionista
                </h2>
                <p className="mt-3 text-body-md text-ink-soft">
                  {p.garantia
                    ? `${plural(p.garantia.meses, 'mes', 'meses')} en ${p.garantia.cubre}. La da quien hace el trabajo, no Tramo.`
                    : 'Este especialista no ofrece garantía por escrito. Pregúntale antes de contratar.'}
                </p>
              </Card>
            </section>

            {/* Reseñas: solo de pedidos pagados con CoDi */}
            <section className="mt-10" aria-labelledby="resenas">
              <h2 id="resenas" className="font-display text-headline-md text-ink">
                Reseñas de pedidos pagados con CoDi
              </h2>
              {susResenas.length === 0 ? (
                <p className="mt-3 max-w-[56ch] text-body-md text-ink-soft">
                  Todavía no tiene reseñas. Solo pueden reseñar quienes pagaron su pedido con CoDi, así que las que
                  aparezcan aquí son de trabajos reales.
                </p>
              ) : (
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {susResenas.map((r) => (
                    <li key={r.id}>
                      <Card className="h-full p-5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1 text-label-lg text-ink">
                            <Star className="h-4 w-4 fill-acento text-acento" strokeWidth={0} aria-hidden />
                            <span className="num">{r.calificacion}</span>
                            <span className="sr-only"> de 5</span>
                          </span>
                          {r.es_demo && <DemoTag />}
                        </div>
                        <p className="mt-3 text-body-md text-ink">{r.texto}</p>
                        <p className="mt-3 text-body-sm text-ink-soft">
                          {r.autor} · {r.colonia}
                        </p>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Panel de contratación */}
          <aside className="hidden lg:block">
            <Card className="sticky top-24 p-6">
              <p className="text-body-sm text-ink-soft">Desde</p>
              <p className="num font-display text-headline-lg text-ink">{mxn(p.precio_desde)}</p>
              <div className="mt-5 grid gap-3">
                {visita && (
                  <Button href={`/profesionistas/${p.slug}/visita`} bloque>
                    Agendar visita de diagnóstico
                  </Button>
                )}
                {proyectos[0] && (
                  <Button href={`/servicios/${proyectos[0].id}`} variante="secundario" bloque>
                    Ver paquetes
                  </Button>
                )}
              </div>
              <p className="mt-4 text-body-sm text-ink-soft">
                Pagas por etapa con CoDi, directo a su cuenta y sin comisión.
              </p>
            </Card>
          </aside>
        </div>
      </main>

      {/* Barra fija en móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-pagina items-center justify-between gap-4">
          <div>
            <p className="text-body-sm text-ink-soft">Desde</p>
            <p className="num font-display text-title-lg text-ink">{mxn(p.precio_desde)}</p>
          </div>
          {visita ? (
            <Button href={`/profesionistas/${p.slug}/visita`}>Agendar visita</Button>
          ) : (
            proyectos[0] && <Button href={`/servicios/${proyectos[0].id}`}>Ver paquetes</Button>
          )}
        </div>
      </div>
    </div>
  );
}
