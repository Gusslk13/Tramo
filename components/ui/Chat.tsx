import type { ReactNode } from 'react';
import { FileText } from 'lucide-react';
import type { AutorMensaje, OfertaPersonalizada } from '@/lib/types';
import { mxn } from '@/lib/format';
import { Card } from './Card';
import { cn } from './cn';

/** Burbuja de chat. `sistema` es un aviso centrado (pago recibido, avance subido…). */
export function ChatBubble({
  autor,
  hora,
  children,
}: {
  autor: AutorMensaje;
  hora?: string;
  children: ReactNode;
}) {
  if (autor === 'sistema') {
    return (
      <p className="mx-auto my-2 max-w-[85%] rounded-full bg-ink/5 px-4 py-1.5 text-center text-body-sm text-ink-soft">
        {children}
      </p>
    );
  }
  const mio = autor === 'yo';
  return (
    <div className={cn('flex flex-col gap-1', mio ? 'items-end' : 'items-start')}>
      <div
        className={cn(
          'max-w-[82%] rounded-2xl px-4 py-2.5 text-body-md',
          mio ? 'rounded-br-md bg-cobalt text-white' : 'rounded-bl-md border border-line bg-paper text-ink',
        )}
      >
        {children}
      </div>
      {hora && <span className="num px-1 text-label-xs text-ink-faint">{hora}</span>}
    </div>
  );
}

const estadoOferta: Record<OfertaPersonalizada['estado'], string> = {
  enviada: 'Esperando respuesta',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  vencida: 'Vencida',
};

/** Oferta personalizada dentro del chat: resumen, etapas y acciones. */
export function OfferCard({
  oferta,
  acciones,
  className,
}: {
  oferta: OfertaPersonalizada;
  /** Botones (aceptar, pedir cambios…). Los pone quien usa la tarjeta. */
  acciones?: ReactNode;
  className?: string;
}) {
  return (
    <Card as="article" className={cn('w-full max-w-[340px] overflow-hidden', className)} aria-label={`Oferta: ${oferta.titulo}`}>
      <div className="flex items-center gap-2 bg-cobalt-50 px-4 py-2.5 text-label-md text-cobalt-700">
        <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Oferta personalizada
        <span className="ml-auto rounded-full bg-paper px-2.5 py-0.5 text-label-xs text-ink-soft">
          {estadoOferta[oferta.estado]}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-title-lg text-ink">{oferta.titulo}</h3>
        <p className="mt-1 text-body-sm text-ink-soft">{oferta.descripcion}</p>
        <p className="num mt-3 font-display text-headline-md text-ink">{mxn(oferta.monto_total)}</p>
        <ul className="mt-3 divide-y divide-line border-y border-line text-body-sm">
          {oferta.etapas.map((e) => (
            <li key={e.nombre} className="flex justify-between gap-3 py-2">
              <span className="text-ink-soft">{e.nombre}</span>
              <span className="num font-semibold text-ink">{mxn(e.monto)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-body-sm text-ink-soft">
          Entrega en <span className="num">{oferta.dias_entrega}</span> días. Cada etapa se paga con CoDi cuando la apruebas.
        </p>
        {acciones && <div className="mt-4 grid gap-2">{acciones}</div>}
      </div>
    </Card>
  );
}
