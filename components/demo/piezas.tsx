'use client';

import { useState, type Dispatch, type ReactNode } from 'react';
import { ArrowLeft, Check, ImagePlus, Star, X } from 'lucide-react';
import { mxn } from '@/lib/format';
import { cobradoDe, totalDe, type Accion, type Estado, type EstadoEtapa, type Pedido } from './estado';

export type Props = { s: Estado; d: Dispatch<Accion> };

export const principal =
  'flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-cobalt px-4 py-2 text-center text-[15px] font-bold text-white transition-transform duration-150 active:scale-[.97] disabled:opacity-40';
export const secundario =
  'flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-line-strong px-4 py-2 text-center text-[14px] font-bold text-ink transition-transform duration-150 active:scale-[.97]';
export const campo =
  'mt-1 min-h-[44px] w-full min-w-0 rounded-lg border border-line-strong bg-white px-3 py-2 text-[16px] font-normal text-ink focus:border-cobalt';

// ---------- Fotos ----------

export const DIBUJOS = ['dib:porton', 'dib:reja', 'dib:barandal', 'dib:pergola', 'dib:puerta'];

const NOMBRE_DIBUJO: Record<string, string> = {
  'dib:porton': 'Portón',
  'dib:reja': 'Reja de ventana',
  'dib:barandal': 'Barandal',
  'dib:pergola': 'Pérgola',
  'dib:puerta': 'Puerta de lámina',
};

/** Una foto subida desde el equipo, o un dibujo de ejemplo. */
export function Foto({ src, className = '' }: { src: string; className?: string }) {
  if (!src.startsWith('dib:')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Foto que subiste" className={`block aspect-[4/3] w-full rounded-lg object-cover ${className}`} />;
  }
  const barras = (x: number, y: number, h: number, n: number, paso: number) =>
    Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + i * paso} ${y}v${h}`} stroke="#1D3BC1" strokeWidth="4" />);
  return (
    <svg
      viewBox="0 0 160 120"
      preserveAspectRatio="xMidYMid slice"
      className={`block aspect-[4/3] w-full rounded-lg ${className}`}
      role="img"
      aria-label={`Dibujo de ejemplo: ${NOMBRE_DIBUJO[src] ?? 'trabajo'}`}
    >
      <rect width="160" height="120" fill="#DCE2FB" />
      <rect y="102" width="160" height="18" fill="#A9B6F2" />
      {src === 'dib:porton' && (
        <>
          {barras(40, 34, 70, 7, 13)}
          <path d="M28 34h104v70M28 34v70M28 58h104" fill="none" stroke="#0C1A5C" strokeWidth="5" />
        </>
      )}
      {src === 'dib:reja' && (
        <>
          <rect x="34" y="24" width="92" height="66" fill="#4FD1C5" />
          {barras(48, 24, 66, 5, 16)}
          <path d="M34 24h92v66H34zM34 57h92" fill="none" stroke="#0C1A5C" strokeWidth="5" />
        </>
      )}
      {src === 'dib:barandal' && (
        <>
          <path d="M14 102h30V82h30V62h30V42h40v60z" fill="#A9B6F2" />
          {[28, 58, 88, 118].map((x, i) => (
            <path key={x} d={`M${x} ${102 - i * 20}v-34`} stroke="#1D3BC1" strokeWidth="5" />
          ))}
          <path d="M18 66l112-62" stroke="#08786F" strokeWidth="8" strokeLinecap="round" />
        </>
      )}
      {src === 'dib:pergola' && (
        <>
          <path d="M36 40v64M124 40v64" stroke="#0C1A5C" strokeWidth="7" />
          <path d="M20 40h120" stroke="#08786F" strokeWidth="9" />
          {barras(32, 24, 16, 7, 16)}
        </>
      )}
      {src === 'dib:puerta' && (
        <>
          <rect x="52" y="20" width="56" height="84" fill="#1D3BC1" stroke="#0C1A5C" strokeWidth="5" />
          <rect x="62" y="30" width="36" height="24" fill="#4FD1C5" />
          <circle cx="94" cy="68" r="4" fill="#fff" />
        </>
      )}
    </svg>
  );
}

/** Elegir fotos: del equipo (se quedan en el navegador) o dibujos de ejemplo. */
export function SelectorFotos({ fotos, onChange, etiqueta }: { fotos: string[]; onChange: (f: string[]) => void; etiqueta: string }) {
  const libres = DIBUJOS.filter((x) => !fotos.includes(x));
  return (
    <fieldset>
      <legend className="mb-1 text-[12px] font-bold text-ink-soft">{etiqueta}</legend>
      <div className="grid grid-cols-3 gap-2">
        {fotos.map((f) => (
          <span key={f} className="relative">
            <Foto src={f} />
            <button
              type="button"
              aria-label="Quitar foto"
              onClick={() => onChange(fotos.filter((x) => x !== f))}
              className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-bl-lg rounded-tr-lg bg-ink text-white"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </span>
        ))}
        {fotos.length < 6 && (
          <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-lg border-2 border-dashed border-line-strong p-1 text-center text-[11px] font-bold text-cobalt focus-within:border-cobalt">
            <span className="grid justify-items-center gap-1">
              <ImagePlus className="h-5 w-5" aria-hidden /> Subir foto
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                const nuevas = Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f));
                onChange([...fotos, ...nuevas].slice(0, 6));
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>
      {libres.length > 0 && fotos.length < 6 && (
        <button type="button" onClick={() => onChange([...fotos, libres[0]])} className="min-h-[44px] text-[12px] font-bold text-cobalt underline">
          Agregar foto de ejemplo
        </button>
      )}
    </fieldset>
  );
}

// ---------- Pequeñas piezas ----------

export function Volver({ onClick, texto = 'Volver' }: { onClick: () => void; texto?: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-[44px] items-center gap-1 self-start text-[13px] font-bold text-ink-soft">
      <ArrowLeft className="h-4 w-4" aria-hidden /> {texto}
    </button>
  );
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 className="break-words font-display text-[21px] font-extrabold leading-tight text-ink">{children}</h2>
      {sub && <p className="mt-1 text-[12px] text-ink-soft">{sub}</p>}
    </div>
  );
}

export function Aviso({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-cantera p-3 text-[13px] text-ink-soft">{children}</p>;
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center">
      <p className="text-[14px] font-bold text-ink">{titulo}</p>
      <p className="mt-1 text-[12px] text-ink-soft">{texto}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function Estrellas({ n }: { n: number }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${n} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`h-4 w-4 ${i <= n ? 'fill-cobalt text-cobalt' : 'text-line-strong'}`} aria-hidden />
      ))}
    </span>
  );
}

export function Pasos({ actual, nombres }: { actual: number; nombres: string[] }) {
  return (
    <div>
      <div className="flex gap-1" aria-hidden>
        {nombres.map((n, i) => (
          <span key={n} className={`h-1.5 flex-1 rounded-full ${i <= actual ? 'bg-cobalt' : 'bg-line'}`} />
        ))}
      </div>
      <p className="mt-1 text-[11px] font-bold text-ink-faint">
        Paso {actual + 1} de {nombres.length}: {nombres[actual]}
      </p>
    </div>
  );
}

const etiquetas: Record<EstadoEtapa, [string, string]> = {
  espera: ['Todavía no toca', 'text-ink-faint'],
  por_pagar: ['Por pagar', 'text-cobalt'],
  en_obra: ['Trabajando', 'text-ink-soft'],
  revision: ['En revisión', 'text-estado-revision'],
  pagada: ['Pagada', 'text-acento'],
};

export function resumen(p: Pedido): [string, string] {
  if (p.estado === 'solicitada') return [p.ajuste ? 'Pidió ajustar la oferta' : 'Falta mandar la oferta', 'text-estado-revision'];
  if (p.estado === 'ofertada') return ['Oferta enviada', 'text-cobalt'];
  const e = p.etapas.find((x) => x.estado !== 'pagada');
  if (!e) return ['Terminado y cobrado', 'text-acento'];
  const [texto, color] = etiquetas[e.estado];
  return [`${e.nombre}: ${texto.toLowerCase()}`, color];
}

export function ListaEtapas({ p }: { p: Pedido }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {p.etapas.map((e, i) => {
        const [texto, color] = etiquetas[e.estado];
        return (
          <li key={e.nombre} className="flex items-center gap-2 py-2.5">
            <span
              className={`grid h-6 w-6 flex-none place-items-center rounded-full text-[11px] font-bold ${
                e.estado === 'pagada' ? 'animate-pop bg-acento text-white' : 'border border-line-strong text-ink-soft'
              }`}
            >
              {e.estado === 'pagada' ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /> : i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-ink">{e.nombre}</span>
              <span className={`block text-[11px] font-semibold ${color}`}>{texto}</span>
            </span>
            <span className="num text-[13px] font-bold text-ink">{mxn(e.monto)}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function TarjetaPedido({ p, quien, onClick, guia }: { p: Pedido; quien: string; onClick: () => void; guia?: string }) {
  const [texto, color] = resumen(p);
  const total = totalDe(p);
  return (
    <button type="button" data-guia={guia} onClick={onClick} className="flex w-full gap-3 rounded-xl border border-line p-2 text-left hover:border-cobalt-300">
      <span className="w-16 flex-none">
        <Foto src={p.fotos[0] ?? 'dib:porton'} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-bold text-ink">{p.titulo}</span>
        <span className="block truncate text-[12px] text-ink-faint">{quien}</span>
        <span className={`block text-[12px] font-semibold ${color}`}>{texto}</span>
        {total > 0 && (
          <span className="num block text-[12px] text-ink-soft">
            {mxn(cobradoDe(p))} de {mxn(total)}
          </span>
        )}
      </span>
    </button>
  );
}

/** Caja de texto que se abre al pedir cambios o ajustes. */
export function PedirCambios({ boton, ejemplo, onEnviar }: { boton: string; ejemplo: string; onEnviar: (t: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState(ejemplo);
  if (!abierto) {
    return (
      <button type="button" className={secundario} onClick={() => setAbierto(true)}>
        {boton}
      </button>
    );
  }
  return (
    <div className="rounded-xl border border-line p-3">
      <label className="text-[12px] font-bold text-ink-soft">
        ¿Qué quieres que cambie?
        <textarea className={campo} rows={2} maxLength={200} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      <button type="button" className={`${secundario} mt-2`} disabled={!texto.trim()} onClick={() => onEnviar(texto.trim())}>
        Enviar
      </button>
    </div>
  );
}
