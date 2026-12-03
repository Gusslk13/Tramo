'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import Link from 'next/link';
import { Banknote, RotateCcw } from 'lucide-react';
import { ArcoMark, Logo } from '@/components/ui';
import {
  cobradoDe,
  estadoActivo,
  estadoVacio,
  misionDe,
  reducir,
  TOTAL_MISIONES,
  type Rol,
} from './estado';
import { Bienvenida, Final, Logro, PanelMision } from './Tutorial';
import { Cobro, Vistas } from './Vistas';

const roles: [Rol, string][] = [
  ['especialista', 'Mi taller'],
  ['cliente', 'Cliente'],
];

export function DemoApp({ modo }: { modo: 'nuevo' | 'activo' }) {
  const inicial = modo === 'nuevo' ? estadoVacio : estadoActivo;
  const [s, d] = useReducer(reducir, inicial);
  const [tutorial, setTutorial] = useState<'bienvenida' | 'jugando' | 'apagado'>(
    modo === 'nuevo' ? 'bienvenida' : 'apagado',
  );
  const [logro, setLogro] = useState<number | null>(null);
  const [terminado, setTerminado] = useState(false);
  const pantalla = useRef<HTMLDivElement>(null);

  const mision = misionDe(s);
  const primero = s.trabajos[0];
  const completo = !!primero && primero.etapas.every((e) => e.estado === 'pagada');

  // Celebra cada misión cumplida y el final del nivel.
  const numero = mision?.numero ?? (completo ? TOTAL_MISIONES + 1 : 1);
  const previo = useRef(numero);
  useEffect(() => {
    if (tutorial !== 'jugando') {
      previo.current = numero;
      return;
    }
    if (numero > previo.current) {
      if (numero > TOTAL_MISIONES) setTerminado(true);
      else setLogro(numero - 1);
    }
    previo.current = numero;
  }, [numero, tutorial]);

  useEffect(() => {
    if (!logro) return;
    const t = setTimeout(() => setLogro(null), 1800);
    return () => clearTimeout(t);
  }, [logro]);

  // En el taller con actividad, un cliente "responde" a los pocos segundos.
  const respondio = useRef(false);
  const reja = s.trabajos.find((t) => t.id === 'reja');
  useEffect(() => {
    if (modo !== 'activo' || respondio.current || reja?.estado !== 'enviada') return;
    const t = setTimeout(() => {
      respondio.current = true;
      d({ tipo: 'aceptar', id: 'reja' });
    }, 9000);
    return () => clearTimeout(t);
  }, [modo, reja?.estado]);

  useEffect(() => {
    pantalla.current?.scrollTo({ top: 0 });
  }, [s.vista, s.abierto, s.rol]);

  const reiniciar = () => {
    respondio.current = false;
    previo.current = 1;
    d({ tipo: 'reiniciar', estado: inicial });
    setTerminado(false);
    setLogro(null);
    setTutorial(modo === 'nuevo' ? 'bienvenida' : 'apagado');
  };

  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-pagina items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" aria-label="Tramo, inicio" className="inline-flex min-h-[44px] min-w-[44px] items-center">
            <span className="hidden sm:inline-flex">
              <Logo />
            </span>
            <ArcoMark className="h-8 w-8 sm:hidden" />
          </Link>
          <nav aria-label="Demos" className="flex items-center gap-1">
            {(
              [
                ['nuevo', 'Desde cero'],
                ['activo', 'Con actividad'],
              ] as const
            ).map(([m, texto]) => (
              <Link
                key={m}
                href={`/demo/${m}`}
                aria-current={m === modo ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-3 text-label-md ${
                  m === modo ? 'bg-ink text-white' : 'text-ink-soft hover:bg-cantera'
                }`}
              >
                {texto}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main
        className={`mx-auto grid max-w-pagina items-start gap-8 px-3 pt-4 sm:px-8 lg:grid-cols-[1fr_360px_1fr] lg:pb-10 lg:pt-8 ${
          tutorial === 'jugando' ? 'pb-72' : 'pb-10'
        }`}
      >
        <div className="order-2 lg:order-1">
          <h1 className="font-display text-[28px] font-extrabold leading-tight text-ink lg:text-[36px]">
            {modo === 'nuevo' ? 'Taller nuevo' : 'Taller en marcha'}
          </h1>
          <p className="mt-2 max-w-[36ch] text-body-md text-ink-soft">
            Demo con datos de ejemplo. Nada se guarda y no se mueve dinero.
          </p>
          <button
            type="button"
            onClick={reiniciar}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line-strong px-4 text-label-md text-ink hover:border-ink"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> Reiniciar
          </button>
          {modo === 'nuevo' && tutorial === 'apagado' && (
            <button
              type="button"
              onClick={() => setTutorial('jugando')}
              className="ml-2 mt-4 min-h-[44px] rounded-lg px-3 text-label-md text-cobalt underline"
            >
              Activar tutorial
            </button>
          )}
        </div>

        {/* La app: pantalla completa en el celular, dentro del teléfono en escritorio */}
        <div className="order-1 mx-auto w-full max-w-[360px] lg:order-2">
          <div role="group" aria-label="Ver como" className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-cantera p-1">
            {roles.map(([rol, texto]) => (
              <button
                key={rol}
                type="button"
                data-tuto={`rol-${rol}`}
                aria-pressed={s.rol === rol}
                onClick={() => d({ tipo: 'rol', rol })}
                className={`min-h-[44px] rounded-lg text-label-lg transition-colors ${
                  s.rol === rol ? 'bg-white text-ink shadow-suave' : 'text-ink-soft'
                }`}
              >
                {texto}
              </button>
            ))}
          </div>
          <div
            className="rounded-[46px] sm:p-[2px] sm:shadow-[0_40px_80px_-28px_rgba(11,14,26,0.45)]"
            style={{ background: 'linear-gradient(145deg, #6B6B6B 0%, #3A3A3A 50%, #6B6B6B 100%)' }}
          >
            <div className="rounded-[28px] border border-line bg-white sm:rounded-[44px] sm:border-0 sm:bg-[#0A0A0A] sm:p-3">
              <div className="relative flex h-[620px] flex-col overflow-hidden rounded-[28px] bg-white sm:h-[660px] sm:rounded-[34px]">
                <div className="hidden justify-center pt-2.5 sm:flex" aria-hidden>
                  <span className="h-[22px] w-[84px] rounded-full bg-[#0A0A0A]" />
                </div>
                <div ref={pantalla} className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-4">
                  <Vistas s={s} d={d} />
                </div>
                {s.cobrando && <Cobro s={s} d={d} />}
              </div>
            </div>
          </div>
        </div>

        <section aria-label="Actividad" className="order-3">
          {tutorial === 'jugando' && mision && <PanelMision mision={mision} onSaltar={() => setTutorial('apagado')} />}
          <h2 className="mt-6 font-display text-[20px] font-bold text-ink first:mt-0">Actividad</h2>
          {s.eventos.length === 0 ? (
            <p className="mt-2 text-body-md text-ink-faint">Aquí aparecerá lo que pase en tu taller.</p>
          ) : (
            <ul className="mt-2 border-t border-line" aria-live="polite">
              {s.eventos.slice(0, 8).map((e) => (
                <li key={e.id} className="flex animate-entra gap-3 border-b border-line py-3">
                  {e.dinero ? (
                    <Banknote className="h-5 w-5 flex-none text-acento" aria-label="Pago" />
                  ) : (
                    <span className="mx-1.5 mt-2 h-2 w-2 flex-none rounded-full bg-line-strong" aria-hidden />
                  )}
                  <span className="min-w-0">
                    <span className={`block text-body-md ${e.dinero ? 'font-bold text-ink' : 'text-ink-soft'}`}>{e.texto}</span>
                    <span className="block text-label-sm font-normal text-ink-faint">{e.cuando}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {tutorial === 'bienvenida' && (
        <Bienvenida onEmpezar={() => setTutorial('jugando')} onSaltar={() => setTutorial('apagado')} />
      )}
      {logro !== null && <Logro numero={logro} />}
      {terminado && primero && (
        <Final
          cobrado={cobradoDe(primero)}
          onRepetir={reiniciar}
          onSeguir={() => {
            setTerminado(false);
            setTutorial('apagado');
          }}
        />
      )}
    </div>
  );
}
