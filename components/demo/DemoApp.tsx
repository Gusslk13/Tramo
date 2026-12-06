'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { ArcoMark, DemoTag, Logo, cn } from '@/components/ui';
import { PANTALLAS } from './Escenas';
import { cliente, especialista, ESCENAS } from './historia';
import { useCobroReal } from './useCobroReal';

const TOTAL = ESCENAS.length;
const ANCHO = 390;
const ALTO = 740;

/** En presentación el teléfono crece hasta llenar la pantalla que se proyecta. */
function useEscala(activo: boolean) {
  const [escala, setEscala] = useState(1);
  useEffect(() => {
    if (!activo) return;
    const medir = () => {
      const ancho = window.innerWidth >= 1024;
      const porAlto = (window.innerHeight - (ancho ? 24 : 104)) / ALTO;
      const porAncho = (window.innerWidth - (ancho ? 520 : 16)) / ANCHO;
      setEscala(Math.max(0.5, Math.min(2.4, porAlto, porAncho)));
    };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [activo]);
  return escala;
}

const botonNav =
  'flex min-h-[56px] items-center justify-center gap-1 rounded-xl px-3 text-title-md transition-transform duration-150 active:scale-[.97] disabled:opacity-35';

export function DemoApp() {
  const [{ escena, momento, vuelta }, setEstado] = useState({ escena: 0, momento: 0, vuelta: 0 });
  const [presentando, setPresentando] = useState(false);
  const escala = useEscala(presentando);
  const cobro = useCobroReal();

  const saltar = useCallback((n: number) => {
    const destino = Math.max(0, Math.min(TOTAL - 1, n));
    setEstado((e) => ({ escena: destino, momento: 0, vuelta: e.vuelta + 1 }));
    window.history.replaceState(null, '', `#escena-${destino + 1}`);
  }, []);
  const ir = useCallback((m: number) => setEstado((e) => ({ ...e, momento: m })), []);
  const siguienteEscena = useCallback(() => saltar(escena + 1), [saltar, escena]);

  // /demo#escena-3 abre directo esa escena (útil si se recarga al presentar).
  useEffect(() => {
    const leer = () => {
      const n = Number(window.location.hash.match(/^#escena-(\d)$/)?.[1]);
      if (n >= 1 && n <= TOTAL) saltar(n - 1);
    };
    leer();
    window.addEventListener('hashchange', leer);
    return () => window.removeEventListener('hashchange', leer);
  }, [saltar]);

  const presentar = (si: boolean) => {
    setPresentando(si);
    // Pantalla completa es un extra: si el navegador no la permite, el modo funciona igual.
    if (si) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  useEffect(() => {
    const cambio = () => !document.fullscreenElement && setPresentando(false);
    document.addEventListener('fullscreenchange', cambio);
    return () => document.removeEventListener('fullscreenchange', cambio);
  }, []);

  // Flechas del teclado o de un control de presentaciones.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [role=dialog]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') saltar(escena + 1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') saltar(escena - 1);
      if (e.key === 'Escape') setPresentando(false);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [escena, saltar]);

  const actual = ESCENAS[escena];
  const Vista = PANTALLAS[escena];
  const dueno = actual.quien === 'cliente' ? `${cliente.nombre} · clienta` : `${especialista.nombre_negocio} · especialista`;
  // Con cobro real, las indicaciones que hablan de simulación cambian.
  const deVerdad = !cobro.activo
    ? undefined
    : escena === 3
      ? [
          'Cobro real encendido. Toca “Aceptar y pagar anticipo”.',
          'Escribe tu celular o genera el QR.',
          'Autoriza en la app del banco y espera la confirmación de Pey.',
        ][momento]
      : escena === 4 && momento === 0 && cobro.estado !== 'pagado'
        ? 'Todavía no hay confirmación. Esta pantalla cambia sola.'
        : undefined;
  const indicacion = deVerdad ?? actual.momentos[momento];
  const indicador = `Escena ${escena + 1} de ${TOTAL}`;

  const anterior = (
    <button type="button" className={cn(botonNav, 'border border-line-strong bg-white text-ink')} disabled={escena === 0} onClick={() => saltar(escena - 1)}>
      <ChevronLeft className="h-5 w-5 flex-none" aria-hidden />
      Anterior
    </button>
  );
  const siguiente = (
    <button type="button" className={cn(botonNav, 'bg-ink text-white')} disabled={escena === TOTAL - 1} onClick={() => saltar(escena + 1)}>
      Siguiente
      <ChevronRight className="h-5 w-5 flex-none" aria-hidden />
    </button>
  );

  const celular = (
    <div
      className={cn(
        'rounded-[36px] bg-[#0A0A0A] p-2 shadow-[0_40px_80px_-28px_rgba(11,14,26,0.45)] sm:rounded-[44px] sm:p-3',
        !presentando && 'h-[calc(100dvh-18.5rem)] max-h-[760px] min-h-[420px] w-full lg:min-h-[480px] lg:h-[calc(100dvh-12.5rem)]',
      )}
      style={presentando ? { width: ANCHO, height: ALTO, zoom: escala } : undefined}
    >
      {/* El transform mantiene la hoja de cobro dentro del teléfono */}
      <div className="relative h-full overflow-hidden rounded-[28px] bg-white [transform:translateZ(0)] sm:rounded-[34px]">
        <div key={`${escena}-${vuelta}`} className="h-full animate-aparece">
          <Vista momento={momento} ir={ir} siguienteEscena={siguienteEscena} cobro={cobro} />
        </div>
      </div>
    </div>
  );

  if (presentando) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-white p-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:p-3">
        <div className="hidden justify-self-end lg:grid lg:w-56 lg:gap-4">
          <p className="num font-display text-title-lg text-cobalt">{indicador}</p>
          <h1 className="font-display text-headline-md text-ink">{actual.titulo}</h1>
          <p className="text-body-lg text-ink-soft">{dueno}</p>
          {anterior}
        </div>
        {celular}
        <div className="hidden justify-self-start lg:grid lg:w-56 lg:gap-4">
          <DemoTag className="justify-self-start" />
          {siguiente}
          <button type="button" onClick={() => presentar(false)} className="inline-flex min-h-[44px] items-center gap-2 text-label-lg text-ink-soft">
            <Minimize2 className="h-4 w-4" aria-hidden />
            Salir de presentación
          </button>
        </div>
        <div className="grid w-full max-w-md grid-cols-[1fr_auto_1fr] items-center gap-2 lg:hidden">
          {anterior}
          <button
            type="button"
            onClick={() => presentar(false)}
            aria-label="Salir de presentación"
            className="num grid min-h-[56px] justify-items-center px-1 text-label-sm text-ink"
          >
            <Minimize2 className="h-4 w-4" aria-hidden />
            {escena + 1} de {TOTAL}
          </button>
          {siguiente}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-white pb-24">
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-16 max-w-pagina items-center justify-between gap-2 px-3 sm:px-8">
          <Link href="/" aria-label="Tramo, inicio" className="inline-flex min-h-[44px] min-w-[44px] items-center">
            <span className="hidden min-[480px]:inline-flex">
              <Logo />
            </span>
            <ArcoMark className="h-8 w-8 min-[480px]:hidden" />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                cobro.apagar();
                saltar(0);
              }}
              aria-label="Reiniciar demo"
              className="grid h-11 w-11 place-items-center rounded-lg border border-line-strong text-ink hover:border-ink"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => presentar(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cobalt px-3 text-label-md text-white hover:bg-cobalt-700"
            >
              <Maximize2 className="h-4 w-4 flex-none" aria-hidden />
              <span className="max-[339px]:sr-only">Modo presentación</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-pagina grid-cols-1 items-start gap-3 px-3 py-3 sm:px-8 lg:grid-cols-[minmax(0,1fr)_400px_minmax(0,1fr)] lg:gap-10">
        {/* Guía: lista de escenas, cada una se puede abrir directamente */}
        <nav aria-label="Escenas del demo" className="mx-auto w-full max-w-md lg:col-start-1">
          <h1 className="sr-only">Demo de Tramo</h1>
          <ol className="grid grid-cols-5 gap-1.5 lg:grid-cols-1">
            {ESCENAS.map((e, i) => (
              <li key={e.titulo}>
                <button
                  type="button"
                  aria-current={i === escena ? 'step' : undefined}
                  aria-label={`Escena ${i + 1}: ${e.titulo}`}
                  onClick={() => saltar(i)}
                  className={cn(
                    'flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl border text-left lg:min-h-[56px] lg:justify-start lg:px-3',
                    i === escena ? 'border-cobalt bg-cobalt-50' : 'border-line hover:border-cobalt-300',
                  )}
                >
                  <span
                    className={cn(
                      'num grid h-7 w-7 flex-none place-items-center rounded-lg text-label-md',
                      i === escena ? 'bg-cobalt text-white' : 'bg-cantera text-ink-soft',
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="hidden min-w-0 text-label-lg text-ink lg:block">{e.titulo}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-4 hidden rounded-2xl border border-line p-4 lg:block">
            <p className="text-label-md text-acento">Qué hacer</p>
            <p className="mt-1 text-body-lg text-ink" aria-live="polite">
              {indicacion}
            </p>
          </div>
        </nav>

        <div className="mx-auto w-full min-w-0 max-w-[400px] lg:col-start-2">
          {/* En pantallas chicas la indicación va junto al teléfono */}
          <p className="mb-2 min-h-[40px] text-center text-body-sm text-ink lg:hidden">{indicacion}</p>
          <p className="mb-2 truncate text-center text-label-md text-ink-soft">
            Celular de <strong className="text-ink">{dueno}</strong>
          </p>
          {celular}
        </div>

        <aside className="mx-auto w-full max-w-md lg:col-start-3">
          <DemoTag />
          <p className="mt-2 text-body-md text-ink-soft">
            {cliente.nombre} contrata a {especialista.nombre_negocio} para un portón de $12,000. Personas, negocio y montos son
            inventados{cobro.activo ? '. El cobro de $1.00 de la escena 4 es real, con CoDi y Pey.' : ': nada se guarda.'}
          </p>
          <p className="mt-3 hidden text-body-sm text-ink-soft lg:block">
            El anillo turquesa marca el siguiente toque. También puedes usar las flechas del teclado para cambiar de escena.
          </p>
        </aside>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto grid max-w-xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-2">
          {anterior}
          <p className="num px-1 text-center text-label-md text-ink" aria-live="polite">
            <span className="max-[379px]:sr-only">Escena </span>
            {escena + 1} de {TOTAL}
          </p>
          {siguiente}
        </div>
      </div>
    </div>
  );
}
