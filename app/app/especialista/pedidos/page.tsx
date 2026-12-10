import { Button, Card, StatusBadge } from '@/components/ui';
import { trabajosActivos } from '@/mocks/especialista';
import { pedidosEjemplo } from '@/mocks/pedido';
import { mxn } from '@/lib/format';

export default function PedidosEspecialista() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-8 pt-4">
      <h1 className="sr-only">Pedidos</h1>
      <ul className="grid gap-4">
        {trabajosActivos.map((t) => {
          // Las etapas salen del pedido de ejemplo del mismo trabajo, si existe.
          const etapas = pedidosEjemplo.find((p) => p.titulo === t.titulo)?.etapas;
          return (
            <li key={t.id}>
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-title-lg text-ink">{t.titulo}</h2>
                    <p className="text-body-sm text-ink-soft">{t.cliente}</p>
                  </div>
                  <StatusBadge estado={t.estado} />
                </div>
                {etapas && (
                  <ul className="mt-3 divide-y divide-line">
                    {etapas.map((e) => (
                      <li key={e.nombre} className="flex items-center justify-between gap-2 py-2">
                        <span className="text-label-md text-ink">
                          {e.nombre} · <span className="num">{mxn(e.monto)}</span>
                        </span>
                        <StatusBadge estado={e.estado} />
                      </li>
                    ))}
                  </ul>
                )}
                <p className="num mt-2 text-body-sm text-ink-soft">
                  {mxn(t.pagado)} de {mxn(t.monto_total)} pagados
                </p>
                <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-label-md text-ink">{t.accion}</p>
                {t.estado === 'pendiente' && (
                  <Button href="/especialista/avance" bloque className="mt-3">
                    Subir avance con fotos
                  </Button>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
