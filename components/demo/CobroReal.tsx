'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, QrCode, Smartphone } from 'lucide-react';
import { Button, cn } from '@/components/ui';
import type { MetodoCodi } from '@/lib/types';
import { mxnExacto } from '@/lib/format';
import { MONTO_REAL, type ControlCobro } from './useCobroReal';

const campo =
  'min-h-[44px] w-full min-w-0 rounded-xl border border-line-strong bg-white px-3 text-[16px] text-ink focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15';

export const AvisoReal = () => (
  <p className="rounded-xl bg-ink px-3 py-2 text-center text-label-lg text-white">
    Cobro real de prueba: <span className="num">{mxnExacto(MONTO_REAL)}</span>
  </p>
);

/** Interruptor de quien presenta: apagado es simulación; encenderlo pide el PIN. */
export function InterruptorReal({ cobro }: { cobro: ControlCobro }) {
  const [pidiendo, setPidiendo] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [revisando, setRevisando] = useState(false);
  const encendido = cobro.activo || pidiendo;

  const alternar = () => {
    setError('');
    setPin('');
    if (cobro.activo) cobro.apagar();
    setPidiendo(!encendido);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setRevisando(true);
    setError('');
    try {
      await cobro.activar(pin);
      setPidiendo(false);
      setPin('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo activar.');
    } finally {
      setRevisando(false);
    }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={encendido}
        onClick={alternar}
        disabled={cobro.estado === 'creando'}
        className="flex min-h-[44px] items-center justify-between gap-3 text-left text-label-lg text-ink"
      >
        Cobro real con Pey
        <span className={cn('relative h-7 w-12 flex-none rounded-full transition-colors', encendido ? 'bg-acento' : 'bg-line-strong')} aria-hidden>
          <span className={cn('absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform', encendido && 'translate-x-5')} />
        </span>
      </button>
      {pidiendo && !cobro.activo && (
        <form onSubmit={enviar} className="flex gap-2">
          <input
            type="password"
            autoComplete="off"
            aria-label="PIN del demo"
            placeholder="PIN del demo"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className={campo}
          />
          <Button type="submit" disabled={!pin} cargando={revisando}>
            Activar
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-body-sm text-estado-cancelado">
          {error} Se queda en simulación.
        </p>
      )}
      {cobro.activo && <AvisoReal />}
      {cobro.estado === 'esperando' && (
        <p className="text-body-sm text-ink-soft">Hay un cobro pendiente. Si apagas esto, no autorices el aviso.</p>
      )}
    </div>
  );
}

/** Pantalla del cobro de $1.00: elegir cómo, esperar y, si algo falla, volver a la simulación. */
export function PanelCobroReal({ cobro, simular }: { cobro: ControlCobro; simular: () => void }) {
  const [metodo, setMetodo] = useState<MetodoCodi>(cobro.metodo);
  const [celular, setCelular] = useState(cobro.celular);
  const espera = cobro.estado === 'esperando' || cobro.estado === 'creando';
  const yaCreado = cobro.estado === 'esperando' || cobro.lento || cobro.estado === 'fallo';

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    cobro.cobrar(metodo, metodo === 'push' ? celular : '');
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <AvisoReal />
      <p className="text-body-sm text-ink-soft">
        Se cobra a quien lo autorice y llega a la cuenta ligada a Pey. En la historia, el anticipo es de $4,000.
      </p>

      {cobro.estado === 'listo' && (
        <form onSubmit={enviar} className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <div role="group" aria-label="Forma de pago" className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
            {(
              [
                ['push', 'Aviso al celular', Smartphone],
                ['qr', 'Código QR', QrCode],
              ] as const
            ).map(([id, texto, Icono]) => (
              <button
                key={id}
                type="button"
                aria-pressed={metodo === id}
                onClick={() => setMetodo(id)}
                className={cn(
                  'flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-1 text-label-md',
                  metodo === id ? 'bg-paper text-ink shadow-suave' : 'text-ink-soft',
                )}
              >
                <Icono className="h-4 w-4 flex-none" strokeWidth={1.75} aria-hidden />
                {texto}
              </button>
            ))}
          </div>
          {metodo === 'push' && (
            <label className="grid gap-1 text-label-md text-ink">
              Celular con CoDi (10 dígitos)
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                value={celular}
                onChange={(e) => setCelular(e.target.value.replace(/\D/g, ''))}
                className={campo}
              />
            </label>
          )}
          <Button type="submit" bloque tamano="lg" disabled={metodo === 'push' && celular.length !== 10}>
            {metodo === 'push' ? `Cobrar ${mxnExacto(MONTO_REAL)}` : 'Generar código QR'}
          </Button>
        </form>
      )}

      {espera && (
        <div className="grid justify-items-center gap-2 text-center" role="status">
          {cobro.qrImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cobro.qrImage} alt="Código QR de CoDi para pagar" width={200} height={200} className="h-48 w-48 rounded-lg border border-line" />
          ) : (
            <Loader2 className="h-10 w-10 animate-spin text-cobalt" aria-hidden />
          )}
          <p className="font-display text-title-lg text-ink">
            {cobro.estado === 'creando'
              ? 'Creando el cobro en Pey…'
              : cobro.metodo === 'push'
                ? 'Autoriza el aviso en la app del banco'
                : 'Escanéalo desde la app del banco'}
          </p>
          {cobro.referencia && (
            <p className="num text-body-sm text-ink-soft [overflow-wrap:anywhere]">Referencia CoDi: {cobro.referencia}</p>
          )}
          <p className="text-body-sm text-ink-soft">Se marca como pagado solo cuando Pey lo confirma.</p>
          {cobro.error && <p className="text-body-sm text-estado-cancelado">{cobro.error} Se sigue intentando.</p>}
        </div>
      )}

      {cobro.estado === 'fallo' && (
        <div className="grid gap-2">
          <p role="alert" className="rounded-xl bg-estado-cancelado-bg p-3 text-body-md text-estado-cancelado [overflow-wrap:anywhere]">
            {cobro.error}
          </p>
          <Button variante="secundario" bloque onClick={cobro.reintentar}>
            Intentar otra vez
          </Button>
        </div>
      )}

      {(cobro.lento || cobro.estado === 'fallo') && (
        <div className="grid gap-2 border-t border-line pt-3">
          {yaCreado && (
            <p className="text-body-sm text-ink-soft">
              Si de todos modos llega el aviso y no quieres pagar {mxnExacto(MONTO_REAL)}, no lo autorices.
            </p>
          )}
          <Button bloque onClick={simular}>
            Pasar a la simulación
          </Button>
        </div>
      )}
    </div>
  );
}
