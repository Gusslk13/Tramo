'use client';

import { useState } from 'react';
import { Hammer, PaintRoller, Wrench, Zap } from 'lucide-react';
import { mxn } from '@/lib/format';

/** Terminal con comisión de 3.5% más IVA (la publicada por Mercado Pago Point). */
const COMISION_TERMINAL = 0.035 * 1.16;

const oficios = [
  { id: 'herreria', nombre: 'Herrería', Icono: Hammer, trabajo: 'Portón', monto: 12000, pasos: ['Anticipo', 'Fabricación', 'Instalación'], partes: [1 / 3, 5 / 12, 1 / 4] },
  { id: 'carpinteria', nombre: 'Carpintería', Icono: PaintRoller, trabajo: 'Clóset a la medida', monto: 18000, pasos: ['Anticipo', 'Armado', 'Entrega'], partes: [0.5, 0.3, 0.2] },
  { id: 'electricidad', nombre: 'Electricidad', Icono: Zap, trabajo: 'Cableado de una casa', monto: 9000, pasos: ['Material', 'Cableado', 'Pruebas'], partes: [0.4, 0.4, 0.2] },
  { id: 'plomeria', nombre: 'Plomería', Icono: Wrench, trabajo: 'Baño completo', monto: 15000, pasos: ['Material', 'Tubería', 'Muebles'], partes: [0.4, 0.35, 0.25] },
];

const colores = ['bg-acento-300', 'bg-cobalt-300', 'bg-white'];

export function Calculadora() {
  const [elegido, setElegido] = useState(0);
  const [monto, setMonto] = useState(oficios[0].monto);
  const o = oficios[elegido];

  // El último pago absorbe el redondeo para que la suma cuadre.
  const pagos = o.partes.map((p) => Math.round((monto * p) / 100) * 100);
  pagos[2] = monto - pagos[0] - pagos[1];
  const comision = Math.round(monto * COMISION_TERMINAL);

  return (
    <div className="grid overflow-hidden rounded-[28px] border border-line lg:grid-cols-2">
      <div className="p-6 sm:p-10">
        <h3 className="font-display text-[22px] font-bold text-ink">1. Escoge un oficio</h3>
        <div role="group" aria-label="Oficio" className="mt-4 grid grid-cols-2 gap-3">
          {oficios.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={elegido === i}
              onClick={() => {
                setElegido(i);
                setMonto(x.monto);
              }}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 text-center text-[15px] font-bold sm:min-h-[64px] sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left sm:text-[16px] transition-[border-color,background-color,transform] duration-150 active:scale-[.97] ${
                elegido === i ? 'border-cobalt bg-cobalt-50 text-cobalt' : 'border-line text-ink hover:border-cobalt-300'
              }`}
            >
              <x.Icono className="h-6 w-6 flex-none" strokeWidth={1.75} aria-hidden />
              {x.nombre}
            </button>
          ))}
        </div>

        <h3 className="mt-8 font-display text-[22px] font-bold text-ink">2. Mueve el precio de tu trabajo</h3>
        <label htmlFor="precio" className="mt-3 flex items-baseline justify-between gap-3">
          <span className="text-body-lg text-ink-soft">{o.trabajo}</span>
          <span className="num font-display text-[40px] font-black text-ink">{mxn(monto)}</span>
        </label>
        <input
          id="precio"
          type="range"
          min={2000}
          max={60000}
          step={500}
          value={monto}
          onChange={(e) => setMonto(Number(e.target.value))}
          className="mt-2 h-11 w-full cursor-pointer accent-cobalt"
        />
      </div>

      <div className="bg-cobalt p-6 text-white sm:p-10" aria-live="polite">
        <h3 className="font-display text-[22px] font-bold">Así te pagarían con Tramo</h3>
        <div className="mt-5 flex h-4 gap-1" aria-hidden>
          {pagos.map((p, i) => (
            <span key={o.pasos[i]} className={`rounded-full transition-[flex-grow] duration-300 ${colores[i]}`} style={{ flexGrow: p }} />
          ))}
        </div>
        <ul className="mt-5">
          {pagos.map((p, i) => (
            <li key={o.pasos[i]} className="flex items-center justify-between gap-3 border-b border-white/20 py-3 text-[18px]">
              <span className="flex items-center gap-3">
                <span className={`h-3.5 w-3.5 rounded-full ${colores[i]}`} aria-hidden />
                {o.pasos[i]}
              </span>
              <span className="num font-bold">{mxn(p)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-7 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white p-4 text-ink">
            <span className="block text-label-md text-ink-soft">Comisión con CoDi</span>
            <span className="num font-display text-[34px] font-black text-acento">$0</span>
          </div>
          <div className="rounded-xl border-2 border-white/40 p-4">
            <span className="block text-label-md text-white/80">Con terminal de tarjeta</span>
            <span className="num font-display text-[34px] font-black">{mxn(comision)}</span>
          </div>
        </div>
        <p className="mt-4 text-label-sm font-normal text-white/75">
          Terminal calculada con 3.5% + IVA (Mercado Pago Point, 2026). Los porcentajes de cada pago son un ejemplo: tú
          decides cuánto cobrar en cada momento.
        </p>
      </div>
    </div>
  );
}
