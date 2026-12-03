'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Star } from 'lucide-react';
import { mxn } from '@/lib/format';
import { cobradoDe, ENLACE, etapaActual, totalDe, totalOferta, type Pedido } from './estado';
import {
  Aviso,
  campo,
  Estrellas,
  Foto,
  ListaEtapas,
  PedirCambios,
  principal,
  secundario,
  SelectorFotos,
  TarjetaPedido,
  Titulo,
  Vacio,
  Volver,
  type Props,
} from './piezas';

const etiqueta = 'block text-[12px] font-bold text-ink-soft';

function Mensaje({ s, d }: Props) {
  if (!s.invitado || !s.perfil) {
    return <Vacio titulo="Todavía no te han invitado" texto="El especialista primero debe registrarse y mandarte su enlace." />;
  }
  return (
    <div className="flex flex-col gap-3">
      <Titulo sub="Así le llega al cliente">Mensaje de WhatsApp</Titulo>
      <div className="rounded-2xl rounded-tl-sm bg-acento-50 p-3 text-[14px] text-ink">
        <p className="text-[12px] font-bold text-acento">{s.perfil.negocio}</p>
        <p className="mt-1 break-words">
          Hola, aquí puedes ver mis trabajos y pedirme tu cotización: <span className="break-all font-bold text-cobalt">{ENLACE}</span>
        </p>
      </div>
      <button type="button" data-guia="solicitar" className={principal} onClick={() => d({ tipo: 'abrirEnlace' })}>
        Abrir el enlace
      </button>
    </div>
  );
}

function pedir(s: Props['s'], d: Props['d'], servicio: string | null) {
  d({ tipo: 'irC', vista: s.cliente ? 'solicitar' : 'cuenta', servicio });
}

function Perfil({ s, d }: Props) {
  const p = s.perfil;
  if (!p || !s.abrioEnlace) return <Mensaje s={s} d={d} />;
  const promedio = p.resenas.length ? p.resenas.reduce((a, r) => a + r.estrellas, 0) / p.resenas.length : 0;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-cobalt font-display text-[20px] font-extrabold text-white">
          {p.negocio.slice(0, 1)}
        </span>
        <Titulo sub={`${p.nombre} · ${p.anios} años en ${p.oficio.toLowerCase()}`}>{p.negocio}</Titulo>
      </div>
      <p className="flex items-center gap-1 text-[12px] text-ink-soft">
        <MapPin className="h-4 w-4 flex-none" aria-hidden /> {p.zona}
      </p>
      <p className="text-[13px] text-ink">{p.descripcion}</p>

      <h3 className="mt-2 text-[13px] font-bold text-ink">Servicios</h3>
      {s.servicios.map((x) => (
        <button
          key={x.id}
          type="button"
          onClick={() => d({ tipo: 'irC', vista: 'servicio', servicio: x.id })}
          className="flex w-full gap-3 rounded-xl border border-line p-2 text-left hover:border-cobalt-300"
        >
          <span className="w-20 flex-none">
            <Foto src={x.fotos[0]} />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold leading-snug text-ink">{x.titulo}</span>
            <span className="num block text-[12px] text-ink-soft">Desde {mxn(Math.min(...x.paquetes.map((q) => q.precio)))}</span>
          </span>
        </button>
      ))}

      <h3 className="mt-2 text-[13px] font-bold text-ink">Trabajos que ha hecho ({p.trabajos.length})</h3>
      <div className="grid grid-cols-2 gap-2">
        {p.trabajos.map((t) => (
          <figure key={t.id} className="min-w-0">
            <Foto src={t.foto} />
            <figcaption className="mt-1 text-[12px] font-bold leading-snug text-ink">
              {t.titulo}
              <span className="block font-normal text-ink-faint">{t.descripcion}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <h3 className="mt-2 flex flex-wrap items-center gap-2 text-[13px] font-bold text-ink">
        Opiniones {promedio > 0 && <span className="num">{promedio.toFixed(1)}</span>}
      </h3>
      {p.resenas.length === 0 ? (
        <p className="text-[12px] text-ink-faint">Todavía no tiene opiniones.</p>
      ) : (
        <>
          <p className="text-[11px] text-ink-faint">Opiniones de ejemplo, inventadas para el demo.</p>
          {p.resenas.map((r, i) => (
            <blockquote key={i} className="border-b border-line pb-2">
              <Estrellas n={r.estrellas} />
              <p className="text-[13px] text-ink">{r.texto}</p>
              <cite className="text-[11px] not-italic text-ink-faint">{r.cliente}</cite>
            </blockquote>
          ))}
        </>
      )}

      <button type="button" data-guia="solicitar" className={principal} onClick={() => pedir(s, d, null)}>
        Pedir cotización
      </button>
    </div>
  );
}

function Servicio({ s, d }: Props) {
  const x = s.servicios.find((q) => q.id === s.servicioId);
  if (!x) return <Perfil s={s} d={d} />;
  return (
    <div className="flex flex-col gap-3">
      <Volver onClick={() => d({ tipo: 'irC', vista: 'perfil' })} texto="Perfil" />
      <div className="flex snap-x gap-2 overflow-x-auto" tabIndex={0} aria-label="Fotos del servicio">
        {x.fotos.map((f) => (
          <span key={f} className="w-[85%] flex-none snap-start">
            <Foto src={f} />
          </span>
        ))}
      </div>
      <Titulo sub={x.categoria}>{x.titulo}</Titulo>
      <p className="text-[13px] text-ink">{x.descripcion}</p>
      <p className="text-[12px] font-bold text-ink-soft">Materiales</p>
      <ul className="flex flex-wrap gap-1">
        {x.materiales.map((m) => (
          <li key={m} className="rounded-md bg-cantera px-2 py-1 text-[12px] text-ink">
            {m}
          </li>
        ))}
      </ul>
      {x.paquetes.map((q) => (
        <div key={q.nombre} className="rounded-xl border border-line p-3">
          <p className="flex justify-between gap-2 text-[14px] font-bold text-ink">
            {q.nombre} <span className="num">{mxn(q.precio)} aprox.</span>
          </p>
          <p className="text-[12px] text-ink-soft">{q.incluye}</p>
          <p className="text-[12px] text-ink-faint">Entrega en {q.dias} días</p>
        </div>
      ))}
      {x.aMedida && <Aviso>También hace ofertas personalizadas: el precio final depende de tus medidas.</Aviso>}
      <button type="button" data-guia="solicitar" className={principal} onClick={() => pedir(s, d, x.id)}>
        Pedir mi oferta
      </button>
    </div>
  );
}

function Cuenta({ d }: Props) {
  const [f, setF] = useState({ nombre: 'Laura Méndez', telefono: '55 0000 0000', colonia: 'Del Valle' });
  const listo = f.nombre.trim() && f.telefono.trim() && f.colonia.trim();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (listo) d({ tipo: 'cuenta', cliente: f });
      }}
    >
      <Volver onClick={() => d({ tipo: 'irC', vista: 'perfil' })} />
      <Titulo sub="Solo para guardar tus pedidos. Es una simulación.">Crea tu cuenta</Titulo>
      <label className={etiqueta}>
        Tu nombre
        <input className={campo} value={f.nombre} maxLength={40} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
      </label>
      <label className={etiqueta}>
        Teléfono
        <input className={campo} inputMode="tel" value={f.telefono} maxLength={16} onChange={(e) => setF({ ...f, telefono: e.target.value })} />
      </label>
      <label className={etiqueta}>
        Colonia
        <input className={campo} value={f.colonia} maxLength={30} onChange={(e) => setF({ ...f, colonia: e.target.value })} />
      </label>
      <button type="submit" data-guia="solicitar" className={principal} disabled={!listo}>
        Continuar
      </button>
    </form>
  );
}

function Solicitar({ s, d }: Props) {
  const x = s.servicios.find((q) => q.id === s.servicioId);
  const [titulo, setTitulo] = useState(x?.titulo ?? 'Portón para mi cochera');
  const [detalle, setDetalle] = useState('Quiero cambiar el portón viejo por uno corredizo.');
  const [medidas, setMedidas] = useState('3.5 m de ancho por 2.2 m de alto');
  const [fotos, setFotos] = useState(['dib:porton']);
  const listo = titulo.trim() && detalle.trim();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (listo) d({ tipo: 'solicitar', titulo: titulo.trim(), detalle: detalle.trim(), medidas: medidas.trim() || 'Por confirmar', fotos });
      }}
    >
      <Volver onClick={() => d({ tipo: 'irC', vista: 'perfil' })} />
      <Titulo sub={`Para ${s.perfil?.negocio}`}>Pide tu cotización</Titulo>
      <label className={etiqueta}>
        ¿Qué necesitas?
        <input className={campo} value={titulo} maxLength={60} onChange={(e) => setTitulo(e.target.value)} />
      </label>
      <label className={etiqueta}>
        Cuéntale los detalles
        <textarea className={campo} rows={3} maxLength={200} value={detalle} onChange={(e) => setDetalle(e.target.value)} />
      </label>
      <label className={etiqueta}>
        Medidas aproximadas
        <input className={campo} value={medidas} maxLength={60} onChange={(e) => setMedidas(e.target.value)} />
      </label>
      <SelectorFotos etiqueta="Fotos del lugar" fotos={fotos} onChange={setFotos} />
      <button type="submit" data-guia="solicitar" className={principal} disabled={!listo}>
        Enviar solicitud
      </button>
    </form>
  );
}

function Calificar({ p, d }: { p: Pedido; d: Props['d'] }) {
  const [estrellas, setEstrellas] = useState(5);
  const [texto, setTexto] = useState('Cumplió con lo que dijo y me mantuvo al tanto.');
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
      <p className="text-[14px] font-bold text-ink">¿Cómo te fue?</p>
      <div role="group" aria-label="Calificación" className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} estrellas`} aria-pressed={estrellas === n} onClick={() => setEstrellas(n)} className="grid h-11 w-11 place-items-center">
            <Star className={`h-7 w-7 ${n <= estrellas ? 'fill-cobalt text-cobalt' : 'text-line-strong'}`} aria-hidden />
          </button>
        ))}
      </div>
      <label className={etiqueta}>
        Tu opinión
        <textarea className={campo} rows={2} maxLength={150} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      <button type="button" data-guia="calificar" className={principal} onClick={() => d({ tipo: 'calificar', id: p.id, estrellas, texto: texto.trim() })}>
        Publicar opinión
      </button>
    </div>
  );
}

function MisPedidos({ s, d }: Props) {
  const mios = s.pedidos.filter((p) => p.cliente === s.cliente?.nombre);
  return (
    <div className="flex flex-col gap-3">
      <Titulo sub={s.cliente?.nombre}>Mis pedidos</Titulo>
      {mios.length === 0 && <Vacio titulo="Todavía no pides nada" texto="Tus cotizaciones aparecerán aquí." />}
      {mios.map((p) => (
        <TarjetaPedido key={p.id} p={p} quien={s.perfil?.negocio ?? ''} onClick={() => d({ tipo: 'irC', vista: 'pedido', pedido: p.id })} />
      ))}
    </div>
  );
}

function VerPedido({ s, d }: Props) {
  const p = s.pedidos.find((x) => x.id === s.pedidoId && x.cliente === s.cliente?.nombre);
  if (!p) return <MisPedidos s={s} d={d} />;
  const i = etapaActual(p);
  const e = p.estado === 'aceptada' ? p.etapas[i] : undefined;
  const o = p.oferta;

  return (
    <div className="flex flex-col gap-3">
      <Volver onClick={() => d({ tipo: 'irC', vista: 'pedidos' })} texto="Mis pedidos" />
      <Titulo sub={`Con ${s.perfil?.negocio}`}>{p.titulo}</Titulo>

      {p.estado === 'solicitada' && (
        <Aviso>{p.ajuste ? 'Pediste un ajuste. Espera la nueva oferta.' : 'Solicitud enviada. El especialista te mandará su oferta.'}</Aviso>
      )}

      {p.estado === 'ofertada' && o && (
        <>
          <div className="rounded-xl border border-line p-3 text-[13px] text-ink">
            <p className="text-[12px] font-bold text-ink-soft">Tu oferta personalizada</p>
            {o.materiales.map((m, k) => (
              <p key={k} className="flex justify-between gap-2">
                {m.nombre} <span className="num">{mxn(m.costo)}</span>
              </p>
            ))}
            <p className="flex justify-between gap-2">
              Mano de obra <span className="num">{mxn(o.manoDeObra)}</span>
            </p>
            <p className="mt-2 flex justify-between border-t border-ink pt-2 text-[15px] font-bold">
              Total <span className="num">{mxn(totalOferta(o))}</span>
            </p>
            <p className="mt-2 text-[12px] text-ink-soft">
              Entrega en {o.dias} días. {o.nota}
            </p>
          </div>
          <p className="text-[12px] font-bold text-ink-soft">Pagas en tres momentos</p>
          <ListaEtapas p={p} />
          <button type="button" data-guia="aceptar" className={principal} onClick={() => d({ tipo: 'aceptar', id: p.id })}>
            Aceptar oferta
          </button>
          <PedirCambios boton="Pedir un ajuste" ejemplo="¿Se puede hacer con lámina más gruesa?" onEnviar={(texto) => d({ tipo: 'ajustar', id: p.id, texto })} />
        </>
      )}

      {p.estado === 'aceptada' && (
        <>
          <p className="num text-[13px] text-ink-soft">
            Has pagado <strong className="text-acento">{mxn(cobradoDe(p))}</strong> de {mxn(totalDe(p))}
          </p>
          <ListaEtapas p={p} />
        </>
      )}

      {e?.estado === 'por_pagar' && (
        <button type="button" data-guia={i === 0 ? 'anticipo' : i === 1 ? 'aprobar' : 'final'} className={principal} onClick={() => d({ tipo: 'cobrar', id: p.id, etapa: i })}>
          Pagar {mxn(e.monto)} con CoDi
        </button>
      )}
      {e?.estado === 'en_obra' && <Aviso>{e.cambios ? 'Pediste cambios. Espera las fotos nuevas.' : 'El especialista está trabajando. Te mandará fotos.'}</Aviso>}
      {e?.estado === 'revision' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            {e.fotos.map((f) => (
              <Foto key={f} src={f} />
            ))}
          </div>
          {e.nota && <Aviso>“{e.nota}”</Aviso>}
          <button type="button" data-guia={i === 1 ? 'aprobar' : 'final'} className={principal} onClick={() => d({ tipo: 'aprobar', id: p.id, etapa: i })}>
            Aprobar y pagar {mxn(e.monto)}
          </button>
          <PedirCambios boton="Pedir cambios" ejemplo="Falta retocar la pintura de abajo." onEnviar={(texto) => d({ tipo: 'cambios', id: p.id, etapa: i, texto })} />
        </>
      )}

      {p.estado === 'aceptada' && i === -1 && !p.calificacion && <Calificar p={p} d={d} />}
      {p.calificacion && (
        <div className="rounded-xl border-2 border-acento p-3">
          <p className="text-[13px] font-bold text-acento">Trabajo terminado. Gracias por tu opinión.</p>
          <Estrellas n={p.calificacion.estrellas} />
          <button type="button" className={`${secundario} mt-2`} onClick={() => d({ tipo: 'irC', vista: 'perfil' })}>
            Ver el perfil actualizado
          </button>
        </div>
      )}
    </div>
  );
}

/** Hoja de cobro. El código es un dibujo, no un cobro real. */
export function Cobro({ s, d }: Props) {
  const p = s.pedidos.find((x) => x.id === s.cobrando?.id);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => boton.current?.focus({ preventScroll: true }), []);
  if (!p || !s.cobrando) return null;
  const e = p.etapas[s.cobrando.etapa];

  return (
    <div className="fixed inset-0 z-40 flex animate-aparece items-end justify-center bg-ink/50 lg:absolute">
      <div
        role="dialog"
        aria-label="Cobro con CoDi (simulado)"
        onKeyDown={(ev) => ev.key === 'Escape' && d({ tipo: 'cerrarCobro' })}
        className="max-h-full w-full max-w-md animate-hoja-sube overflow-y-auto rounded-t-3xl bg-white p-4 text-center"
      >
        <p className="text-[12px] font-bold text-ink-soft">Cobro CoDi simulado</p>
        <p className="num font-display text-[30px] font-extrabold text-ink">{mxn(e.monto)}</p>
        <p className="text-[12px] text-ink-soft">
          {e.nombre} · {s.perfil?.negocio}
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
        <button ref={boton} type="button" data-guia="confirmar" className={principal} onClick={() => d({ tipo: 'pagado' })}>
          Simular pago desde el banco
        </button>
        <button type="button" className="min-h-[44px] w-full text-[13px] font-bold text-ink-soft" onClick={() => d({ tipo: 'cerrarCobro' })}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function VistaCliente({ s, d }: Props) {
  const vistas = {
    mensaje: Mensaje,
    perfil: Perfil,
    servicio: Servicio,
    cuenta: Cuenta,
    solicitar: Solicitar,
    pedidos: MisPedidos,
    pedido: VerPedido,
  };
  const Vista = vistas[s.vistaC];
  return <Vista s={s} d={d} />;
}
