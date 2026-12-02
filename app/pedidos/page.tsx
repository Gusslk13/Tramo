import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { Card, DemoTag, StatusBadge } from '@/components/ui';
import { pedidosEjemplo } from '@/mocks/pedido';
import { mxn } from '@/lib/format';

export default function MisPedidosPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <ClienteHeader actual="/pedidos" />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Mis pedidos</h1>
          <DemoTag />
        </div>

        <ul className="mt-8 grid gap-4">
          {pedidosEjemplo.map((p) => {
            const pagadas = p.etapas.filter((e) => e.estado === 'pagado').length;
            const pagado = p.etapas.filter((e) => e.estado === 'pagado').reduce((s, e) => s + e.monto, 0);
            return (
              <li key={p.id}>
                <Link href={`/pedidos/${p.id}`} className="block rounded-2xl" aria-label={`Abrir pedido ${p.titulo}`}>
                  <Card interactiva className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-title-lg text-ink">{p.titulo}</h2>
                        <p className="text-body-sm text-ink-soft">{p.profesionista_nombre}</p>
                      </div>
                      <ChevronRight className="mt-1 h-5 w-5 flex-none text-ink-faint" strokeWidth={1.75} aria-hidden />
                    </div>

                    <div
                      className="mt-4 flex h-2.5 gap-1.5 overflow-hidden rounded-full"
                      role="img"
                      aria-label={`${pagadas} de ${p.etapas.length} ${p.etapas.length === 1 ? 'etapa pagada' : 'etapas pagadas'}`}
                    >
                      {p.etapas.map((e) => (
                        <i
                          key={e.nombre}
                          className={
                            'block flex-1 ' +
                            (e.estado === 'pagado'
                              ? 'bg-estado-pagado-dot'
                              : e.estado === 'en_revision'
                                ? 'bg-estado-revision-dot'
                                : 'bg-line-strong')
                          }
                        />
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <StatusBadge estado={p.estado} etiqueta={p.estado_texto} />
                      <p className="text-body-sm text-ink-soft">
                        <span className="num font-semibold text-ink">{mxn(pagado)}</span> de{' '}
                        <span className="num">{mxn(p.monto_total)}</span> pagados
                      </p>
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
