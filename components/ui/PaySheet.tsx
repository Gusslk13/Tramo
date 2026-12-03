'use client';

import { useEffect, useRef, useState } from 'react';
import { QrCode, Smartphone, X } from 'lucide-react';
import type { MetodoCodi, SolicitudPagoCodi } from '@/lib/types';
import { mxnExacto } from '@/lib/format';
import { Button } from './Button';
import { CodiMark } from './Badges';
import { cn } from './cn';

export type FasePago = 'elegir' | 'esperando' | 'pagado' | 'expirado';

interface PaySheetProps {
  solicitud: SolicitudPagoCodi;
  fase: FasePago;
  onMetodo: (m: MetodoCodi) => void;
  onGenerar: () => void;
  onCerrar: () => void;
  /** Se llama al terminar la animación de confirmación. */
  onVerRecibo?: () => void;
}

const formatoReloj = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/**
 * Hoja de pago CoDi. Es presentacional: el estado real (cobro creado, pagado,
 * expirado) lo decide el backend y llega por `fase`. Es una hoja y no una
 * página porque pagar es una tarea que pide atención completa.
 */
export function PaySheet({ solicitud, fase, onMetodo, onGenerar, onCerrar, onVerRecibo }: PaySheetProps) {
  const [resta, setResta] = useState(solicitud.expira_en_s);
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cerrarRef.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);

  useEffect(() => {
    setResta(solicitud.expira_en_s);
  }, [solicitud.expira_en_s, fase]);

  useEffect(() => {
    if (fase !== 'esperando') return;
    const t = setInterval(() => setResta((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [fase]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
      <div className="absolute inset-0 animate-aparece bg-ink/50" onClick={onCerrar} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-titulo"
        className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain animate-hoja-sube rounded-t-[28px] bg-paper p-6 shadow-hoja sm:rounded-[28px]"
        style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
      >
        <button
          ref={cerrarRef}
          onClick={onCerrar}
          aria-label="Cerrar"
          className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5"
        >
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>

        {fase === 'pagado' ? (
          <Confirmacion solicitud={solicitud} onVerRecibo={onVerRecibo} onCerrar={onCerrar} />
        ) : (
          <>
            <h2 id="pay-titulo" className="font-display text-headline-sm text-ink">
              Pagar con CoDi
            </h2>
            <p className="num mt-1 font-display text-display-lg-mobile text-ink">{mxnExacto(solicitud.monto)}</p>
            <p className="mt-1 text-body-md text-ink-soft">{solicitud.concepto}</p>

            <div className="mt-4 flex items-start gap-3 rounded-lg bg-estado-pagado-bg p-3.5 text-body-sm text-[#0B4B33]">
              <CodiMark className="mt-0.5 h-5 w-5 flex-none" />
              <span>
                Va directo a la cuenta de <b>{solicitud.beneficiario}</b>. Sin comisión. Tramo nunca guarda tu dinero.
              </span>
            </div>

            <div role="tablist" aria-label="Forma de pago" className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
              {(
                [
                  ['push', 'Aviso al celular', Smartphone],
                  ['qr', 'Código QR', QrCode],
                ] as const
              ).map(([id, texto, Icono]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={solicitud.metodo === id}
                  disabled={fase === 'esperando'}
                  onClick={() => onMetodo(id)}
                  className={cn(
                    'flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-label-lg transition-[background-color,color,box-shadow] duration-state-change',
                    solicitud.metodo === id ? 'bg-paper text-ink shadow-suave' : 'text-ink-soft hover:text-ink',
                    'disabled:opacity-60',
                  )}
                >
                  <Icono className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  {texto}
                </button>
              ))}
            </div>

            <div className="mt-5 min-h-[188px]" aria-live="polite">
              {fase === 'elegir' && (
                <p className="text-body-md text-ink-soft">
                  {solicitud.metodo === 'push'
                    ? 'Te mandamos un aviso a tu celular. Lo abres, confirmas en tu app del banco y listo.'
                    : 'Genera un código y escanéalo desde la app de tu banco.'}
                </p>
              )}
              {fase === 'esperando' && solicitud.metodo === 'push' && (
                <Espera titulo="Esperando tu confirmación" detalle="Abre el aviso en tu celular y confirma el pago." />
              )}
              {fase === 'esperando' && solicitud.metodo === 'qr' && (
                <div className="flex flex-col items-center gap-3">
                  <QrMarcador src={solicitud.qr_image} />
                  <p className="text-body-sm text-ink-soft">Escanéalo desde la app de tu banco.</p>
                </div>
              )}
              {fase === 'expirado' && (
                <p className="rounded-lg bg-estado-cancelado-bg p-4 text-body-md text-estado-cancelado">
                  El cobro expiró. Genera uno nuevo para pagar.
                </p>
              )}
            </div>

            {fase === 'esperando' && (
              <p className="num mt-1 text-center text-label-lg text-ink-soft">
                Vence en <span className={resta < 60 ? 'text-estado-cancelado' : 'text-ink'}>{formatoReloj(resta)}</span>
              </p>
            )}

            <Button
              bloque
              tamano="lg"
              className="mt-4"
              cargando={fase === 'esperando' && solicitud.metodo === 'push'}
              disabled={fase === 'esperando' && solicitud.metodo === 'qr'}
              onClick={onGenerar}
            >
              {fase === 'elegir' && (solicitud.metodo === 'push' ? 'Mandar aviso a mi celular' : 'Generar código QR')}
              {fase === 'esperando' && 'Esperando el pago…'}
              {fase === 'expirado' && 'Generar cobro nuevo'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function Espera({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <div className="relative grid h-16 w-16 place-items-center rounded-full bg-cobalt-50 text-cobalt">
        <span className="absolute inset-0 animate-anillo rounded-full border-2 border-cobalt" aria-hidden />
        <Smartphone className="h-7 w-7" strokeWidth={1.75} aria-hidden />
      </div>
      <p className="font-display text-title-lg text-ink">{titulo}</p>
      <p className="text-body-sm text-ink-soft">{detalle}</p>
    </div>
  );
}

/** Con imagen real la muestra; sin ella dibuja un marcador claramente distinto de un QR. */
function QrMarcador({ src }: { src?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Código QR de CoDi para pagar" width={176} height={176} className="h-44 w-44 rounded-lg border border-line" />;
  }
  return (
    <div
      role="img"
      aria-label="Aquí aparece el código QR que genera el cobro"
      className="grid h-44 w-44 place-items-center rounded-lg border-2 border-dashed border-line-strong bg-canvas text-ink-faint"
    >
      <QrCode className="h-16 w-16" strokeWidth={1.25} aria-hidden />
    </div>
  );
}

function Confirmacion({
  solicitud,
  onVerRecibo,
  onCerrar,
}: {
  solicitud: SolicitudPagoCodi;
  onVerRecibo?: () => void;
  onCerrar: () => void;
}) {
  return (
    <div className="flex flex-col items-center py-4 text-center" role="status">
      <div className="relative grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 animate-anillo rounded-full bg-estado-pagado-dot/30" aria-hidden />
        <span className="grid h-20 w-20 animate-pop place-items-center rounded-full bg-estado-pagado-dot text-white">
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeDasharray="22" strokeDashoffset="22" className="animate-trazo" />
          </svg>
        </span>
      </div>
      <h2 id="pay-titulo" className="mt-4 font-display text-headline-md text-ink">
        Pago recibido
      </h2>
      <p className="num mt-1 font-display text-display-lg-mobile text-ink">{mxnExacto(solicitud.monto)}</p>
      <p className="mt-2 text-body-md text-ink-soft">
        Ya está en la cuenta de {solicitud.beneficiario}. Comisión: <span className="num">$0</span>.
      </p>
      <div className="mt-6 grid w-full gap-2">
        {onVerRecibo && (
          <Button bloque tamano="lg" onClick={onVerRecibo}>
            Ver recibo
          </Button>
        )}
        <Button bloque variante="fantasma" onClick={onCerrar}>
          Volver al pedido
        </Button>
      </div>
    </div>
  );
}
