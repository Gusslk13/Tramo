'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MetodoCodi } from '@/lib/types';

export const MONTO_REAL = 1;
/** Pasado este tiempo sin respuesta se ofrece seguir en simulación. */
const ESPERA_MS = 30_000;

export interface CobroReal {
  /** Interruptor "Cobro real con Pey", ya validado con PIN. */
  activo: boolean;
  estado: 'listo' | 'creando' | 'esperando' | 'pagado' | 'fallo';
  error: string;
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
  via: string;
}

const APAGADO: CobroReal = {
  activo: false,
  estado: 'listo',
  error: '',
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
  if (!r.ok) throw new Error(json.error || `El servidor respondió ${r.status}.`);
  return json;
}

const mensaje = (e: unknown) =>
  e instanceof DOMException
    ? 'No hubo respuesta en 30 segundos.'
    : e instanceof TypeError
      ? 'No hay conexión con el servidor.'
      : e instanceof Error
        ? e.message
        : 'Error de conexión.';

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
      setCobro({ ...APAGADO, activo: true, estado: 'creando', metodo, celular });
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
        setCobro((c) => (c.estado !== 'creando' ? c : { ...c, estado: 'fallo', error: mensaje(e) }));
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
        setCobro((c) => ({ ...c, estado: 'fallo', error: 'El cobro venció sin confirmación.' }));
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
