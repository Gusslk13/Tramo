'use client';

import { CircleAlert, Clock3, KeyRound, QrCode, RotateCcw, Smartphone, WifiOff } from 'lucide-react';
import type { InfoErrorPago } from '@/lib/erroresPago';

const ICONOS = {
  'sin-codi': Smartphone,
  telefono: Smartphone,
  'no-disponible': Clock3,
  expirado: Clock3,
  limite: Clock3,
  caido: WifiOff,
  pin: KeyRound,
  otro: CircleAlert,
} as const;

const boton =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-semibold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a8a]/20';

/**
 * Aviso de cobro que no salió: título corto, qué hacer y, si aplica, un botón.
 * Nunca muestra JSON, códigos HTTP, rutas ni requestId: solo lo que ya tradujo el servidor.
 */
export function AvisoErrorPago({
  info,
  onQr,
  onReintentar,
}: {
  info: InfoErrorPago;
  /** Si se pasa y el error lo sugiere, aparece "Pagar con QR". */
  onQr?: () => void;
  onReintentar?: () => void;
}) {
  const Icono = ICONOS[info.codigo] ?? CircleAlert;
  const conQr = info.accion === 'qr' && onQr;
  const conReintento = !conQr && info.accion !== null && onReintentar;
  return (
    <div role="alert" className="flex gap-3 rounded-2xl border border-[#E8DFC8] bg-[#FBF8F1] p-4 text-left">
      <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-white text-[#8A6A1F] shadow-sm" aria-hidden>
        <Icono className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-[#1F2937]">{info.titulo}</p>
        <p className="mt-0.5 text-[14px] leading-snug text-[#4B5563]">{info.mensaje}</p>
        {(conQr || conReintento) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {conQr && (
              <button type="button" onClick={onQr} className={`${boton} bg-[#14213D] text-white hover:bg-[#1f2f55]`}>
                <QrCode className="h-4 w-4" aria-hidden />
                Pagar con QR
              </button>
            )}
            {conReintento && (
              <button type="button" onClick={onReintentar} className={`${boton} border border-[#D1D5DB] bg-white text-[#1F2937] hover:bg-gray-50`}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                Intentar de nuevo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
