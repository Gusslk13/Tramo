'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import QRCode from 'qrcode';
import { BellRing, Clock3, LayoutDashboard, MapPin, QrCode, ReceiptText, Search, Send, Star } from 'lucide-react';
import {
  Avatar,
  Button,
  ChatBubble,
  CodiBadge,
  OfferCard,
  PaySheet,
  PiezaTrabajo,
  ProfessionalCard,
  Receipt,
  Timeline,
  cn,
} from '@/components/ui';
import type { MetodoCodi } from '@/lib/types';
import { mxn, mxnExacto } from '@/lib/format';
import { profesionistas } from '@/mocks/profesionistas';
import { anticipo, cliente, especialista, mensajes, oferta, trabajo } from './historia';
import { InterruptorReal, PanelCobroReal } from './CobroReal';
import { MONTO_REAL, type ControlCobro } from './useCobroReal';

export interface PropsEscena {
  momento: number;
  ir: (momento: number) => void;
  siguienteEscena: () => void;
  cobro: ControlCobro;
}

/** Anillo que marca el siguiente toque, para quien presenta. */
const toca = 'ring-4 ring-acento-300 ring-offset-2';

/** Una pantalla de la app: encabezado con la ruta, contenido que se desplaza y acción fija abajo. */
function Pantalla({
  ruta,
  cabecera,
  pie,
  children,
  alFinal,
}: {
  ruta: string;
  cabecera?: ReactNode;
  pie?: ReactNode;
  children: ReactNode;
  /** Mantiene a la vista lo último, como en un chat. */
  alFinal?: unknown;
}) {
  const cuerpo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cuerpo.current;
    if (el) el.scrollTop = alFinal === undefined ? 0 : el.scrollHeight;
  }, [alFinal]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <p className="truncate bg-cantera px-3 py-1 text-center text-label-xs font-normal text-ink-soft">tramo{ruta}</p>
      {cabecera}
      <div ref={cuerpo} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
        {children}
      </div>
      {pie && <div className="grid grid-cols-[minmax(0,1fr)] gap-2 border-t border-line bg-paper px-3 py-3">{pie}</div>}
    </div>
  );
}

function CabeceraChat({ nombre, detalle }: { nombre: string; detalle: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-line px-3 py-2">
      <Avatar nombre={nombre} tamano="sm" className="!h-11 !w-10" />
      <div className="min-w-0">
        <h3 className="truncate font-display text-title-md text-ink">{nombre}</h3>
        <p className="truncate text-label-sm font-normal text-ink-soft">{detalle}</p>
      </div>
    </div>
  );
}

// ---------- Escena 1: explorar y perfil ----------

function EscenaBuscar({ momento, ir, siguienteEscena }: PropsEscena) {
  const [texto, setTexto] = useState(momento === 0 ? '' : 'herrero');
  const p = especialista;

  if (momento >= 2) {
    return (
      <Pantalla
        key="perfil"
        ruta={`/profesionistas/${p.slug}`}
        pie={
          <Button bloque tamano="lg" className={toca} onClick={siguienteEscena}>
            Pedir cotización por chat
          </Button>
        }
      >
        <button type="button" onClick={() => ir(1)} className="min-h-[44px] text-label-md text-ink-soft">
          ← Resultados
        </button>
        <div className="flex items-end gap-3">
          <Avatar nombre={p.nombre_negocio} />
          <div className="min-w-0">
            <h3 className="font-display text-headline-sm text-ink">{p.nombre_negocio}</h3>
            <p className="text-body-sm text-ink-soft">
              {p.titular} · {p.anios_oficio} años de oficio
            </p>
          </div>
        </div>
        <p className="mt-3 text-body-md text-ink">{p.descripcion}</p>
        <ul className="mt-3 grid gap-1 text-body-sm text-ink-soft">
          <li className="inline-flex items-center gap-1.5">
            <Star className="h-4 w-4 flex-none fill-acento text-acento" strokeWidth={0} aria-hidden />
            <span className="num font-semibold text-ink">{p.calificacion?.toFixed(1)}</span>({p.resenas_verificadas} reseñas de
            ejemplo)
          </li>
          <li className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 flex-none" strokeWidth={1.75} aria-hidden />
            {p.zona.join(', ')}
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Clock3 className="h-4 w-4 flex-none" strokeWidth={1.75} aria-hidden />
            Responde en {p.responde_en_min} min
          </li>
        </ul>
        <div className="mt-3">
          <CodiBadge cantidad={p.trabajos_pagados_codi} />
        </div>
        <h4 className="mt-4 font-display text-title-lg text-ink">Trabajos recientes</h4>
        <ul className="mt-2 grid grid-cols-2 gap-2">
          {p.portafolio.map((t) => (
            <li key={t.id}>
              <PiezaTrabajo tono={t.tono} titulo={t.titulo} className="aspect-[4/3] w-full rounded-xl" />
              <span className="mt-1 block text-label-sm font-normal text-ink-soft">{t.titulo}</span>
            </li>
          ))}
        </ul>
      </Pantalla>
    );
  }

  const q = texto.trim().toLowerCase();
  const resultados = profesionistas.filter(
    (x) => !q || [x.nombre_negocio, x.oficio, x.especialidad, ...x.zona].some((t) => t.toLowerCase().includes(q)),
  );

  return (
    <Pantalla
      key="explorar"
      ruta="/explorar"
      pie={
        momento === 0 ? (
          <Button
            bloque
            tamano="lg"
            className={toca}
            icono={<Search className="h-5 w-5" aria-hidden />}
            onClick={() => {
              setTexto('herrero');
              ir(1);
            }}
          >
            Buscar herrero
          </Button>
        ) : undefined
      }
    >
      <h3 className="font-display text-headline-sm text-ink">¿Qué necesitas arreglar?</h3>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q) ir(1);
        }}
        className="mt-3"
      >
        <input
          type="search"
          aria-label="Buscar por oficio, nombre o colonia"
          placeholder="Portón, fuga, colonia…"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            ir(e.target.value.trim() ? 1 : 0);
          }}
          className="min-h-[48px] w-full rounded-full border border-line px-4 text-[16px] text-ink focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15"
        />
      </form>
      <p className="mt-3 text-label-md text-ink-soft" aria-live="polite">
        {resultados.length} {resultados.length === 1 ? 'especialista' : 'especialistas'}
      </p>
      <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-3">
        {resultados.map((x) => (
          <li
            key={x.id}
            className={cn('rounded-2xl', momento === 1 && x.slug === p.slug && toca)}
            // La tarjeta es la misma de /explorar; aquí no sale del demo.
            onClickCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (x.slug === p.slug) ir(2);
            }}
          >
            <ProfessionalCard profesionista={x} />
          </li>
        ))}
      </ul>
    </Pantalla>
  );
}

// ---------- Escena 2: pedir cotización ----------

function EscenaPedir({ momento, ir, siguienteEscena }: PropsEscena) {
  useEffect(() => {
    if (momento !== 1) return;
    const t = setTimeout(() => ir(2), 1200);
    return () => clearTimeout(t);
  }, [momento, ir]);

  return (
    <Pantalla
      ruta={`/chat/${especialista.slug}`}
      alFinal={momento}
      cabecera={<CabeceraChat nombre={especialista.nombre_negocio} detalle="Herrero · responde en 20 min" />}
      pie={
        momento === 0 ? (
          <>
            <p className="rounded-2xl border border-line px-4 py-2 text-body-sm text-ink">{mensajes.pide}</p>
            <Button bloque tamano="lg" className={toca} icono={<Send className="h-5 w-5" aria-hidden />} onClick={() => ir(1)}>
              Enviar mensaje
            </Button>
          </>
        ) : momento === 2 ? (
          <Button bloque tamano="lg" className={toca} onClick={siguienteEscena}>
            Ver cómo la arma el taller
          </Button>
        ) : undefined
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3" role="log" aria-live="polite">
        {momento === 0 && <ChatBubble autor="sistema">Escribe tu primer mensaje a {especialista.nombre_negocio}</ChatBubble>}
        {momento >= 1 && (
          <ChatBubble autor="yo" hora="10:02">
            {mensajes.pide}
          </ChatBubble>
        )}
        {momento === 1 && <ChatBubble autor="sistema">{especialista.nombre_negocio} está escribiendo…</ChatBubble>}
        {momento >= 2 && (
          <div className="animate-entra">
            <ChatBubble autor="otro" hora="10:05">
              {mensajes.responde}
            </ChatBubble>
          </div>
        )}
      </div>
    </Pantalla>
  );
}

// ---------- Escena 3: la oferta por etapas ----------

function EscenaOfertar({ momento, ir, siguienteEscena }: PropsEscena) {
  if (momento === 1) {
    return (
      <Pantalla
        key="formulario"
        ruta="/especialista/oferta"
        pie={
          <Button bloque tamano="lg" className={toca} onClick={() => ir(2)}>
            Enviar oferta
          </Button>
        }
      >
        <h3 className="font-display text-headline-sm text-ink">Oferta para {cliente.corto}</h3>
        <p className="mt-1 text-body-sm text-ink-soft">{oferta.titulo}</p>
        <p className="mt-1 text-body-sm text-ink-soft">{oferta.descripcion}</p>
        <ol className="mt-4 grid gap-2">
          {oferta.etapas.map((e, i) => (
            <li key={e.nombre} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-cobalt text-label-md text-white">{i + 1}</span>
              <span className="min-w-0 flex-1 text-label-lg text-ink">{e.nombre}</span>
              <span className="num font-display text-title-lg text-ink">{mxn(e.monto)}</span>
            </li>
          ))}
        </ol>
        <dl className="mt-4 divide-y divide-line border-y border-line text-body-md">
          <div className="flex justify-between py-3">
            <dt className="text-ink-soft">Total</dt>
            <dd className="num font-bold text-ink">{mxn(oferta.monto_total)}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-ink-soft">Entrega</dt>
            <dd className="num font-bold text-ink">{oferta.dias_entrega} días</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-ink-soft">Comisión de Tramo</dt>
            <dd className="num font-bold text-acento">$0</dd>
          </div>
        </dl>
      </Pantalla>
    );
  }

  return (
    <Pantalla
      key="chat"
      ruta="/chat"
      alFinal={momento}
      cabecera={<CabeceraChat nombre={cliente.nombre} detalle={`Clienta · ${cliente.colonia}`} />}
      pie={
        momento === 0 ? (
          <Button bloque tamano="lg" className={toca} onClick={() => ir(1)}>
            Armar oferta
          </Button>
        ) : (
          <Button bloque tamano="lg" className={toca} onClick={siguienteEscena}>
            Ver el celular de {cliente.corto}
          </Button>
        )
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3" role="log">
        <ChatBubble autor="otro" hora="10:02">
          {mensajes.pide}
        </ChatBubble>
        <ChatBubble autor="yo" hora="10:05">
          {mensajes.responde}
        </ChatBubble>
        <ChatBubble autor="sistema">Visita para medir realizada</ChatBubble>
        {momento >= 2 && (
          <div className="flex animate-entra justify-end">
            <OfferCard oferta={oferta} />
          </div>
        )}
      </div>
    </Pantalla>
  );
}

// ---------- Escena 4: aceptar y pagar ----------

const recibo = {
  folio: 'DEMO-0001',
  fecha: 'Hoy, 18:53',
  etapa: anticipo.nombre,
  concepto: trabajo,
  monto: anticipo.monto,
  comision: 0 as const,
  beneficiario: especialista.nombre_negocio,
  pagador: cliente.nombre,
  metodo: 'CoDi' as const,
  referencia: 'Simulada',
};

const ZONA = 'America/Mexico_City';
const diaCdmx = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: ZONA });

/** Hora en la Ciudad de México: "Hoy, 17:42" o "6 dic, 17:42". */
const horaDe = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hora = d.toLocaleTimeString('es-MX', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hour12: false });
  if (diaCdmx(d) === diaCdmx(new Date())) return `Hoy, ${hora}`;
  return `${d.toLocaleDateString('es-MX', { timeZone: ZONA, day: 'numeric', month: 'short' })}, ${hora}`;
};

/** La aceptación nunca puede quedar después del pago, aunque el reloj del navegador vaya adelantado. */
const aceptadoAntesDePagar = (c: ControlCobro) =>
  c.aceptadoEn && c.pagadoEn && new Date(c.aceptadoEn) > new Date(c.pagadoEn) ? c.pagadoEn : c.aceptadoEn;

/** Comprobante del cobro de $1.00, con los identificadores que regresó Pey. */
function reciboReal(c: ControlCobro) {
  return {
    ...recibo,
    folio: 'PRUEBA',
    fecha: horaDe(c.pagadoEn),
    concepto: `Cobro real de prueba · ${trabajo}`,
    monto: MONTO_REAL,
    pagador: c.metodo === 'push' ? `Celular terminado en ${c.celular.slice(-4)}` : 'Quien escaneó el código QR',
    beneficiario: 'Cuenta ligada a Pey',
    referencia: c.referencia,
  };
}

function EscenaPagar({ momento, ir, siguienteEscena, cobro }: PropsEscena) {
  const [metodo, setMetodo] = useState<MetodoCodi>('push');
  // Estable: la hoja vuelve a tomar el foco si esta función cambia.
  const cerrar = useRef(() => {});
  cerrar.current = () => ir(momento === 3 ? 4 : 0);
  const alCerrar = useCallback(() => cerrar.current(), []);

  const real = cobro.activo;
  const pagadoReal = real && cobro.estado === 'pagado';

  // Con dinero real, el momento de la guía sigue al estado que reporta el servidor.
  useEffect(() => {
    if (!real || momento === 0) return;
    const toca = cobro.estado === 'pagado' ? 4 : cobro.estado === 'esperando' || cobro.estado === 'creando' ? 2 : 1;
    if (momento !== toca) ir(toca);
  }, [real, cobro.estado, momento, ir]);

  // Simulación: la confirmación llega sola unos segundos después.
  useEffect(() => {
    if (real || momento !== 2) return;
    const t = setTimeout(() => ir(3), 3000);
    return () => clearTimeout(t);
  }, [real, momento, ir]);

  if (real ? momento > 0 && pagadoReal : momento === 4) {
    return (
      <Pantalla
        key="recibo"
        ruta="/pedidos"
        pie={
          <Button bloque tamano="lg" className={toca} onClick={siguienteEscena}>
            Ver el celular del taller
          </Button>
        }
      >
        <Receipt
          recibo={pagadoReal ? reciboReal(cobro) : recibo}
          acciones={
            pagadoReal ? (
              <p className="num text-center text-body-sm text-ink-soft [overflow-wrap:anywhere]">
                Cobro real de prueba: {mxnExacto(MONTO_REAL)}. Transacción Pey {cobro.transactionId || 'sin identificador'} ·
                referencia numérica {cobro.numRef} · confirmado por {cobro.via === 'webhook' ? 'aviso firmado' : 'consulta a Pey'}.
              </p>
            ) : (
              <span className="inline-flex items-center justify-center gap-2 text-center text-body-sm text-ink-soft">
                <ReceiptText className="h-4 w-4 flex-none" aria-hidden />
                Recibo de demostración: no se movió dinero.
              </span>
            )
          }
        />
      </Pantalla>
    );
  }

  if (real && momento > 0) {
    return (
      <Pantalla
        key="cobro-real"
        ruta={`/chat/${especialista.slug}`}
        pie={
          <button type="button" onClick={() => ir(0)} className="min-h-[44px] text-label-md text-ink-soft">
            ← Volver a la oferta
          </button>
        }
      >
        <PanelCobroReal
          cobro={cobro}
          nota="En la historia, el anticipo es de $4,000."
          simular={() => {
            cobro.apagar();
            ir(1);
          }}
        />
      </Pantalla>
    );
  }

  return (
    <>
      <Pantalla
        key="chat"
        ruta={`/chat/${especialista.slug}`}
        alFinal={momento}
        cabecera={<CabeceraChat nombre={especialista.nombre_negocio} detalle="Herrero · responde en 20 min" />}
        pie={momento === 0 ? <InterruptorReal cobro={cobro} /> : undefined}
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3" role="log">
          <ChatBubble autor="otro" hora="10:05">
            {mensajes.responde}
          </ChatBubble>
          <ChatBubble autor="sistema">Visita para medir realizada</ChatBubble>
          <OfferCard
            oferta={{ ...oferta, estado: momento === 0 ? 'enviada' : 'aceptada' }}
            acciones={
              <Button className={momento === 0 ? toca : undefined} onClick={() => ir(1)}>
                {pagadoReal ? 'Ver comprobante' : momento === 0 ? 'Aceptar y pagar anticipo' : 'Pagar anticipo con CoDi'}
              </Button>
            }
          />
        </div>
      </Pantalla>
      {!real && momento >= 1 && (
        <div className="[&>div>[role=dialog]]:!max-h-[94%] [&>div>[role=dialog]]:!max-w-full [&>div]:!items-end">
          <PaySheet
            solicitud={{
              monto: anticipo.monto,
              concepto: `Anticipo · ${trabajo}`,
              beneficiario: especialista.nombre_negocio,
              metodo,
              expira_en_s: 360,
            }}
            fase={momento === 1 ? 'elegir' : momento === 2 ? 'esperando' : 'pagado'}
            onMetodo={setMetodo}
            onGenerar={() => ir(2)}
            onCerrar={alCerrar}
            onVerRecibo={() => ir(4)}
          />
        </div>
      )}
    </>
  );
}

// ---------- Escena 5: el taller cobra ----------

const hitos = [
  { id: 'oferta', titulo: 'Oferta aceptada', fecha: 'Hoy, 18:52', situacion: 'hecho' as const },
  {
    id: 'anticipo',
    titulo: anticipo.nombre,
    descripcion: `${mxn(anticipo.monto)} con CoDi`,
    fecha: 'Hoy, 18:53',
    situacion: 'hecho' as const,
    estado: 'pagado' as const,
  },
  {
    id: 'fabricacion',
    titulo: oferta.etapas[1].nombre,
    descripcion: `${mxn(oferta.etapas[1].monto)} al aprobar las fotos del avance`,
    situacion: 'actual' as const,
    estado: 'pendiente' as const,
  },
  {
    id: 'instalacion',
    titulo: oferta.etapas[2].nombre,
    descripcion: `${mxn(oferta.etapas[2].monto)} al entregar`,
    situacion: 'pendiente' as const,
  },
];

const pestanas = [
  { texto: 'Mi cobro', Icono: BellRing, ruta: '/pedidos' },
  { texto: 'Mi QR', Icono: QrCode, ruta: '/especialista/qr' },
  { texto: 'Mi panel', Icono: LayoutDashboard, ruta: '/especialista/panel' },
];

function QrPresentacion() {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/profesionistas/${especialista.slug}`, { width: 480, margin: 1 }).then(setQr);
  }, []);
  return (
    <div className="rounded-3xl border-2 border-cobalt p-5 text-center">
      <h3 className="font-display text-headline-sm text-ink">{especialista.nombre_negocio}</h3>
      <p className="text-body-sm text-ink-soft">{especialista.especialidad}</p>
      <div className="mx-auto mt-4 grid aspect-square w-full max-w-[220px] place-items-center">
        {qr && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt={`Código QR del perfil de ${especialista.nombre_negocio}`} width={220} height={220} className="h-full w-full" />
        )}
      </div>
      <p className="mt-3 text-body-md text-ink">Escanéalo para ver mis trabajos y pedir cotización.</p>
    </div>
  );
}

/** Con cobro real, la línea de tiempo solo marca el anticipo cuando Pey lo confirma. */
function hitosDe(cobro: ControlCobro) {
  if (!cobro.activo) return hitos;
  const pagado = cobro.estado === 'pagado';
  const aceptado = aceptadoAntesDePagar(cobro);
  return hitos.map((h) =>
    h.id === 'oferta'
      ? { ...h, fecha: aceptado ? horaDe(aceptado) : undefined }
      : h.id === 'anticipo'
      ? {
          ...h,
          descripcion: `Cobro real de prueba: ${mxnExacto(MONTO_REAL)}`,
          fecha: pagado ? horaDe(cobro.pagadoEn) : undefined,
          situacion: pagado ? ('hecho' as const) : ('actual' as const),
          estado: pagado ? ('pagado' as const) : ('pendiente' as const),
        }
      : h.id === 'fabricacion' && !pagado
        ? { ...h, situacion: 'pendiente' as const, estado: undefined }
        : h,
  );
}

function EscenaCobrar({ momento, ir, cobro }: PropsEscena) {
  const pagado = !cobro.activo || cobro.estado === 'pagado';
  const cobrado = pagado ? (cobro.activo ? MONTO_REAL : anticipo.monto) : 0;
  // La historia da por hecho el anticipo completo; la prueba real mueve solo $1.00.
  const abonado = pagado ? anticipo.monto : 0;
  const porCobrar = oferta.monto_total - abonado;
  return (
    <Pantalla
      key={momento}
      ruta={pestanas[momento].ruta}
      pie={
        <nav aria-label="Menú del taller" className="-my-1 grid grid-cols-3 gap-1">
          {pestanas.map(({ texto, Icono }, i) => (
            <button
              key={texto}
              type="button"
              aria-current={momento === i ? 'page' : undefined}
              onClick={() => ir(i)}
              className={cn(
                'flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl text-label-sm',
                momento === i ? 'bg-cobalt-50 text-cobalt' : 'text-ink-soft',
                i === momento + 1 && toca,
              )}
            >
              <Icono className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              {texto}
            </button>
          ))}
        </nav>
      }
    >
      {momento === 0 && (
        <>
          {pagado ? (
            <div key="cayo" role="status" className="animate-entra rounded-2xl bg-acento p-4 text-white">
              <p className="flex items-center gap-2 text-label-lg">
                <BellRing className="h-5 w-5" aria-hidden />
                Cayó tu pago
              </p>
              <p className="num mt-1 font-display text-display-lg-mobile">{mxnExacto(cobrado)}</p>
              <p className="text-body-sm">
                {cobro.activo ? 'Cobro real de prueba, en la cuenta ligada a Pey' : `${cliente.nombre} · ${anticipo.nombre}`}
              </p>
            </div>
          ) : (
            <div key="espera" role="status" className="rounded-2xl border border-line-strong p-4">
              <p className="flex items-center gap-2 text-label-lg text-ink">
                <Clock3 className="h-5 w-5" aria-hidden />
                Esperando el pago
              </p>
              <p className="mt-1 text-body-sm text-ink-soft">
                {cobro.estado === 'esperando'
                  ? `Cobro real de prueba de ${mxnExacto(MONTO_REAL)}. Esta pantalla cambia sola cuando Pey lo confirme.`
                  : 'El cobro real todavía no se ha hecho. Regresa a la escena 4.'}
              </p>
            </div>
          )}
          <h3 className="mb-3 mt-5 font-display text-title-lg text-ink">{trabajo}</h3>
          <Timeline hitos={hitosDe(cobro)} />
        </>
      )}
      {momento === 1 && <QrPresentacion />}
      {momento === 2 && (
        <>
          <h3 className="font-display text-headline-sm text-ink">{especialista.nombre_negocio}</h3>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-acento-50 p-3">
              <dt className="text-label-sm text-ink-soft">Ya cobrado</dt>
              <dd className="num font-display text-headline-sm text-acento">{mxn(abonado)}</dd>
            </div>
            <div className="rounded-2xl bg-cobalt-50 p-3">
              <dt className="text-label-sm text-ink-soft">Por cobrar</dt>
              <dd className="num font-display text-headline-sm text-cobalt">{mxn(porCobrar)}</dd>
            </div>
          </dl>
          <div className="mt-4 rounded-2xl border border-line p-4">
            <p className="font-display text-title-lg text-ink">{trabajo}</p>
            <p className="text-body-sm text-ink-soft">
              {cliente.nombre} · {cliente.colonia}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-cantera" aria-hidden>
              <div className="h-full bg-acento" style={{ width: `${(abonado / oferta.monto_total) * 100}%` }} />
            </div>
            <p className="num mt-2 text-body-sm text-ink">
              {mxn(abonado)} de {mxn(oferta.monto_total)}
            </p>
            <p className="mt-2 text-label-md text-cobalt">
              {pagado ? 'Sigue: subir las fotos de la fabricación' : 'Sigue: recibir el anticipo'}
            </p>
          </div>
          <p className="mt-3 text-body-sm text-ink-soft">
            {cobro.activo
              ? `Montos de la historia. El cobro real de esta prueba es de ${mxnExacto(MONTO_REAL)}.`
              : 'Comisión de Tramo en este cobro: $0.'}
          </p>
        </>
      )}
    </Pantalla>
  );
}

export const PANTALLAS = [EscenaBuscar, EscenaPedir, EscenaOfertar, EscenaPagar, EscenaCobrar];
