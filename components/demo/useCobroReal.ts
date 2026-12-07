'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MetodoCodi } from '@/lib/types';
import { avisoDe, ErrorConAviso, infoDesdeRespuesta, infoErrorPago, type InfoErrorPago } from '@/lib/erroresPago';

export const MONTO_REAL = 1;
/** Pasado este tiempo sin respuesta se ofrece seguir en simulación. */
const ESPERA_MS = 30_000;

export interface CobroReal {
  /** Interruptor "Cobro real con Pey", ya validado con PIN. */
  activo: boolean;
  estado: 'listo' | 'creando' | 'esperando' | 'pagado' | 'fallo';
  error: string;
  /** Aviso ya traducido para la tarjeta de error. */
  aviso: InfoErrorPago | null;
  /** Ya pasaron 30 segundos sin confirmación. */
  lento: boolean;
  metodo: MetodoCodi;
  referencia: string;
  transactionId: string;
  qrId: string;
  numRef: string;
  qrImage: string;
  celular: string;
  expiraEn: number;
  pagadoEn: string;
  /** Momento en que se aceptó la oferta: justo antes de pedir el cobro. */
  aceptadoEn: string;
  via: string;
}

const APAGADO: CobroReal = {
  activo: false,
  estado: 'listo',
  error: '',
  aviso: null,
  lento: false,
  metodo: 'push',
  referencia: '',
  transactionId: '',
  qrId: '',
  numRef: '',
  qrImage: '',
  celular: '',
  expiraEn: 0,
  pagadoEn: '',
  aceptadoEn: '',
  via: '',
};

async function llamar(url: string, pin: string, cuerpo?: object) {
  const r = await fetch(url, {
    method: cuerpo ? 'POST' : 'GET',
    headers: { 'x-demo-pin': pin, ...(cuerpo && { 'Content-Type': 'application/json' }) },
    body: cuerpo && JSON.stringify(cuerpo),
    cache: 'no-store',
    signal: AbortSignal.timeout(ESPERA_MS),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorConAviso(infoDesdeRespuesta(json, r.status));
  return json;
}

const mensaje = (e: unknown) => avisoDe(e).mensaje;

/**
 * El cobro de $1.00 vive aquí, fuera de las escenas: se puede cambiar de escena
 * y la consulta sigue hasta que Pey confirma.
 */
export function useCobroReal() {
  const [cobro, setCobro] = useState<CobroReal>(APAGADO);
  // El PIN solo vive en memoria; recargar la página lo borra.
  const [pin, setPin] = useState('');

  const activar = useCallback(async (nuevo: string) => {
    await llamar('/api/demo/cobro', nuevo, { accion: 'verificar' });
    setPin(nuevo);
    setCobro({ ...APAGADO, activo: true });
  }, []);

  const apagar = useCallback(() => setCobro(APAGADO), []);
  const reintentar = useCallback(() => setCobro({ ...APAGADO, activo: true }), []);

  const cobrar = useCallback(
    async (metodo: MetodoCodi, celular: string) => {
      setCobro({ ...APAGADO, activo: true, estado: 'creando', metodo, celular, aceptadoEn: new Date().toISOString() });
      try {
        const r = await llamar('/api/demo/cobro', pin, { accion: metodo === 'push' ? 'PN' : 'QR', telefono: celular });
        // Si mientras tanto se pasó a simulación, la respuesta ya no aplica.
        setCobro((c) =>
          c.estado !== 'creando'
            ? c
            : {
                ...c,
                estado: 'esperando',
                referencia: r.referencia,
                transactionId: r.transactionId || '',
                qrId: r.qrId || '',
                numRef: r.numRef,
                qrImage: r.qrImage || '',
                expiraEn: Date.now() + r.expira * 1000,
              },
        );
      } catch (e) {
        const aviso = avisoDe(e);
        setCobro((c) => (c.estado !== 'creando' ? c : { ...c, estado: 'fallo', error: aviso.mensaje, aviso }));
      }
    },
    [pin],
  );

  // Consulta cada 3 s. Solo el servidor (webhook verificado o PAID de Pey) marca "pagado".
  const { estado, transactionId, qrId, expiraEn } = cobro;
  useEffect(() => {
    if (estado !== 'esperando') return;
    let vivo = true;
    let espera: ReturnType<typeof setTimeout>;
    const url = transactionId ? `/api/demo/cobro?transactionId=${transactionId}` : `/api/demo/cobro?qrId=${qrId}`;
    const consultar = async () => {
      try {
        const r = await llamar(url, pin);
        if (!vivo) return;
        if (r.status === 'PAID') {
          setCobro((c) => ({
            ...c,
            estado: 'pagado',
            error: '',
            transactionId: r.transactionId || c.transactionId,
            pagadoEn: r.pagadoEn || new Date().toISOString(),
            via: r.via,
          }));
          return;
        }
        setCobro((c) => ({ ...c, error: '' }));
      } catch (e) {
        if (!vivo) return;
        setCobro((c) => ({ ...c, error: mensaje(e) }));
      }
      if (Date.now() > expiraEn) {
        const aviso = infoErrorPago('expirado');
        setCobro((c) => ({ ...c, estado: 'fallo', error: aviso.mensaje, aviso }));
        return;
      }
      espera = setTimeout(consultar, 3000);
    };
    espera = setTimeout(consultar, 3000);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [estado, transactionId, qrId, expiraEn, pin]);

  // Los 30 segundos se cuentan desde que se pide el cobro, no desde cada cambio de estado.
  const enEspera = estado === 'creando' || estado === 'esperando';
  useEffect(() => {
    if (!enEspera) return;
    const t = setTimeout(() => setCobro((c) => ({ ...c, lento: true })), ESPERA_MS);
    return () => clearTimeout(t);
  }, [enEspera]);

  return { ...cobro, activar, apagar, reintentar, cobrar };
}

export type ControlCobro = ReturnType<typeof useCobroReal>;
