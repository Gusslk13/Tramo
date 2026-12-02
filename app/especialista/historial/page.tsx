'use client';

import Link from 'next/link';
import { Download, Printer } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import { Button, Card, DemoTag } from '@/components/ui';
import { historialCobros } from '@/mocks/especialista';
import { mxn, mxnExacto, plural } from '@/lib/format';

const fechaLarga = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

/** Convierte el historial a CSV (con BOM para que Excel respete los acentos) y lo descarga. */
function descargarCsv() {
  const columnas = ['Folio', 'Fecha', 'Cliente', 'Concepto', 'Etapa', 'Monto MXN', 'Comisión MXN', 'Referencia CoDi'];
  const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const filas = historialCobros.map((c) =>
    [c.folio, c.fecha, c.cliente, c.concepto, c.etapa, c.monto.toFixed(2), '0.00', c.referencia].map(celda).join(','),
  );
  const blob = new Blob(['﻿' + [columnas.map(celda).join(','), ...filas].join('\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'historial-de-cobros-tramo.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export default function HistorialPage() {
  const total = historialCobros.reduce((s, c) => s + c.monto, 0);
  return (
    <div className="min-h-screen bg-canvas">
      <div className="print:hidden">
        <EspecialistaHeader />
      </div>
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <Link href="/especialista/panel" className="inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt print:hidden">
          ← Panel
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Historial de cobros</h1>
          <DemoTag />
        </div>
        <p className="mt-2 max-w-[60ch] text-body-lg text-ink-soft">
          Todo lo que te han pagado con CoDi. Descárgalo para tu contabilidad o imprímelo.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <p className="text-body-md text-ink-soft">
            {plural(historialCobros.length, 'cobro', 'cobros')} ·{' '}
            <span className="num font-semibold text-ink">{mxn(total)}</span> en total · comisión de Tramo:{' '}
            <span className="num">$0</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variante="secundario" icono={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
              Imprimir
            </Button>
            <Button icono={<Download className="h-4 w-4" />} onClick={descargarCsv}>
              Descargar CSV
            </Button>
          </div>
        </div>

        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-body-md">
              <caption className="sr-only">Cobros recibidos con CoDi, del más reciente al más antiguo</caption>
              <thead className="border-b border-line bg-canvas text-label-md text-ink-soft">
                <tr>
                  <th scope="col" className="px-5 py-3">Fecha</th>
                  <th scope="col" className="px-5 py-3">Concepto</th>
                  <th scope="col" className="px-5 py-3">Etapa</th>
                  <th scope="col" className="px-5 py-3">Folio</th>
                  <th scope="col" className="px-5 py-3 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {historialCobros.map((c) => (
                  <tr key={c.folio}>
                    <td className="num whitespace-nowrap px-5 py-3 text-ink-soft">{fechaLarga(c.fecha)}</td>
                    <td className="px-5 py-3 text-ink">
                      {c.concepto}
                      <span className="block text-body-sm text-ink-soft">{c.cliente}</span>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{c.etapa}</td>
                    <td className="num px-5 py-3 text-ink-soft">{c.folio}</td>
                    <td className="num px-5 py-3 text-right font-semibold text-ink">{mxnExacto(c.monto)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line bg-canvas">
                <tr>
                  <th scope="row" colSpan={4} className="px-5 py-3 text-right text-label-lg text-ink">
                    Total
                  </th>
                  <td className="num px-5 py-3 text-right font-display text-title-lg text-ink">{mxnExacto(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
