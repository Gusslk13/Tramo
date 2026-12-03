'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import Link from 'next/link';
import { Banknote, Briefcase, ClipboardList, Home, RotateCcw, User } from 'lucide-react';
import { ArcoMark, Logo } from '@/components/ui';
import { Cobro, VistaCliente } from './Cliente';
import { VistaEspecialista } from './Especialista';
import { estadoActivo, estadoVacio, irAlPaso, PASOS, pasoDe, reducir, type Accion, type Rol, type VistaC, type VistaE } from './estado';
import { Guia } from './Guia';

const roles: [Rol, string][] = [
  ['especialista', 'Especialista'],
  ['cliente', 'Cliente'],
];

const menuE: [VistaE, string, typeof Home][] = [
  ['inicio', 'Inicio', Home],
  ['servicios', 'Servicios', Briefcase],
  ['pedidos', 'Pedidos', ClipboardList],
  ['perfil', 'Perfil', User],
];
const menuC: [VistaC, string, typeof Home][] = [
  ['perfil', 'Taller', User],
  ['pedidos', 'Mis pedidos', ClipboardList],
];

export function DemoApp({ modo }: { modo: 'nuevo' | 'activo' }) {
  const inicial = modo === 'nuevo' ? estadoVacio : estadoActivo;
  const [s, d] = useReducer(reducir, inicial);
  const [vuelta, setVuelta] = useState(0);
  const pantalla = useRef<HTMLDivElement>(null);
  const paso = modo === 'nuevo' ? PASOS[pasoDe(s)] : undefined;

  const vista = s.rol === 'especialista' ? s.vistaE : s.vistaC;
  const menu = s.rol === 'especialista' ? (s.perfil ? menuE : []) : s.abrioEnlace ? menuC : [];

  useEffect(() => {
    pantalla.current?.scrollTo({ top: 0 });
  }, [vista, s.pedidoId, s.rol]);

  const ir = (v: string): Accion =>
    s.rol === 'especialista' ? { tipo: 'irE', vista: v as VistaE } : { tipo: 'irC', vista: v as VistaC };

  return (
    <div className="min-h-dvh bg-white">
      {/* Señala en la app el botón que corresponde al paso de la guía */}
      {paso && (
        <style>{`[data-guia=${paso.id}],[data-guia=confirmar]{box-shadow:0 0 0 3px #fff,0 0 0 6px #4FD1C5}`}</style>
      )}

      <header className="border-b border-line">
        <div className="mx-auto flex min-h-16 max-w-pagina flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-8">
          <Link href="/" aria-label="Tramo, inicio" className="inline-flex min-h-[44px] min-w-[44px] items-center">
            <span className="hidden sm:inline-flex">
              <Logo />
            </span>
            <ArcoMark className="h-8 w-8 sm:hidden" />
          </Link>
          <nav aria-label="Demos" className="flex flex-wrap items-center gap-1">
            {(
              [
                ['nuevo', 'Paso a paso'],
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
            <button
              type="button"
              aria-label="Reiniciar demo"
              onClick={() => {
                d({ tipo: 'reiniciar', estado: inicial });
                setVuelta((v) => v + 1);
              }}
              className="grid h-11 w-11 place-items-center rounded-lg border border-line-strong text-ink hover:border-ink"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto grid max-w-pagina grid-cols-1 items-start gap-5 px-3 py-4 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-8 xl:grid-cols-[300px_380px_minmax(0,1fr)] xl:justify-between">
        <div className="mx-auto w-full min-w-0 max-w-md md:sticky md:top-4">
          <p className="mb-3 text-label-md font-normal text-ink-soft">
            {modo === 'nuevo' ? 'Taller nuevo, desde el registro.' : 'Un taller que ya tiene clientes.'} Datos de demostración:
            nada se guarda y no se mueve dinero.
          </p>
          {modo === 'nuevo' && <Guia key={vuelta} s={s} d={d} />}
          {modo === 'activo' && (
            <p className="rounded-2xl border border-line p-4 text-body-md text-ink-soft">
              Cambia entre <strong className="text-ink">Especialista</strong> y <strong className="text-ink">Cliente</strong> para
              ver los dos lados. Laura Méndez es la clienta de ejemplo y tiene un avance por revisar.
            </p>
          )}
        </div>

        {/* La app: a lo ancho en el celular, dentro del teléfono en pantallas grandes */}
        <div id="app-demo" className="mx-auto w-full min-w-0 max-w-[400px] scroll-mt-2">
          {/* En el celular la guía queda arriba: aquí se recuerda qué sigue */}
          {paso && (
            <button
              type="button"
              onClick={() => d(irAlPaso(s, paso.id))}
              className="sticky top-0 z-30 mb-2 flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl bg-ink px-3 py-2 text-left text-white md:hidden"
            >
              <span className="min-w-0">
                <span className="block text-[11px] text-white/70">
                  Sigue ({paso.rol === 'cliente' ? 'cliente' : 'especialista'})
                </span>
                <span className="block text-[13px] font-bold leading-tight">{paso.titulo}</span>
              </span>
              <span className="flex-none rounded-lg bg-white px-3 py-1.5 text-[13px] font-bold text-ink">Ir</span>
            </button>
          )}
          <div role="group" aria-label="Ver como" className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-cantera p-1">
            {roles.map(([rol, texto]) => (
              <button
                key={rol}
                type="button"
                aria-pressed={s.rol === rol}
                onClick={() => d({ tipo: 'rol', rol })}
                className={`min-h-[44px] rounded-lg text-label-lg transition-colors ${
                  s.rol === rol ? 'bg-white text-ink shadow-suave' : 'text-ink-soft'
                }`}
              >
                {texto}
                {paso?.rol === rol && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-acento" aria-label="(sigue aquí)" />}
              </button>
            ))}
          </div>

          <div className="lg:rounded-[44px] lg:bg-[#0A0A0A] lg:p-3 lg:shadow-[0_40px_80px_-28px_rgba(11,14,26,0.45)]">
            <div className="relative flex min-h-[520px] flex-col rounded-2xl border border-line bg-white lg:h-[min(740px,calc(100dvh-11.5rem))] lg:overflow-hidden lg:rounded-[34px] lg:border-0">
              <div className="hidden justify-center pt-2.5 lg:flex" aria-hidden>
                <span className="h-[22px] w-[84px] rounded-full bg-[#0A0A0A]" />
              </div>
              <div ref={pantalla} className="flex-1 px-3 pb-6 pt-4 sm:px-4 lg:overflow-y-auto lg:overscroll-contain">
                <div key={`${vuelta}-${s.rol}-${vista}-${s.pedidoId}`} className="animate-aparece">
                  {s.rol === 'especialista' ? <VistaEspecialista s={s} d={d} /> : <VistaCliente s={s} d={d} />}
                </div>
              </div>
              {menu.length > 0 && (
                <nav aria-label="Menú de la app" className="sticky bottom-0 flex border-t border-line bg-white lg:static">
                  {menu.map(([v, texto, Icono]) => (
                    <button
                      key={v}
                      type="button"
                      aria-current={vista === v ? 'page' : undefined}
                      onClick={() => d(ir(v))}
                      className={`flex min-h-[56px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
                        vista === v ? 'text-cobalt' : 'text-ink-faint'
                      }`}
                    >
                      <Icono className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                      {texto}
                    </button>
                  ))}
                </nav>
              )}
              {s.cobrando && <Cobro s={s} d={d} />}
            </div>
          </div>
        </div>

        <section aria-label="Actividad" className="mx-auto w-full min-w-0 max-w-md md:col-span-2 xl:col-span-1">
          <h2 className="font-display text-[20px] font-bold text-ink">Lo que va pasando</h2>
          {s.eventos.length === 0 ? (
            <p className="mt-2 text-body-md text-ink-faint">Aquí se anota cada cosa que hagan el especialista y el cliente.</p>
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
                    <span className={`block break-words text-body-md ${e.dinero ? 'font-bold text-ink' : 'text-ink-soft'}`}>{e.texto}</span>
                    <span className="block text-label-sm font-normal text-ink-faint">{e.cuando}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
