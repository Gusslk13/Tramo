'use client';

import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PanelCobroReal } from '@/components/demo/CobroReal';
import { MONTO_REAL, useCobroReal, type ControlCobro } from '@/components/demo/useCobroReal';
import { Button, PaySheet } from '@/components/ui';
import { mxnExacto } from '@/lib/format';

/** El mismo cobro real del demo (PIN en memoria, $1.00), compartido por las pantallas de la app. */
const Contexto = createContext<ControlCobro | null>(null);

export function ProveedorCobro({ children }: { children: ReactNode }) {
  const cobro = useCobroReal();
  return <Contexto.Provider value={cobro}>{children}</Contexto.Provider>;
}

export const useCobroApp = () => useContext(Contexto)!;

export interface PagoReal {
  monto: number;
  referencia: string;
}

type Props = Omit<ComponentProps<typeof PaySheet>, 'onVerRecibo'> & { onVerRecibo: (real?: PagoReal) => void };

/** Hoja de pago: simulada por defecto; real solo si se encendió en Perfil. */
export function HojaPago({ onVerRecibo, ...props }: Props) {
  const cobro = useCobroApp();
  if (!cobro.activo) return <PaySheet {...props} onVerRecibo={() => onVerRecibo()} />;

  const pagado = cobro.estado === 'pagado';
  const terminar = () => {
    if (pagado) {
      onVerRecibo({ monto: MONTO_REAL, referencia: cobro.referencia });
      cobro.reintentar();
    } else props.onCerrar();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
      <div className="absolute inset-0 animate-aparece bg-ink/50" onClick={terminar} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pagar con CoDi"
        className="relative max-h-[92dvh] w-full max-w-md animate-hoja-sube overflow-y-auto rounded-t-[28px] bg-paper p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-hoja sm:rounded-[28px]"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-headline-sm text-ink">Pagar con CoDi</h2>
          <button onClick={terminar} aria-label="Cerrar" className="grid h-11 w-11 place-items-center rounded-full text-ink-soft">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {pagado ? (
          <div role="status" className="grid justify-items-center gap-3 text-center">
            <CheckCircle2 className="h-14 w-14 text-estado-pagado" strokeWidth={1.75} aria-hidden />
            <p className="font-display text-headline-md text-ink">Pago confirmado</p>
            <p className="num text-body-md text-ink-soft">Cobro real de prueba: {mxnExacto(MONTO_REAL)}</p>
            <Button bloque tamano="lg" onClick={terminar}>
              Ver recibo
            </Button>
          </div>
        ) : (
          <PanelCobroReal cobro={cobro} simular={cobro.apagar} />
        )}
      </div>
    </div>
  );
}
