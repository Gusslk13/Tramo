import Link from 'next/link';
import { MessageSquareText } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import { Button, Card, CodiBadge, DemoTag, StatusBadge } from '@/components/ui';
import { especialistaEjemplo as e, solicitudesNuevas, trabajosActivos } from '@/mocks/especialista';
import { mxn, plural } from '@/lib/format';
import { getServiceSupabase } from '@/lib/supabase';

export const revalidate = 0;

export default async function PanelEspecialistaPage() {
  const supabase = getServiceSupabase();
  // Proyectos guardados en la base: desde aquí se suben avances y se cobran.
  const { data } = await supabase
    .from('proyectos')
    .select('id, titulo, cliente_nombre, monto_total')
    .order('created_at', { ascending: false });
  const guardados = data ?? [];

  return (
    <div className="min-h-dvh bg-canvas">
      <EspecialistaHeader actual="/especialista/panel" />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Buenas, {e.nombre_negocio}</h1>
          <DemoTag />
        </div>

        {/* Resumen */}
        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <dt className="text-label-md text-ink-soft">Por cobrar</dt>
            <dd className="num mt-1 font-display text-headline-lg text-ink">{mxn(e.por_cobrar)}</dd>
            <p className="text-body-sm text-ink-soft">en etapas que aún no se pagan</p>
          </Card>
          <Card className="p-5">
            <dt className="text-label-md text-ink-soft">Cobrado este mes</dt>
            <dd className="num mt-1 font-display text-headline-lg text-estado-pagado">{mxn(e.cobrado_mes)}</dd>
            <p className="text-body-sm text-ink-soft">directo a tu cuenta, sin comisión</p>
          </Card>
          <Card className="p-5">
            <dt className="text-label-md text-ink-soft">Trabajos activos</dt>
            <dd className="num mt-1 font-display text-headline-lg text-ink">{e.trabajos_activos}</dd>
            <div className="mt-2">
              <CodiBadge cantidad={e.pagos_codi} />
            </div>
          </Card>
        </dl>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Trabajos activos */}
          <section aria-labelledby="activos" className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="activos" className="font-display text-headline-md text-ink">
                Trabajos activos
              </h2>
              <span className="text-label-md text-ink-soft">{plural(trabajosActivos.length, 'trabajo', 'trabajos')}</span>
            </div>
            <ul className="mt-4 grid gap-4">
              {trabajosActivos.map((t) => (
                <li key={t.id}>
                  <Card className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-title-lg text-ink">{t.titulo}</h3>
                        <p className="text-body-sm text-ink-soft">{t.cliente}</p>
                      </div>
                      <StatusBadge estado={t.estado} />
                    </div>
                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-line-strong" role="img" aria-label={`${mxn(t.pagado)} de ${mxn(t.monto_total)} pagados`}>
                      <i className="block h-full bg-estado-pagado-dot" style={{ width: `${(t.pagado / t.monto_total) * 100}%` }} />
                    </div>
                    <p className="mt-2 text-body-sm text-ink-soft">
                      <span className="num font-semibold text-ink">{mxn(t.pagado)}</span> de{' '}
                      <span className="num">{mxn(t.monto_total)}</span> pagados
                    </p>
                    <p className="mt-3 rounded-xl bg-canvas px-4 py-3 text-label-md text-ink">{t.accion}</p>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          {/* Solicitudes nuevas */}
          <aside aria-labelledby="solicitudes">
            <h2 id="solicitudes" className="font-display text-headline-md text-ink">
              Solicitudes nuevas
            </h2>
            <ul className="mt-4 grid gap-3">
              {solicitudesNuevas.map((s) => (
                <li key={s.id}>
                  <Card className="p-5">
                    <div className="flex items-start gap-3">
                      <MessageSquareText className="mt-0.5 h-5 w-5 flex-none text-cobalt" strokeWidth={1.75} aria-hidden />
                      <div className="min-w-0">
                        <p className="text-label-lg text-ink">{s.resumen}</p>
                        <p className="text-body-sm text-ink-soft">
                          {s.cliente} · {s.colonia} · {s.hace}
                        </p>
                      </div>
                    </div>
                    <Button href="/cotizaciones/nueva" variante="secundario" tamano="sm" className="mt-4">
                      Cotizar por etapas
                    </Button>
                  </Card>
                </li>
              ))}
            </ul>
            <Button href="/especialista/servicios/nuevo" bloque className="mt-6">
              Publicar un servicio
            </Button>
          </aside>
        </div>

        {guardados.length > 0 && (
          <section aria-labelledby="guardados" className="mt-12">
            <h2 id="guardados" className="font-display text-headline-md text-ink">
              Cobros guardados
            </h2>
            <p className="text-body-md text-ink-soft">Entra a uno para ver sus etapas y subir avances.</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guardados.map((p) => (
                <li key={p.id}>
                  <Link href={`/especialista/pedido/${p.id}`} className="block h-full rounded-2xl">
                    <Card interactiva className="h-full p-5">
                      <h3 className="font-display text-title-lg text-ink">{p.titulo}</h3>
                      <p className="text-body-md text-ink-soft">{p.cliente_nombre}</p>
                      <p className="num mt-2 text-label-lg text-ink">{mxn(Number(p.monto_total))}</p>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Herramientas */}
        <section aria-labelledby="herramientas" className="mt-12">
          <h2 id="herramientas" className="font-display text-headline-md text-ink">
            Herramientas
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { href: '/especialista/oferta', t: 'Oferta personalizada', d: 'Arma una cotización por etapas para el chat.' },
              { href: '/especialista/avance', t: 'Subir avance', d: 'Fotos y ticket de material de una etapa.' },
              { href: '/especialista/horas', t: 'Registrar horas', d: 'Para trabajos que cobras por hora.' },
              { href: '/especialista/qr', t: 'Mi QR imprimible', d: 'Un cartel para tu taller o camioneta.' },
              { href: '/especialista/historial', t: 'Historial de cobros', d: 'Descárgalo para tu contabilidad.' },
            ].map((h) => (
              <li key={h.href}>
                <Link href={h.href} className="block h-full rounded-2xl">
                  <Card interactiva className="h-full p-5">
                    <h3 className="font-display text-title-lg text-ink">{h.t}</h3>
                    <p className="mt-1 text-body-md text-ink-soft">{h.d}</p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
