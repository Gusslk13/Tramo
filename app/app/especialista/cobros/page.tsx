import { Card } from '@/components/ui';
import { historialCobros } from '@/mocks/especialista';
import { mxn, mxnExacto } from '@/lib/format';

const fecha = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });

export default function Cobros() {
  const total = historialCobros.reduce((s, c) => s + c.monto, 0);
  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-8 pt-4">
      <h1 className="sr-only">Cobros con CoDi</h1>
      <p className="text-body-md text-ink-soft">
        <span className="num font-semibold text-ink">{mxn(total)}</span> cobrados con CoDi · comisión de Tramo: $0
      </p>
      <Card className="mt-3 divide-y divide-line">
        {historialCobros.map((c) => (
          <div key={c.folio} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-label-lg text-ink">{c.concepto}</p>
              <p className="num truncate text-body-sm text-ink-soft">
                {fecha(c.fecha)} · {c.etapa} · {c.folio}
              </p>
            </div>
            <p className="num flex-none font-semibold text-ink">{mxnExacto(c.monto)}</p>
          </div>
        ))}
      </Card>
    </main>
  );
}
