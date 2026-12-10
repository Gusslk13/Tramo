'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send } from 'lucide-react';
import { Avatar, Button, ChatBubble, DemoTag, OfferCard, Receipt } from '@/components/ui';
import type { FasePago } from '@/components/ui';
import type { MensajeChat, MetodoCodi } from '@/lib/types';
import { conversacionCliente } from '@/mocks/chat';
import { reciboEjemplo } from '@/mocks/pedido';
import { HojaPago } from '@/components/app/Cobro';
import { useEstadoSesion } from '@/lib/estadoSesion';
import { enModoApp } from '@/lib/modoApp';

const horaAhora = () => new Date().toLocaleTimeString('es-MX', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', hour12: false });

/**
 * Chat con un especialista. Los mensajes y el pago son de demostración:
 * no se envían a ningún servidor ni se cobra nada.
 */
export function ChatCliente({ slug, nombreNegocio }: { slug: string; nombreNegocio: string }) {
  const [mensajes, setMensajes] = useEstadoSesion<MensajeChat[]>(`chat-${slug}`, () => conversacionCliente(nombreNegocio));
  const [texto, setTexto] = useState('');
  const [pagando, setPagando] = useState(false);
  const [fase, setFase] = useState<FasePago>('elegir');
  const [metodo, setMetodo] = useState<MetodoCodi>('push');
  const [recibo, setRecibo] = useEstadoSesion<false | { real?: boolean }>(`recibo-${slug}`, () => false);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [mensajes]);

  // La confirmación del cobro de demostración llega unos segundos después de generarlo.
  useEffect(() => {
    if (fase !== 'esperando') return;
    const t = setTimeout(() => setFase('pagado'), 3500);
    return () => clearTimeout(t);
  }, [fase]);

  const oferta = mensajes.find((m) => m.oferta)?.oferta;
  const anticipo = oferta?.etapas[0];

  const cambiarOferta = (estado: 'aceptada' | 'rechazada', aviso: string) => {
    setMensajes((ms) =>
      [
        ...ms.map((m) => (m.oferta ? { ...m, oferta: { ...m.oferta, estado } } : m)),
        { id: `s-${ms.length}`, autor: 'sistema' as const, texto: aviso, hora: horaAhora() },
      ],
    );
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const t = texto.trim();
    if (!t) return;
    setMensajes((ms) => [...ms, { id: `y-${ms.length}`, autor: 'yo', texto: t, hora: horaAhora() }]);
    setTexto('');
  };

  const cerrarPago = () => {
    setPagando(false);
    setFase('elegir');
  };

  return (
    <div className="mx-auto flex h-[100dvh] max-w-2xl flex-col bg-canvas sm:border-x sm:border-line">
      <header className="flex items-center gap-3 border-b border-line bg-paper px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link
          href={`/profesionistas/${slug}`}
          onClick={(e) => {
            if (!enModoApp() || window.history.length <= 1) return;
            e.preventDefault();
            window.history.back();
          }}
          aria-label="Volver al perfil"
          className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </Link>
        <Avatar nombre={nombreNegocio} tamano="sm" className="!h-11 !w-10" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-title-md text-ink">{nombreNegocio}</h1>
          <DemoTag className="!px-2 !py-0 !shadow-none" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5" role="log" aria-label="Conversación" aria-live="polite">
        <div className="grid gap-3">
          {mensajes.map((m) =>
            m.oferta ? (
              <div key={m.id} className="flex flex-col items-start gap-1">
                <OfferCard
                  oferta={m.oferta}
                  acciones={
                    m.oferta.estado === 'enviada' ? (
                      <>
                        <Button
                          onClick={() => {
                            cambiarOferta('aceptada', 'Aceptaste la oferta. Falta pagar el anticipo.');
                            setPagando(true);
                          }}
                        >
                          Aceptar y pagar anticipo
                        </Button>
                        <Button
                          variante="secundario"
                          onClick={() => cambiarOferta('rechazada', 'Pediste cambios en la oferta.')}
                        >
                          Pedir cambios
                        </Button>
                      </>
                    ) : m.oferta.estado === 'aceptada' && !recibo ? (
                      <Button onClick={() => setPagando(true)}>Pagar anticipo con CoDi</Button>
                    ) : undefined
                  }
                />
                <span className="num px-1 text-label-xs text-ink-faint">{m.hora}</span>
              </div>
            ) : (
              <ChatBubble key={m.id} autor={m.autor} hora={m.hora}>
                {m.texto}
              </ChatBubble>
            ),
          )}
          {recibo && (
            <div className="mt-2">
              <Receipt recibo={{ ...reciboEjemplo, etapa: 'Anticipo', monto: recibo.real ? 1 : (anticipo?.monto ?? reciboEjemplo.monto), concepto: recibo.real ? 'Cobro real de prueba' : reciboEjemplo.concepto, beneficiario: recibo.real ? 'Cuenta ligada a Pey' : nombreNegocio }} />
              <p className="mt-2 text-center text-body-sm text-ink-soft">{recibo.real ? 'Cobro real de prueba confirmado por Pey.' : 'Recibo de demostración.'}</p>
            </div>
          )}
          <div ref={fin} />
        </div>
      </div>

      <form onSubmit={enviar} className="flex items-center gap-2 border-t border-line bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <label htmlFor="mensaje" className="sr-only">
          Escribe un mensaje
        </label>
        <input
          id="mensaje"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe un mensaje…"
          autoComplete="off"
          className="min-h-[48px] flex-1 rounded-full border border-line bg-canvas px-5 text-body-md text-ink placeholder:text-ink-faint focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15"
        />
        <button
          type="submit"
          aria-label="Enviar mensaje"
          disabled={!texto.trim()}
          className="grid h-12 w-12 flex-none place-items-center rounded-full bg-cobalt text-white transition-opacity hover:bg-cobalt-700 disabled:opacity-40"
        >
          <Send className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
      </form>

      {pagando && anticipo && (
        <HojaPago
          solicitud={{
            monto: anticipo.monto,
            concepto: `Anticipo · ${oferta?.titulo ?? ''}`,
            beneficiario: nombreNegocio,
            metodo,
            expira_en_s: 360,
          }}
          fase={fase}
          onMetodo={setMetodo}
          onGenerar={() => setFase('esperando')}
          onCerrar={cerrarPago}
          onVerRecibo={(real) => {
            cerrarPago();
            setRecibo({ real: !!real });
          }}
        />
      )}
    </div>
  );
}
