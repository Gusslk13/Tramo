import Link from 'next/link';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { Button, Card, CodiBadge, DemoTag } from '@/components/ui';
import { cotizacionesParaComparar } from '@/mocks/chat';
import { getProfesionistas } from '@/lib/data/marketplace';
import { mxn, plural } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function CompararPage() {
  const profesionistas = await getProfesionistas();
  const filas = cotizacionesParaComparar
    .map(({ slug, oferta }) => ({ oferta, pro: profesionistas.find((p) => p.slug === slug) }))
    .filter((f): f is { oferta: typeof f.oferta; pro: NonNullable<typeof f.pro> } => !!f.pro);
  const menorPrecio = Math.min(...filas.map((f) => f.oferta.monto_total));
  const menorDias = Math.min(...filas.map((f) => f.oferta.dias_entrega));

  return (
    <div className="min-h-screen bg-canvas">
      <ClienteHeader actual="/comparar" />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Compara tus cotizaciones</h1>
          <DemoTag />
        </div>
        <p className="mt-2 max-w-[60ch] text-body-lg text-ink-soft">
          Portón corredizo de 3.5 m con motor. Mira precio, plazo, garantía y cómo se paga cada una antes de elegir.
        </p>

        <ul className="mt-8 grid gap-5 lg:grid-cols-3">
          {filas.map(({ oferta, pro }) => (
            <li key={oferta.id}>
              <Card as="article" className="flex h-full flex-col p-6" aria-label={`Cotización de ${pro.nombre_negocio}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-title-lg text-ink">{pro.nombre_negocio}</h2>
                    <p className="text-body-sm text-ink-soft">
                      {pro.calificacion?.toFixed(1)} de 5 · {plural(pro.resenas_verificadas, 'reseña', 'reseñas')}
                    </p>
                  </div>
                </div>

                <p className="num mt-4 font-display text-headline-lg text-ink">{mxn(oferta.monto_total)}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {oferta.monto_total === menorPrecio && (
                    <span className="rounded-full bg-estado-pagado-bg px-3 py-1 text-label-sm text-estado-pagado">
                      Precio más bajo
                    </span>
                  )}
                  {oferta.dias_entrega === menorDias && (
                    <span className="rounded-full bg-cobalt-50 px-3 py-1 text-label-sm text-cobalt-700">
                      Entrega más rápida
                    </span>
                  )}
                </div>

                <dl className="mt-5 grid gap-3 text-body-md">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Entrega</dt>
                    <dd className="num font-semibold text-ink">{plural(oferta.dias_entrega, 'día', 'días')}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Garantía</dt>
                    <dd className="text-right font-semibold text-ink">
                      {pro.garantia ? `${plural(pro.garantia.meses, 'mes', 'meses')} en ${pro.garantia.cubre}` : 'Sin garantía por escrito'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Responde en</dt>
                    <dd className="num font-semibold text-ink">{pro.responde_en_min} min</dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <p className="text-label-md text-ink">{plural(oferta.etapas.length, 'etapa de pago', 'etapas de pago')}</p>
                  <ul className="mt-2 divide-y divide-line border-y border-line text-body-sm">
                    {oferta.etapas.map((e) => (
                      <li key={e.nombre} className="flex justify-between gap-3 py-2">
                        <span className="text-ink-soft">{e.nombre}</span>
                        <span className="num font-semibold text-ink">{mxn(e.monto)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4">
                  <CodiBadge cantidad={pro.trabajos_pagados_codi} />
                </div>

                <div className="mt-auto grid gap-2 pt-6">
                  <Button href={`/chat/${pro.slug}`} bloque>
                    Ver cotización y aceptar
                  </Button>
                  <Button href={`/profesionistas/${pro.slug}`} variante="secundario" bloque>
                    Ver perfil
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-[62ch] text-body-sm text-ink-soft">
          Aceptar una cotización no cobra nada: pagas solo el anticipo con CoDi y cada etapa hasta que revisas las fotos
          del avance. <Link href="/explorar" className="text-cobalt underline underline-offset-2">Buscar más especialistas</Link>.
        </p>
      </main>
    </div>
  );
}
