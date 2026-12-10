'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Printer, ReceiptText, ShieldCheck } from 'lucide-react';
import {
  Button,
  Card,
  DemoTag,
  PiezaTrabajo,
  Receipt,
  StatusBadge,
  TextArea,
  Timeline,
} from '@/components/ui';
import type { FasePago } from '@/components/ui';
import type { MetodoCodi, PedidoCliente, ReciboPago } from '@/lib/types';
import { mxn, plural } from '@/lib/format';
import { HojaPago, type PagoReal } from '@/components/app/Cobro';
import { useEstadoSesion } from '@/lib/estadoSesion';

/** Detalle de un pedido. El pago y el reclamo de garantía son de demostración. */
export function PedidoDetalle({ pedido }: { pedido: PedidoCliente }) {
  const [etapas, setEtapas] = useEstadoSesion(`etapas-${pedido.id}`, () => pedido.etapas);
  const [recibos, setRecibos] = useEstadoSesion<ReciboPago[]>(`recibos-${pedido.id}`, () => pedido.recibos);
  const [pagando, setPagando] = useState(false);
  const [fase, setFase] = useState<FasePago>('elegir');
  const [metodo, setMetodo] = useState<MetodoCodi>('push');
  const [reclamo, setReclamo] = useState(false);
  const [textoReclamo, setTextoReclamo] = useState('');
  const [errorReclamo, setErrorReclamo] = useState('');
  const [reclamoEnviado, setReclamoEnviado] = useState(false);
  const [reciboAbierto, setReciboAbierto] = useState<string | null>(null);

  const etapaPorRevisar = etapas.find((e) => e.estado === 'en_revision');
  const pagado = etapas.filter((e) => e.estado === 'pagado').reduce((s, e) => s + e.monto, 0);
  const terminado = etapas.every((e) => e.estado === 'pagado');

  useEffect(() => {
    if (fase !== 'esperando') return;
    const t = setTimeout(() => setFase('pagado'), 3500);
    return () => clearTimeout(t);
  }, [fase]);

  const cerrarPago = () => {
    setPagando(false);
    setFase('elegir');
  };

  const registrarPago = (real?: PagoReal) => {
    if (!etapaPorRevisar) return;
    setEtapas((es) => es.map((e) => (e === etapaPorRevisar ? { ...e, estado: 'pagado' as const } : e)));
    setRecibos((rs) => [
      {
        folio: `TR-DEMO-${rs.length + 1}`,
        fecha: new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'medium', timeStyle: 'short' }),
        etapa: etapaPorRevisar.nombre,
        concepto: real ? 'Cobro real de prueba' : pedido.titulo,
        monto: real?.monto ?? etapaPorRevisar.monto,
        comision: 0,
        beneficiario: real ? 'Cuenta ligada a Pey' : pedido.profesionista_nombre,
        pagador: 'Cliente de ejemplo',
        metodo: 'CoDi',
        referencia: real?.referencia ?? String(4800000 + rs.length),
      },
      ...rs,
    ]);
  };

  const enviarReclamo = (e: React.FormEvent) => {
    e.preventDefault();
    if (textoReclamo.trim().length < 10) {
      setErrorReclamo('Cuéntale qué falló con al menos una frase.');
      return;
    }
    setErrorReclamo('');
    setReclamoEnviado(true);
  };

  return (
    <main className="mx-auto max-w-pagina px-5 pb-20 pt-6 sm:px-8">
      <Link href="/pedidos" className="solo-navegador inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
        ← Mis pedidos
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">{pedido.titulo}</h1>
        <DemoTag />
      </div>
      <p className="mt-1 text-body-lg text-ink-soft">
        con{' '}
        <Link href={`/profesionistas/${pedido.profesionista_slug}`} className="text-cobalt underline underline-offset-2">
          {pedido.profesionista_nombre}
        </Link>
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="grid min-w-0 content-start gap-8">
          {/* Progreso */}
          <Card className="p-6" aria-labelledby="progreso">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="progreso" className="font-display text-title-lg text-ink">
                Progreso del pago
              </h2>
              <p className="text-body-md text-ink-soft">
                <span className="num font-semibold text-ink">{mxn(pagado)}</span> de{' '}
                <span className="num">{mxn(pedido.monto_total)}</span>
              </p>
            </div>
            <ul className="mt-4 grid gap-3">
              {etapas.map((e) => (
                <li key={e.nombre} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-label-lg text-ink">{e.nombre}</p>
                    <p className="num text-body-sm text-ink-soft">{mxn(e.monto)}</p>
                  </div>
                  <StatusBadge estado={e.estado} />
                </li>
              ))}
            </ul>

            {etapaPorRevisar && (
              <div className="mt-5 rounded-xl bg-estado-revision-bg p-4">
                <p className="text-label-lg text-estado-revision">Hay un avance por revisar: {etapaPorRevisar.nombre}</p>
                <p className="mt-1 text-body-sm text-ink">
                  Revisa las fotos que subió. Pagas esta etapa con CoDi hasta que confirmes que quedó bien.
                </p>
                <ul className="mt-3 grid grid-cols-4 gap-2" aria-label="Fotos del avance (de demostración)">
                  {(['cobalto', 'cantera', 'acento', 'claro'] as const).map((t, i) => (
                    <li key={t}>
                      <PiezaTrabajo tono={t} titulo={`Foto ${i + 1}`} className="aspect-square w-full rounded-lg" />
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-body-sm text-ink-soft">Fotos de demostración.</p>
                <Button className="mt-3" onClick={() => setPagando(true)}>
                  Aprobar y pagar {mxn(etapaPorRevisar.monto)}
                </Button>
              </div>
            )}
            {terminado && (
              <p className="mt-5 rounded-xl bg-estado-pagado-bg p-4 text-label-lg text-estado-pagado">
                Pedido completo: todas las etapas están pagadas.
              </p>
            )}
          </Card>

          {/* Línea de tiempo */}
          <section aria-labelledby="linea">
            <h2 id="linea" className="font-display text-headline-md text-ink">
              Línea de tiempo
            </h2>
            <Card className="mt-4 p-6">
              <Timeline hitos={pedido.hitos} />
            </Card>
          </section>

          {/* Materiales */}
          <section aria-labelledby="materiales">
            <h2 id="materiales" className="font-display text-headline-md text-ink">
              Materiales
            </h2>
            <p className="mt-1 text-body-md text-ink-soft">
              El especialista sube el ticket de cada compra para que veas en qué se fue el material.
            </p>
            <Card className="mt-4 divide-y divide-line">
              {pedido.materiales.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="flex items-start gap-3">
                    <ReceiptText className="mt-0.5 h-5 w-5 flex-none text-cobalt" strokeWidth={1.75} aria-hidden />
                    <div>
                      <p className="text-label-lg text-ink">{m.concepto}</p>
                      <p className="text-body-sm text-ink-soft">Ticket del {m.fecha_ticket}</p>
                    </div>
                  </div>
                  <span className="num font-semibold text-ink">{mxn(m.monto)}</span>
                </div>
              ))}
              <div className="flex justify-between px-5 py-4 text-label-lg">
                <span className="text-ink-soft">Total en materiales</span>
                <span className="num text-ink">{mxn(pedido.materiales.reduce((s, m) => s + m.monto, 0))}</span>
              </div>
            </Card>
          </section>
        </div>

        <aside className="grid min-w-0 content-start gap-8">
          {/* Garantía */}
          {pedido.garantia && (
            <Card className="p-6" aria-labelledby="garantia">
              <h2 id="garantia" className="flex items-center gap-2 font-display text-title-lg text-ink">
                <ShieldCheck className="h-5 w-5 text-cobalt" strokeWidth={1.75} aria-hidden />
                Garantía del profesionista
              </h2>
              <p className="mt-2 text-body-md text-ink-soft">
                {plural(pedido.garantia.meses, 'mes', 'meses')} en {pedido.garantia.cubre}. Vigente:{' '}
                {pedido.garantia.vigente_hasta}. La da quien hizo el trabajo, no Tramo.
              </p>

              {reclamoEnviado ? (
                <p role="status" className="mt-4 rounded-xl bg-estado-pagado-bg p-4 text-body-md text-estado-pagado">
                  Le avisamos a {pedido.profesionista_nombre}. Te responde por el chat.
                </p>
              ) : reclamo ? (
                <form onSubmit={enviarReclamo} noValidate className="mt-4 grid gap-3">
                  <TextArea
                    etiqueta="¿Qué falló?"
                    value={textoReclamo}
                    onChange={(e) => setTextoReclamo(e.target.value)}
                    error={errorReclamo}
                    rows={3}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit">Enviar reclamo</Button>
                    <Button variante="fantasma" onClick={() => setReclamo(false)}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  className="mt-4"
                  variante="secundario"
                  disabled={!terminado}
                  onClick={() => setReclamo(true)}
                >
                  Usar garantía
                </Button>
              )}
              {!terminado && !reclamoEnviado && (
                <p className="mt-2 text-body-sm text-ink-soft">Se puede usar cuando el pedido esté entregado y pagado.</p>
              )}
            </Card>
          )}

          {/* Recibos */}
          <section aria-labelledby="recibos">
            <h2 id="recibos" className="font-display text-title-lg text-ink">
              Comprobantes de pago
            </h2>
            <ul className="mt-3 grid gap-3">
              {recibos.map((r) => (
                <li key={r.folio}>
                  {reciboAbierto === r.folio ? (
                    <Receipt
                      recibo={r}
                      acciones={
                        <div className="grid gap-2">
                          <Button variante="secundario" icono={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
                            Imprimir o guardar PDF
                          </Button>
                          <Button variante="fantasma" onClick={() => setReciboAbierto(null)}>
                            Cerrar
                          </Button>
                        </div>
                      }
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReciboAbierto(r.folio)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-4 text-left shadow-suave hover:border-cobalt"
                    >
                      <span>
                        <span className="block text-label-lg text-ink">{r.etapa}</span>
                        <span className="num block text-body-sm text-ink-soft">
                          {r.folio} · {r.fecha}
                        </span>
                      </span>
                      <span className="num font-semibold text-ink">{mxn(r.monto)}</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {pagando && etapaPorRevisar && (
        <HojaPago
          solicitud={{
            monto: etapaPorRevisar.monto,
            concepto: `${etapaPorRevisar.nombre} · ${pedido.titulo}`,
            beneficiario: pedido.profesionista_nombre,
            metodo,
            expira_en_s: 360,
          }}
          fase={fase}
          onMetodo={setMetodo}
          onGenerar={() => setFase('esperando')}
          onCerrar={cerrarPago}
          onVerRecibo={(real) => {
            registrarPago(real);
            cerrarPago();
          }}
        />
      )}
    </main>
  );
}
