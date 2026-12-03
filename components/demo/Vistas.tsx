'use client';

import { useEffect, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { ArrowLeft, Camera, Check, ChevronRight, Plus, Wrench } from 'lucide-react';
import { mxn } from '@/lib/format';
import {
  cobradoDe,
  NOMBRES_ETAPA,
  TALLER,
  totalDe,
  type Accion,
  type Estado,
  type EtapaDemo,
  type TrabajoDemo,
} from './estado';

type Props = { s: Estado; d: Dispatch<Accion> };

const principal =
  'flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-cobalt px-4 text-[15px] font-bold text-white transition-transform duration-150 active:scale-[.97] disabled:opacity-40';
const secundario =
  'flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-line-strong px-4 text-[14px] font-bold text-ink transition-transform duration-150 active:scale-[.97]';
const campo =
  'min-h-[44px] w-full rounded-lg border border-line-strong bg-white px-3 text-[16px] text-ink focus:border-cobalt';

const etiquetaEstado: Record<EtapaDemo['estado'], [string, string]> = {
  espera: ['En espera', 'text-ink-faint'],
  por_pagar: ['Por pagar', 'text-cobalt'],
  en_obra: ['En obra', 'text-ink-soft'],
  revision: ['En revisión', 'text-estado-revision'],
  pagada: ['Pagada', 'text-acento'],
};

function resumen(t: TrabajoDemo): [string, string] {
  if (t.estado === 'enviada') return ['Esperando que acepte', 'text-ink-soft'];
  const e = t.etapas.find((x) => x.estado !== 'pagada');
  if (!e) return ['Cobrado completo', 'text-acento'];
  const [texto, color] = etiquetaEstado[e.estado];
  return [`${e.nombre}: ${texto.toLowerCase()}`, color];
}

function Barra({ t }: { t: TrabajoDemo }) {
  return (
    <span className="mt-2 flex gap-1" aria-hidden>
      {t.etapas.map((e) => (
        <span
          key={e.nombre}
          className={`h-1.5 rounded-full transition-colors duration-500 ${
            e.estado === 'pagada' ? 'bg-acento' : e.estado === 'espera' ? 'bg-line' : 'bg-cobalt-300'
          }`}
          style={{ flexGrow: e.monto }}
        />
      ))}
    </span>
  );
}

function Lista({ s, d, vacio }: Props & { vacio: ReactNode }) {
  if (s.trabajos.length === 0) return <>{vacio}</>;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {s.trabajos.map((t, i) => {
        const [texto, color] = resumen(t);
        return (
          <li key={t.id}>
            <button
              type="button"
              data-tuto={i === 0 ? 'abrir-trabajo' : undefined}
              onClick={() => d({ tipo: 'vista', vista: 'trabajo', id: t.id })}
              className="flex w-full items-center gap-2 py-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[14px] font-bold text-ink">{t.titulo}</span>
                  <span className="num text-[13px] font-bold text-ink">{mxn(totalDe(t))}</span>
                </span>
                <span className="block truncate text-[12px] text-ink-faint">{t.cliente}</span>
                <span className={`block truncate text-[12px] font-semibold ${color}`}>{texto}</span>
                <Barra t={t} />
              </span>
              <ChevronRight className="h-4 w-4 flex-none text-ink-faint" aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Inicio({ s, d }: Props) {
  const soyCliente = s.rol === 'cliente';
  const cobrado = s.trabajos.reduce((a, t) => a + cobradoDe(t), 0);
  const porCobrar = s.trabajos.reduce((a, t) => a + (t.estado === 'aceptada' ? totalDe(t) - cobradoDe(t) : 0), 0);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-[22px] font-extrabold leading-tight text-ink">
        {soyCliente ? 'Tus trabajos' : TALLER}
      </h2>
      {!soyCliente && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-acento p-3 text-white">
              <span className="block text-[11px] font-semibold opacity-90">Cobrado</span>
              <span className="num font-display text-[22px] font-extrabold">{mxn(cobrado)}</span>
            </div>
            <div className="rounded-xl border border-line p-3">
              <span className="block text-[11px] font-semibold text-ink-faint">Por cobrar</span>
              <span className="num font-display text-[22px] font-extrabold text-ink">{mxn(porCobrar)}</span>
            </div>
          </div>
          <button type="button" data-tuto="nueva" onClick={() => d({ tipo: 'vista', vista: 'nueva' })} className={principal}>
            <Plus className="h-5 w-5" aria-hidden /> Nueva cotización
          </button>
        </>
      )}
      <Lista
        s={s}
        d={d}
        vacio={
          <div className="rounded-xl border border-dashed border-line-strong px-4 py-10 text-center">
            <Wrench className="mx-auto h-8 w-8 text-ink-faint" strokeWidth={1.5} aria-hidden />
            <p className="mt-3 text-[14px] font-bold text-ink">
              {soyCliente ? 'Nadie te ha mandado cotizaciones' : 'Todavía no hay trabajos'}
            </p>
            <p className="mt-1 text-[12px] text-ink-soft">
              {soyCliente ? 'Cuando llegue una, la verás aquí.' : 'Tu primera cotización aparecerá aquí.'}
            </p>
          </div>
        }
      />
    </div>
  );
}

function Nueva({ d }: Props) {
  const [titulo, setTitulo] = useState('Portón de herrería');
  const [cliente, setCliente] = useState('Laura Méndez');
  const [montos, setMontos] = useState(['4000', '5000', '3000']);
  const numeros = montos.map(Number);
  const total = numeros.reduce((a, n) => a + (n || 0), 0);
  const valido = titulo.trim() && cliente.trim() && numeros.every((n) => n > 0 && n <= 500000);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valido) d({ tipo: 'enviar', titulo: titulo.trim(), cliente: cliente.trim(), montos: numeros });
      }}
    >
      <h2 className="font-display text-[20px] font-extrabold text-ink">Nueva cotización</h2>
      <label className="text-[12px] font-bold text-ink-soft">
        Trabajo
        <input className={campo} value={titulo} maxLength={40} onChange={(e) => setTitulo(e.target.value)} />
      </label>
      <label className="text-[12px] font-bold text-ink-soft">
        Cliente
        <input className={campo} value={cliente} maxLength={40} onChange={(e) => setCliente(e.target.value)} />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-[12px] font-bold text-ink-soft">¿Cuánto te pagan en cada momento? (pesos)</legend>
        {NOMBRES_ETAPA.map((nombre, i) => (
          <label key={nombre} className="grid grid-cols-[1fr_104px] items-center gap-2 text-[13px] text-ink">
            {nombre}
            <input
              className={`${campo} num text-right`}
              inputMode="numeric"
              value={montos[i]}
              onChange={(e) => setMontos(montos.map((m, j) => (j === i ? e.target.value.replace(/\D/g, '') : m)))}
            />
          </label>
        ))}
      </fieldset>
      <p className="flex justify-between border-t border-ink pt-2 text-[15px] font-bold text-ink">
        Total <span className="num">{mxn(total)}</span>
      </p>
      {!valido && (
        <p role="alert" className="text-[12px] font-semibold text-estado-revision">
          Llena el trabajo, el cliente y los tres montos (de 1 a 500,000).
        </p>
      )}
      <button type="submit" data-tuto="enviar" disabled={!valido} className={principal}>
        Enviar al cliente
      </button>
    </form>
  );
}

/** Foto de ejemplo dibujada: el portón según la etapa. */
function Foto({ etapa }: { etapa: number }) {
  return (
    <svg viewBox="0 0 240 120" className="w-full rounded-lg bg-cobalt-50" role="img" aria-label="Foto de ejemplo del avance">
      <path d="M0 104h240" stroke="#A9B6F2" strokeWidth="2" />
      <rect x="52" y="26" width="136" height="78" fill="none" stroke="#152C96" strokeWidth="4" />
      {Array.from({ length: etapa === 1 ? 6 : 11 }, (_, i) => (
        <path key={i} d={`M${64 + i * 11.2} 26v78`} stroke="#1D3BC1" strokeWidth="3" />
      ))}
      {etapa === 2 && <path d="M40 18h160" stroke="#08786F" strokeWidth="6" />}
    </svg>
  );
}

function Detalle({ s, d }: Props) {
  const t = s.trabajos.find((x) => x.id === s.abierto);
  if (!t) return <Inicio s={s} d={d} />;
  const cliente = s.rol === 'cliente';
  const actual = t.etapas.findIndex((e) => e.estado !== 'pagada');
  const e = t.estado === 'aceptada' && actual >= 0 ? t.etapas[actual] : null;
  const cobrado = cobradoDe(t);

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => d({ tipo: 'vista', vista: 'inicio' })}
        className="inline-flex min-h-[44px] items-center gap-1 self-start text-[13px] font-bold text-ink-soft"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Todos
      </button>
      <div>
        <h2 className="font-display text-[22px] font-extrabold leading-tight text-ink">{t.titulo}</h2>
        <p className="text-[12px] text-ink-soft">{cliente ? `De ${TALLER}` : `Para ${t.cliente}`}</p>
      </div>

      <div className={`rounded-xl p-3 text-white ${cobrado ? 'bg-acento' : 'bg-cobalt'}`}>
        <span className="block text-[11px] font-semibold opacity-90">
          {cobrado ? (cliente ? 'Has pagado' : 'Cobrado') : 'Total'}
        </span>
        <span className="num font-display text-[28px] font-extrabold">{mxn(cobrado || totalDe(t))}</span>
        {cobrado > 0 && <span className="num ml-2 text-[12px] opacity-90">de {mxn(totalDe(t))}</span>}
      </div>

      <ol className="divide-y divide-line border-y border-line">
        {t.etapas.map((x, i) => {
          const [texto, color] = etiquetaEstado[x.estado];
          return (
            <li key={x.nombre} className="flex items-center gap-2 py-2.5">
              <span
                className={`grid h-6 w-6 flex-none place-items-center rounded-full text-[11px] font-bold ${
                  x.estado === 'pagada' ? 'animate-pop bg-acento text-white' : 'border border-line-strong text-ink-soft'
                }`}
              >
                {x.estado === 'pagada' ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-ink">{x.nombre}</span>
                <span className={`block text-[11px] font-semibold ${color}`}>{texto}</span>
              </span>
              <span className="num text-[13px] font-bold text-ink">{mxn(x.monto)}</span>
            </li>
          );
        })}
      </ol>

      {e?.estado === 'revision' && (
        <div className="flex flex-col gap-2">
          <Foto etapa={actual} />
          {cliente ? (
            <>
              <button type="button" data-tuto="aprobar" className={principal} onClick={() => d({ tipo: 'aprobar', id: t.id, etapa: actual })}>
                Aprobar y pagar {mxn(e.monto)}
              </button>
              <button type="button" className={secundario} onClick={() => d({ tipo: 'cambios', id: t.id, etapa: actual })}>
                Pedir cambios
              </button>
            </>
          ) : (
            <p className="text-center text-[12px] text-ink-soft">El cliente está revisando tus fotos.</p>
          )}
        </div>
      )}

      {t.estado === 'enviada' &&
        (cliente ? (
          <button type="button" data-tuto="aceptar" className={principal} onClick={() => d({ tipo: 'aceptar', id: t.id })}>
            Aceptar cotización
          </button>
        ) : (
          <p className="text-center text-[12px] text-ink-soft">Enviada. Falta que el cliente la acepte.</p>
        ))}

      {e?.estado === 'por_pagar' &&
        (cliente ? (
          <button type="button" data-tuto="pagar" className={principal} onClick={() => d({ tipo: 'cobrar', id: t.id, etapa: actual })}>
            Pagar {mxn(e.monto)} con CoDi
          </button>
        ) : (
          <p className="text-center text-[12px] text-ink-soft">Esperando el pago del cliente.</p>
        ))}

      {e?.estado === 'en_obra' &&
        (cliente ? (
          <p className="text-center text-[12px] text-ink-soft">El especialista está trabajando en esta parte.</p>
        ) : (
          <>
            {e.cambios && (
              <p className="rounded-lg bg-estado-revision-bg p-3 text-[12px] font-semibold text-estado-revision">
                El cliente pidió cambios en esta parte.
              </p>
            )}
            <button type="button" data-tuto="subir" className={principal} onClick={() => d({ tipo: 'subir', id: t.id, etapa: actual })}>
              <Camera className="h-5 w-5" aria-hidden /> Subir foto de ejemplo
            </button>
          </>
        ))}

      {t.estado === 'aceptada' && actual === -1 && (
        <p className="rounded-xl border-2 border-acento p-3 text-center text-[13px] font-bold text-acento">
          Trabajo terminado y cobrado completo
        </p>
      )}
    </div>
  );
}

/** Hoja de cobro dentro del teléfono. El código es un dibujo, no un cobro real. */
export function Cobro({ s, d }: Props) {
  const t = s.trabajos.find((x) => x.id === s.cobrando?.id);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => boton.current?.focus({ preventScroll: true }), []);
  if (!t || !s.cobrando) return null;
  const e = t.etapas[s.cobrando.etapa];

  return (
    <div className="absolute inset-0 z-20 flex animate-aparece items-end bg-ink/50">
      <div
        role="dialog"
        aria-label="Cobro con CoDi (simulado)"
        onKeyDown={(ev) => ev.key === 'Escape' && d({ tipo: 'cerrarCobro' })}
        className="w-full animate-hoja-sube rounded-t-3xl bg-white p-4 text-center"
      >
        <p className="text-[12px] font-bold text-ink-soft">Cobro CoDi simulado</p>
        <p className="num font-display text-[30px] font-extrabold text-ink">{mxn(e.monto)}</p>
        <p className="text-[12px] text-ink-soft">
          {e.nombre} · {TALLER}
        </p>
        <svg viewBox="0 0 21 21" className="mx-auto my-3 h-28 w-28" role="img" aria-label="Código de ejemplo">
          {Array.from({ length: 441 }, (_, i) => {
            const x = i % 21;
            const y = Math.floor(i / 21);
            const esquina = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
            if (esquina || (x * 7 + y * 13 + x * y) % 3) return null;
            return <rect key={i} x={x} y={y} width="1" height="1" fill="#0B0E1A" />;
          })}
          {[
            [0, 0],
            [14, 0],
            [0, 14],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect x={x + 0.5} y={y + 0.5} width="6" height="6" fill="none" stroke="#0B0E1A" />
              <rect x={x + 2} y={y + 2} width="3" height="3" fill="#0B0E1A" />
            </g>
          ))}
        </svg>
        <button ref={boton} type="button" data-tuto="confirmar" className={principal} onClick={() => d({ tipo: 'pagado' })}>
          Simular pago desde el banco
        </button>
        <button type="button" className="min-h-[44px] w-full text-[13px] font-bold text-ink-soft" onClick={() => d({ tipo: 'cerrarCobro' })}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function Vistas({ s, d }: Props) {
  if (s.vista === 'nueva' && s.rol === 'especialista') return <Nueva s={s} d={d} />;
  if (s.vista === 'trabajo') return <Detalle s={s} d={d} />;
  return <Inicio s={s} d={d} />;
}
