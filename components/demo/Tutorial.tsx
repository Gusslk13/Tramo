'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, Trophy } from 'lucide-react';
import { mxn } from '@/lib/format';
import { TOTAL_MISIONES, type Mision } from './estado';

/** El chalán: quien te enseña el taller. Dibujado en pixeles. */
function Chalan({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden>
      <path fill="#1D3BC1" d="M3 0h6v1h1v2h1v1H1V3h1V1h1z" />
      <path fill="#C98B63" d="M2 4h8v5H9v1H3V9H2z" />
      <path fill="#0B0E1A" d="M4 5h1v2H4zM7 5h1v2H7zM4 8h4v1H4z" />
      <path fill="#08786F" d="M2 10h8v1h1v1H1v-1h1z" />
    </svg>
  );
}

/** Escribe el texto letra por letra; completo de inmediato si se pide menos movimiento. */
function useMaquina(texto: string) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(texto.length);
      return;
    }
    setN(0);
    const id = setInterval(() => {
      setN((v) => {
        if (v >= texto.length) clearInterval(id);
        return v + 2;
      });
    }, 22);
    return () => clearInterval(id);
  }, [texto]);
  return { visible: texto.slice(0, n), saltar: () => setN(texto.length) };
}

/** Marco que señala el siguiente botón. No bloquea los clics. */
function Foco({ objetivo }: { objetivo: string }) {
  const [caja, setCaja] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const centrado = useRef('');

  useEffect(() => {
    let id = 0;
    let anterior = '';
    const medir = () => {
      const el = document.querySelector<HTMLElement>(`[data-tuto="${objetivo}"]`);
      if (el) {
        if (centrado.current !== objetivo) {
          centrado.current = objetivo;
          el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        const r = el.getBoundingClientRect();
        const clave = [r.top, r.left, r.width, r.height].map(Math.round).join();
        if (clave !== anterior) {
          anterior = clave;
          setCaja({ top: r.top, left: r.left, width: r.width, height: r.height });
        }
      } else if (anterior) {
        anterior = '';
        setCaja(null);
      }
      id = requestAnimationFrame(medir);
    };
    medir();
    return () => cancelAnimationFrame(id);
  }, [objetivo]);

  if (!caja) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed z-40"
      style={{ top: caja.top - 6, left: caja.left - 6, width: caja.width + 12, height: caja.height + 12 }}
    >
      <div className="tuto-late h-full w-full rounded-xl border-[3px] border-ink shadow-[0_0_0_3px_#4FD1C5]" />
      <span className="tuto-flecha absolute -top-11 left-1/2 -ml-4 grid h-8 w-8 place-items-center border-2 border-ink bg-acento-300">
        <ArrowDown className="h-5 w-5 text-ink" strokeWidth={3} />
      </span>
    </div>
  );
}

const caja = 'border-[3px] border-ink bg-white shadow-[6px_6px_0_0_#0B0E1A]';
const botonJuego =
  'min-h-[48px] border-[3px] border-ink px-5 font-juego text-[18px] transition-transform duration-100 active:translate-x-0.5 active:translate-y-0.5';

export function Bienvenida({ onEmpezar, onSaltar }: { onEmpezar: () => void; onSaltar: () => void }) {
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => boton.current?.focus(), []);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-white/90 p-5">
      <div role="dialog" aria-modal="true" aria-labelledby="bienvenida" className={`${caja} w-full max-w-md animate-entra p-6 text-center`}>
        <Chalan className="mx-auto h-24 w-24" />
        <h2 id="bienvenida" className="mt-4 font-juego text-[34px] leading-none text-ink">
          Nivel 1: tu primer cobro
        </h2>
        <p className="mt-3 text-body-lg text-ink-soft">
          Soy tu chalán, tu ayudante. Te voy a enseñar a cobrar un portón en tres pagos. Son {TOTAL_MISIONES} pasos y yo te
          señalo qué tocar.
        </p>
        <p className="mt-2 text-body-md text-ink-faint">Es una simulación: no se mueve dinero.</p>
        <div className="mt-6 flex flex-col gap-3">
          <button ref={boton} type="button" onClick={onEmpezar} className={`${botonJuego} bg-cobalt text-white`}>
            Empezar
          </button>
          <button type="button" onClick={onSaltar} className="min-h-[44px] text-label-lg text-ink-soft underline">
            Explorar sin tutorial
          </button>
        </div>
      </div>
    </div>
  );
}

export function PanelMision({ mision, onSaltar }: { mision: Mision; onSaltar: () => void }) {
  const { visible, saltar } = useMaquina(mision.texto);
  const hechas = mision.numero - 1;
  return (
    <>
      <Foco objetivo={mision.objetivo} />
      <aside
        aria-label="Tutorial"
        className={`${caja} fixed inset-x-3 bottom-3 z-30 p-3 lg:static lg:z-auto lg:p-5`}
        onClick={saltar}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-juego text-[16px] text-cobalt">
            Misión {mision.numero} de {TOTAL_MISIONES}
          </span>
          <button
            type="button"
            onClick={onSaltar}
            className="min-h-[44px] px-1 text-label-sm text-ink-faint underline"
          >
            Saltar tutorial
          </button>
        </div>
        <div
          role="progressbar"
          aria-label="Avance del tutorial"
          aria-valuenow={hechas}
          aria-valuemin={0}
          aria-valuemax={TOTAL_MISIONES}
          className="flex gap-1"
        >
          {Array.from({ length: TOTAL_MISIONES }, (_, i) => (
            <span key={i} className={`h-3 flex-1 border-2 border-ink ${i < hechas ? 'bg-acento' : 'bg-white'}`} />
          ))}
        </div>
        <div className="mt-3 flex gap-3">
          <Chalan className="h-12 w-12 flex-none lg:h-16 lg:w-16" />
          <div className="min-w-0">
            <h2 className="font-juego text-[20px] leading-tight text-ink lg:text-[24px]">{mision.titulo}</h2>
            <p className="mt-1 min-h-[44px] text-body-md text-ink-soft" aria-hidden>
              {visible}
            </p>
            <p className="sr-only" aria-live="polite">
              {mision.titulo}. {mision.texto}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export function Logro({ numero }: { numero: number }) {
  return (
    <div role="status" className={`${caja} pointer-events-none fixed left-1/2 top-4 z-50 flex w-max -translate-x-1/2 animate-aparece items-center gap-3 px-4 py-3`}>
      <Trophy className="h-6 w-6 text-acento" aria-hidden />
      <span className="font-juego text-[18px] text-ink">Misión {numero} cumplida</span>
    </div>
  );
}

export function Final({ cobrado, onRepetir, onSeguir }: { cobrado: number; onRepetir: () => void; onSeguir: () => void }) {
  const enlace = useRef<HTMLAnchorElement>(null);
  useEffect(() => enlace.current?.focus(), []);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-white/90 p-5">
      <div role="dialog" aria-modal="true" aria-labelledby="final" className={`${caja} w-full max-w-md animate-entra p-6 text-center`}>
        <Trophy className="mx-auto h-20 w-20 animate-pop text-acento" strokeWidth={1.25} aria-hidden />
        <h2 id="final" className="mt-3 font-juego text-[34px] leading-none text-ink">
          Nivel completado
        </h2>
        <p className="num mt-4 font-display text-[48px] font-black text-acento">{mxn(cobrado)}</p>
        <p className="text-body-lg text-ink-soft">cobrados en tres pagos, en tu taller de práctica.</p>
        <div className="mt-6 flex flex-col gap-3">
          <Link ref={enlace} href="/demo/activo" className={`${botonJuego} grid place-items-center bg-cobalt text-white`}>
            Ver un taller con actividad
          </Link>
          <button type="button" onClick={onRepetir} className={`${botonJuego} bg-white text-ink`}>
            Jugar otra vez
          </button>
          <button type="button" onClick={onSeguir} className="min-h-[44px] text-label-lg text-ink-soft underline">
            Seguir en mi taller
          </button>
        </div>
      </div>
    </div>
  );
}
