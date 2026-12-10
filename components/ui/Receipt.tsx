import { Download } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ReciboPago } from '@/lib/types';
import { mxnExacto } from '@/lib/format';
import { Card } from './Card';
import { CodiBadge } from './Badges';
import { ArcoMark } from './Brand';

/** Recibo de un pago CoDi confirmado. */
export function Receipt({ recibo: r, acciones }: { recibo: ReciboPago; acciones?: ReactNode }) {
  const filas: [string, string][] = [
    ['Etapa', r.etapa],
    ['Concepto', r.concepto],
    ['Pagó', r.pagador],
    ['Recibió', r.beneficiario],
    ['Método', r.metodo],
    ['Referencia', r.referencia],
    ['Comisión de Tramo', '$0'],
  ];
  return (
    <Card as="article" className="mx-auto w-full max-w-md overflow-hidden" aria-label={`Recibo ${r.folio}`}>
      <div className="flex items-center justify-between bg-cobalt px-6 py-4 text-white">
        <span className="inline-flex items-center gap-2 font-display text-title-lg">
          <ArcoMark className="h-6 w-6" invertido />
          Recibo
        </span>
        <span className="num text-label-md text-cobalt-100">{r.folio}</span>
      </div>
      <div className="px-6 py-6 text-center">
        <p className="text-body-sm text-ink-soft">Total pagado</p>
        <p className="num font-display text-display-lg-mobile text-ink">{mxnExacto(r.monto)}</p>
        <div className="mt-3 flex justify-center">
          <CodiBadge />
        </div>
        <p className="num mt-2 text-body-sm text-ink-soft">{r.fecha}</p>
      </div>
      <dl className="mx-6 divide-y divide-line border-y border-line text-body-md">
        {filas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="num min-w-0 text-right font-semibold text-ink [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-2 px-6 py-5">
        {acciones ?? (
          <span className="inline-flex items-center justify-center gap-2 text-body-sm text-ink-soft">
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Descarga el PDF desde Mis pedidos
          </span>
        )}
      </div>
    </Card>
  );
}
