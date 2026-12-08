'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { estaInstalada } from './estadoPwa';

/** Solo se recarga si la persona pidió actualizar (el primer service worker también toma control). */
let pidioActualizar = false;

/**
 * Registra el service worker (solo en producción) y, cuando hay un despliegue nuevo
 * esperando, muestra un aviso discreto con "Actualizar". También marca <html> cuando
 * la app corre instalada, para ocultar lo que sobra.
 */
export function ActualizacionPwa() {
  const [espera, setEspera] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const marcar = () => document.documentElement.classList.toggle('pwa-instalada', estaInstalada());
    marcar();
    const modo = window.matchMedia('(display-mode: standalone)');
    modo.addEventListener?.('change', marcar);

    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    let recargando = false;
    const alCambiar = () => {
      if (recargando || !pidioActualizar) return;
      recargando = true;
      window.location.reload();
    };
    let revisar: ReturnType<typeof setInterval> | undefined;

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        // Solo hay "versión nueva" si ya había un service worker controlando la página.
        const vigilar = (sw: ServiceWorker | null) => {
          if (!sw) return;
          const listo = () => sw.state === 'installed' && navigator.serviceWorker.controller && setEspera(sw);
          listo();
          sw.addEventListener('statechange', listo);
        };
        vigilar(reg.waiting);
        reg.addEventListener('updatefound', () => vigilar(reg.installing));
        navigator.serviceWorker.addEventListener('controllerchange', alCambiar);
        // Una app instalada puede quedar abierta días: revisa cada hora.
        revisar = setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      })
      .catch(() => {});

    return () => {
      modo.removeEventListener?.('change', marcar);
      navigator.serviceWorker.removeEventListener('controllerchange', alCambiar);
      clearInterval(revisar);
    };
  }, []);

  if (!espera) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[70] mx-auto flex max-w-[400px] items-center gap-3 rounded-2xl border border-line bg-white p-3 pl-4 shadow-xl"
    >
      <RefreshCw className="h-5 w-5 flex-none text-cobalt" aria-hidden />
      <p className="min-w-0 flex-1 text-body-sm text-ink">Hay una nueva versión de Tramo</p>
      <button
        type="button"
        onClick={() => {
          pidioActualizar = true;
          espera.postMessage({ type: 'SKIP_WAITING' });
        }}
        className="min-h-[40px] flex-none rounded-xl bg-cobalt px-4 text-label-md text-white hover:bg-cobalt-700"
      >
        Actualizar
      </button>
    </div>
  );
}
