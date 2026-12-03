'use client';

import { useEffect, useRef, useState } from 'react';
import { mxn } from '@/lib/format';
import { Escena } from './Ilustraciones';
import { MOMENTOS, PantallaMomento } from './Pantallas';
import { Telefono } from './Telefono';

/** Cuenta de un monto al siguiente; sin animación si el sistema pide menos movimiento. */
function useConteo(meta: number) {
  const [valor, setValor] = useState(meta);
  const actual = useRef(meta);
  useEffect(() => {
    const desde = actual.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      actual.current = meta;
      setValor(meta);
      return;
    }
    let id = 0;
    const inicio = performance.now();
    const paso = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - inicio) / 600));
      const v = Math.round(desde + (meta - desde) * (1 - Math.pow(1 - p, 3)));
      actual.current = v;
      setValor(v);
      if (p < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [meta]);
  return valor;
}

/**
 * El momento central de la página: un portón se cobra por tramos mientras bajas.
 * El teléfono se queda fijo y la barra de cobro se va llenando.
 */
export function Recorrido() {
  const [activo, setActivo] = useState(0);
  const pasos = useRef<(HTMLLIElement | null)[]>([]);
  const cobrado = useConteo(MOMENTOS[activo].cobrado);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setActivo(Number((e.target as HTMLElement).dataset.paso));
        }
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    pasos.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="mx-auto max-w-pagina px-5 sm:px-8">
      <p className="pt-16 text-label-lg text-cobalt">Para especialistas</p>
      <h2 className="mt-2 max-w-[22ch] font-display text-[32px] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-[52px]">
        Así cobras un portón de $12,000 en <span className="text-acento">tres pagos</span>
      </h2>
      <p className="mt-4 max-w-[52ch] text-[19px] text-ink-soft">
        Baja despacio: a la derecha ves lo que aparece en el celular en cada momento.
      </p>

      <div className="lg:grid lg:grid-cols-[1fr_440px] lg:gap-14">
        <ol className="lg:pb-[8vh]">
          {MOMENTOS.map((m, i) => (
            <li
              key={m.titulo}
              ref={(el) => {
                pasos.current[i] = el;
              }}
              data-paso={i}
              className="border-b border-line py-10 last:border-0 lg:flex lg:min-h-[82vh] lg:flex-col lg:justify-center lg:border-0"
            >
              <div
                className={`transition-opacity duration-300 ${activo === i ? 'lg:opacity-100' : 'lg:opacity-40'}`}
              >
                <Escena paso={i} />
                <div className="mt-6 flex items-start gap-4">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-cobalt font-display text-[20px] font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-[26px] font-bold leading-tight text-ink sm:text-[32px]">{m.titulo}</h3>
                    <p className="mt-2 max-w-[50ch] text-[18px] leading-relaxed text-ink-soft">{m.texto}</p>
                  </div>
                </div>
              </div>
              <Telefono className="mt-8 lg:hidden">
                <PantallaMomento paso={i} />
              </Telefono>
            </li>
          ))}
        </ol>

        <div className="hidden lg:block">
          <div className="sticky top-16 flex h-[calc(100dvh-4rem)] flex-col justify-center gap-4 py-4">
            <div className="rounded-[28px] bg-cobalt-50 px-6 py-5">
            <div aria-hidden>
              <div className="flex items-baseline justify-between">
                <span className="text-label-lg text-ink-soft">Cobrado</span>
                <span className="num font-display text-[34px] font-extrabold text-acento">{mxn(cobrado)}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-cantera">
                <div
                  className="h-full origin-left bg-acento transition-transform duration-700 [transition-timing-function:var(--ease-fuerte)]"
                  style={{ transform: `scaleX(${MOMENTOS[activo].cobrado / 12000})` }}
                />
              </div>
            </div>
            <Telefono className="mt-4 [zoom:0.88]">
              <div key={activo} className="animate-aparece">
                <PantallaMomento paso={activo} />
              </div>
            </Telefono>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
