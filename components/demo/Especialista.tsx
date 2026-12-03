'use client';

import { useEffect, useState } from 'react';
import { MapPin, MessageCircle, Plus, Trash2 } from 'lucide-react';
import QRCode from 'qrcode';
import { mxn } from '@/lib/format';
import {
  cobradoDe,
  ENLACE,
  etapaActual,
  etapasDe,
  totalDe,
  totalOferta,
  type Pedido,
} from './estado';
import {
  Aviso,
  campo,
  Estrellas,
  Foto,
  ListaEtapas,
  Pasos,
  principal,
  secundario,
  SelectorFotos,
  TarjetaPedido,
  Titulo,
  Vacio,
  Volver,
  type Props,
} from './piezas';

const digitos = (v: string) => v.replace(/\D/g, '').slice(0, 6);
const etiqueta = 'block text-[12px] font-bold text-ink-soft';

// ---------- Registro ----------

function Registro({ d }: Props) {
  const [paso, setPaso] = useState(0);
  const [f, setF] = useState({
    nombre: 'Rubén Hernández',
    telefono: '55 0000 0000',
    negocio: 'Herrería Hernández',
    oficio: 'Herrería',
    zona: 'Benito Juárez, CDMX',
    anios: '14',
    descripcion: 'Portones, rejas y barandales a la medida. Mido, fabrico en mi taller e instalo.',
  });
  const pon = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const listo = [
    f.nombre.trim() && f.telefono.trim(),
    f.negocio.trim() && f.zona.trim(),
    f.descripcion.trim(),
  ][paso];

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!listo) return;
        if (paso < 2) return setPaso(paso + 1);
        d({ tipo: 'registrar', perfil: { ...f, anios: Number(f.anios) || 0 } });
      }}
    >
      <Titulo sub="Es una simulación: no se crea ninguna cuenta real.">Registra tu taller</Titulo>
      <Pasos actual={paso} nombres={['Tus datos', 'Tu negocio', 'Preséntate']} />

      {paso === 0 && (
        <>
          <label className={etiqueta}>
            Tu nombre
            <input className={campo} value={f.nombre} maxLength={40} onChange={pon('nombre')} />
          </label>
          <label className={etiqueta}>
            Teléfono con WhatsApp
            <input className={campo} inputMode="tel" value={f.telefono} maxLength={16} onChange={pon('telefono')} />
          </label>
          <Aviso>En la app real aquí llega un código por mensaje para confirmar el teléfono. En el demo se salta.</Aviso>
        </>
      )}
      {paso === 1 && (
        <>
          <label className={etiqueta}>
            Nombre del negocio
            <input className={campo} value={f.negocio} maxLength={40} onChange={pon('negocio')} />
          </label>
          <label className={etiqueta}>
            Oficio
            <select className={campo} value={f.oficio} onChange={pon('oficio')}>
              {['Herrería', 'Carpintería', 'Electricidad', 'Plomería'].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className={etiqueta}>
            Zona donde trabajas
            <input className={campo} value={f.zona} maxLength={40} onChange={pon('zona')} />
          </label>
        </>
      )}
      {paso === 2 && (
        <>
          <label className={etiqueta}>
            Años de experiencia
            <input className={campo} inputMode="numeric" value={f.anios} onChange={(e) => setF({ ...f, anios: digitos(e.target.value).slice(0, 2) })} />
          </label>
          <label className={etiqueta}>
            Qué haces y cómo trabajas
            <textarea className={campo} rows={4} maxLength={220} value={f.descripcion} onChange={pon('descripcion')} />
          </label>
        </>
      )}

      <button type="submit" data-guia="registro" className={principal} disabled={!listo}>
        {paso < 2 ? 'Continuar' : 'Crear mi cuenta'}
      </button>
      {paso > 0 && <Volver onClick={() => setPaso(paso - 1)} />}
    </form>
  );
}

// ---------- Inicio y pedidos ----------

const teToca = (p: Pedido) => {
  if (p.estado === 'solicitada') return true;
  return p.estado === 'aceptada' && p.etapas[etapaActual(p)]?.estado === 'en_obra';
};

function Inicio({ s, d }: Props) {
  const perfil = s.perfil!;
  const cobrado = s.pedidos.reduce((a, p) => a + cobradoDe(p), 0);
  const porCobrar = s.pedidos.reduce((a, p) => a + (p.estado === 'aceptada' ? totalDe(p) - cobradoDe(p) : 0), 0);
  const pendientes = s.pedidos.filter(teToca);
  const falta = !perfil.trabajos.length
    ? (['Agrega un trabajo que ya hiciste', 'nuevoTrabajo', 'portafolio'] as const)
    : !s.servicios.length
      ? (['Publica tu primer servicio', 'nuevoServicio', 'servicio'] as const)
      : !s.invitado
        ? (['Invita a tu primer cliente', 'invitar', 'invitar'] as const)
        : null;

  return (
    <div className="flex flex-col gap-4">
      <Titulo sub={`${perfil.oficio} · ${perfil.zona}`}>{perfil.negocio}</Titulo>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-acento p-3 text-white">
          <span className="block text-[11px] font-semibold opacity-90">Cobrado</span>
          <span className="num font-display text-[20px] font-extrabold">{mxn(cobrado)}</span>
        </div>
        <div className="rounded-xl border border-line p-3">
          <span className="block text-[11px] font-semibold text-ink-faint">Por cobrar</span>
          <span className="num font-display text-[20px] font-extrabold text-ink">{mxn(porCobrar)}</span>
        </div>
      </div>
      {falta && (
        <button type="button" data-guia={falta[2]} className={principal} onClick={() => d({ tipo: 'irE', vista: falta[1] })}>
          {falta[0]}
        </button>
      )}
      <button type="button" className={secundario} onClick={() => d({ tipo: 'irE', vista: 'invitar' })}>
        <MessageCircle className="h-4 w-4" aria-hidden /> Invitar a un cliente
      </button>
      <h3 className="text-[13px] font-bold text-ink">Te toca a ti</h3>
      {pendientes.length === 0 ? (
        <Vacio titulo="Nada pendiente" texto="Aquí aparecen las solicitudes y los avances que debes mandar." />
      ) : (
        pendientes.map((p) => (
          <TarjetaPedido key={p.id} p={p} quien={`${p.cliente} · ${p.colonia}`} onClick={() => d({ tipo: 'irE', vista: 'pedido', pedido: p.id })} />
        ))
      )}
    </div>
  );
}

function Pedidos({ s, d }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Titulo sub="Solicitudes y trabajos en curso">Pedidos</Titulo>
      {s.pedidos.length === 0 && <Vacio titulo="Todavía no hay pedidos" texto="Cuando un cliente pida cotización, aparecerá aquí." />}
      {s.pedidos.map((p) => (
        <TarjetaPedido key={p.id} p={p} quien={`${p.cliente} · ${p.colonia}`} onClick={() => d({ tipo: 'irE', vista: 'pedido', pedido: p.id })} />
      ))}
    </div>
  );
}

// ---------- Perfil y portafolio ----------

function MiPerfil({ s, d }: Props) {
  const p = s.perfil!;
  return (
    <div className="flex flex-col gap-3">
      <Titulo sub={`${p.nombre} · ${p.anios} años de experiencia`}>{p.negocio}</Titulo>
      <p className="flex items-center gap-1 text-[12px] text-ink-soft">
        <MapPin className="h-4 w-4 flex-none" aria-hidden /> {p.zona}
      </p>
      <p className="text-[13px] text-ink">{p.descripcion}</p>
      <h3 className="mt-2 text-[13px] font-bold text-ink">Trabajos que he hecho ({p.trabajos.length})</h3>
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
      <button type="button" data-guia="portafolio" className={secundario} onClick={() => d({ tipo: 'irE', vista: 'nuevoTrabajo' })}>
        <Plus className="h-4 w-4" aria-hidden /> Agregar trabajo
      </button>
    </div>
  );
}

function NuevoTrabajo({ d }: Props) {
  const [titulo, setTitulo] = useState('Portón corredizo');
  const [descripcion, setDescripcion] = useState('Acero calibre 18, 4 metros de ancho');
  const [fotos, setFotos] = useState(['dib:porton']);
  const listo = titulo.trim() && fotos.length;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (listo) d({ tipo: 'trabajoHecho', trabajo: { titulo: titulo.trim(), descripcion: descripcion.trim(), foto: fotos[0] } });
      }}
    >
      <Volver onClick={() => d({ tipo: 'irE', vista: 'perfil' })} />
      <Titulo sub="Así los clientes ven lo que sabes hacer.">Un trabajo que ya hiciste</Titulo>
      <SelectorFotos etiqueta="Foto del trabajo" fotos={fotos} onChange={setFotos} />
      <label className={etiqueta}>
        Nombre del trabajo
        <input className={campo} value={titulo} maxLength={40} onChange={(e) => setTitulo(e.target.value)} />
      </label>
      <label className={etiqueta}>
        Detalle
        <input className={campo} value={descripcion} maxLength={80} onChange={(e) => setDescripcion(e.target.value)} />
      </label>
      <button type="submit" data-guia="portafolio" className={principal} disabled={!listo}>
        Guardar en mi perfil
      </button>
    </form>
  );
}

// ---------- Servicios ----------

function Servicios({ s, d }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Titulo sub="Lo que los clientes pueden pedirte">Mis servicios</Titulo>
      {s.servicios.length === 0 && <Vacio titulo="No has publicado nada" texto="Publica un servicio con fotos y precios aproximados." />}
      {s.servicios.map((x) => (
        <article key={x.id} className="overflow-hidden rounded-xl border border-line">
          <Foto src={x.fotos[0]} className="!rounded-none" />
          <div className="p-3">
            <h3 className="text-[14px] font-bold text-ink">{x.titulo}</h3>
            <p className="num text-[13px] text-ink-soft">Desde {mxn(Math.min(...x.paquetes.map((p) => p.precio)))}</p>
            <p className="mt-1 text-[12px] font-semibold text-acento">Publicado</p>
          </div>
        </article>
      ))}
      <button type="button" data-guia="servicio" className={principal} onClick={() => d({ tipo: 'irE', vista: 'nuevoServicio' })}>
        <Plus className="h-5 w-5" aria-hidden /> Publicar servicio
      </button>
    </div>
  );
}

function NuevoServicio({ s, d }: Props) {
  const [paso, setPaso] = useState(0);
  const [titulo, setTitulo] = useState('Portón de herrería a la medida');
  const [descripcion, setDescripcion] = useState('Tomo medidas en tu casa, fabrico el portón en mi taller y lo instalo.');
  const [fotos, setFotos] = useState(['dib:porton', 'dib:puerta']);
  const [materiales, setMateriales] = useState(['Tubular calibre 18', 'Lámina', 'Pintura anticorrosiva']);
  const [material, setMaterial] = useState('');
  const [paquetes, setPaquetes] = useState([
    { nombre: 'Sencillo', precio: '9500', dias: '10', incluye: 'Portón abatible de barrotes, pintado e instalado.' },
    { nombre: 'Completo', precio: '14500', dias: '15', incluye: 'Portón corredizo con lámina, chapa e instalación.' },
  ]);
  const [aMedida, setAMedida] = useState(true);
  const categoria = s.perfil!.oficio;

  const listo = [
    titulo.trim() && descripcion.trim(),
    fotos.length > 0,
    materiales.length > 0,
    paquetes.every((p) => Number(p.precio) > 0 && Number(p.dias) > 0 && p.incluye.trim()),
    true,
  ][paso];
  const agregar = () => {
    const m = material.trim();
    if (m && !materiales.includes(m)) setMateriales([...materiales, m]);
    setMaterial('');
  };
  const cambia = (i: number, cambio: Partial<(typeof paquetes)[number]>) =>
    setPaquetes(paquetes.map((p, j) => (j === i ? { ...p, ...cambio } : p)));

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!listo) return;
        if (paso < 4) return setPaso(paso + 1);
        d({
          tipo: 'publicar',
          servicio: {
            titulo: titulo.trim(),
            categoria,
            descripcion: descripcion.trim(),
            fotos,
            materiales,
            paquetes: paquetes.map((p) => ({ ...p, precio: Number(p.precio), dias: Number(p.dias) })),
            aMedida,
          },
        });
      }}
    >
      <Volver onClick={() => (paso ? setPaso(paso - 1) : d({ tipo: 'irE', vista: 'servicios' }))} />
      <Titulo>Publicar un servicio</Titulo>
      <Pasos actual={paso} nombres={['Descripción', 'Fotos', 'Materiales', 'Precios', 'Revisar']} />

      {paso === 0 && (
        <>
          <label className={etiqueta}>
            Título del servicio
            <input className={campo} value={titulo} maxLength={60} onChange={(e) => setTitulo(e.target.value)} />
          </label>
          <p className="text-[12px] text-ink-soft">
            Categoría: <strong className="text-ink">{categoria}</strong>
          </p>
          <label className={etiqueta}>
            Qué incluye y cómo lo haces
            <textarea className={campo} rows={4} maxLength={250} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
          </label>
        </>
      )}
      {paso === 1 && <SelectorFotos etiqueta="Fotos del servicio (hasta 6)" fotos={fotos} onChange={setFotos} />}
      {paso === 2 && (
        <>
          <p className="text-[12px] font-bold text-ink-soft">Materiales que usas</p>
          <ul className="flex flex-wrap gap-2">
            {materiales.map((m) => (
              <li key={m}>
                <button
                  type="button"
                  aria-label={`Quitar ${m}`}
                  onClick={() => setMateriales(materiales.filter((x) => x !== m))}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cobalt-50 px-3 text-left text-[13px] font-semibold text-cobalt-900"
                >
                  {m} <Trash2 className="h-3.5 w-3.5 flex-none" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-end gap-2">
            <label className={`${etiqueta} min-w-0 flex-1`}>
              Agregar otro
              <input
                className={campo}
                value={material}
                maxLength={40}
                placeholder="Ej. chapa"
                onChange={(e) => setMaterial(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    agregar();
                  }
                }}
              />
            </label>
            <button type="button" aria-label="Agregar material" onClick={agregar} className="grid h-11 w-11 flex-none place-items-center rounded-lg border border-line-strong">
              <Plus className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </>
      )}
      {paso === 3 && (
        <>
          {paquetes.map((p, i) => (
            <fieldset key={i} className="rounded-xl border border-line p-3">
              <legend className="px-1 text-[13px] font-bold text-ink">Paquete {p.nombre.toLowerCase()}</legend>
              <div className="grid grid-cols-2 gap-2">
                <label className={etiqueta}>
                  Precio aprox. ($)
                  <input className={campo} inputMode="numeric" value={p.precio} onChange={(e) => cambia(i, { precio: digitos(e.target.value) })} />
                </label>
                <label className={etiqueta}>
                  Días
                  <input className={campo} inputMode="numeric" value={p.dias} onChange={(e) => cambia(i, { dias: digitos(e.target.value).slice(0, 3) })} />
                </label>
              </div>
              <label className={`${etiqueta} mt-2`}>
                Qué incluye
                <textarea className={campo} rows={2} maxLength={120} value={p.incluye} onChange={(e) => cambia(i, { incluye: e.target.value })} />
              </label>
            </fieldset>
          ))}
          <label className="flex min-h-[44px] items-center gap-3 text-[13px] font-bold text-ink">
            <input type="checkbox" className="h-5 w-5 flex-none accent-cobalt" checked={aMedida} onChange={(e) => setAMedida(e.target.checked)} />
            También hago ofertas personalizadas
          </label>
        </>
      )}
      {paso === 4 && (
        <div className="overflow-hidden rounded-xl border border-line">
          <Foto src={fotos[0]} className="!rounded-none" />
          <div className="p-3 text-[13px] text-ink">
            <p className="font-bold">{titulo}</p>
            <p className="mt-1 text-ink-soft">{descripcion}</p>
            <p className="mt-2 text-[12px] text-ink-soft">Materiales: {materiales.join(', ')}</p>
            {paquetes.map((p) => (
              <p key={p.nombre} className="num mt-1 flex justify-between gap-2">
                <span>
                  {p.nombre} · {p.dias} días
                </span>
                <strong>{mxn(Number(p.precio))}</strong>
              </p>
            ))}
          </div>
        </div>
      )}

      <button type="submit" data-guia="servicio" className={principal} disabled={!listo}>
        {paso < 4 ? 'Continuar' : 'Publicar servicio'}
      </button>
    </form>
  );
}

// ---------- Invitar ----------

function Invitar({ s, d }: Props) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(`https://${ENLACE}`, { margin: 1, width: 240 }).then(setQr);
  }, []);
  const negocio = s.perfil!.negocio;
  return (
    <div className="flex flex-col gap-3">
      <Volver onClick={() => d({ tipo: 'irE', vista: 'inicio' })} />
      <Titulo sub="Con el enlace, tu cliente ve tu perfil y te pide cotización.">Invita a tu cliente</Titulo>
      <div className="rounded-xl border border-line p-3 text-center">
        {qr && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt="Código QR de ejemplo de tu perfil" className="mx-auto h-36 w-36" />
        )}
        <p className="break-all text-[13px] font-bold text-ink">{ENLACE}</p>
        <p className="text-[11px] text-ink-faint">Enlace de ejemplo: no abre una página real.</p>
      </div>
      <p className="rounded-xl bg-acento-50 p-3 text-[13px] text-ink">
        “Hola, soy de {negocio}. Aquí puedes ver mis trabajos y pedirme tu cotización: {ENLACE}”
      </p>
      <button type="button" data-guia="invitar" className={principal} onClick={() => d({ tipo: 'invitar' })} disabled={s.invitado}>
        <MessageCircle className="h-5 w-5" aria-hidden /> {s.invitado ? 'Enlace enviado' : 'Simular envío por WhatsApp'}
      </button>
      {s.invitado && (
        <button type="button" className={secundario} onClick={() => d({ tipo: 'irC', vista: s.abrioEnlace ? 'perfil' : 'mensaje' })}>
          Ver lo que recibe el cliente
        </button>
      )}
    </div>
  );
}

// ---------- Oferta personalizada ----------

function CrearOferta({ s, d }: Props) {
  const p = s.pedidos.find((x) => x.id === s.pedidoId);
  const reja = p?.titulo.startsWith('Reja') ?? false;
  const [materiales, setMateriales] = useState(
    reja
      ? [
          { nombre: 'Solera y cuadrado', costo: '1100' },
          { nombre: 'Taquetes y pintura', costo: '300' },
        ]
      : [
          { nombre: 'Tubular y lámina', costo: '3200' },
          { nombre: 'Rieles, pintura y chapa', costo: '800' },
        ],
  );
  const [obra, setObra] = useState(reja ? '2400' : '8000');
  const [dias, setDias] = useState(reja ? '6' : '12');
  const [nota, setNota] = useState('Incluye instalación y una mano de pintura anticorrosiva.');
  if (!p) return <Pedidos s={s} d={d} />;

  const oferta = {
    materiales: materiales.map((m) => ({ nombre: m.nombre, costo: Number(m.costo) || 0 })),
    manoDeObra: Number(obra) || 0,
    dias: Number(dias) || 0,
    nota: nota.trim(),
  };
  const listo = oferta.materiales.every((m) => m.nombre.trim() && m.costo > 0) && oferta.manoDeObra > 0 && oferta.dias > 0;
  const cambia = (i: number, cambio: Partial<(typeof materiales)[number]>) =>
    setMateriales(materiales.map((m, j) => (j === i ? { ...m, ...cambio } : m)));

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (listo) d({ tipo: 'ofertar', id: p.id, oferta });
      }}
    >
      <Volver onClick={() => d({ tipo: 'irE', vista: 'pedido' })} />
      <Titulo sub={`Para ${p.cliente}: ${p.titulo}`}>Oferta personalizada</Titulo>
      {p.ajuste && <Aviso>El cliente pidió: “{p.ajuste}”</Aviso>}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-[12px] font-bold text-ink-soft">Materiales y su costo</legend>
        {materiales.map((m, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_84px_44px] items-center gap-1">
            <input aria-label={`Material ${i + 1}`} className={campo} value={m.nombre} maxLength={40} onChange={(e) => cambia(i, { nombre: e.target.value })} />
            <input aria-label={`Costo ${i + 1}`} className={`${campo} num text-right`} inputMode="numeric" value={m.costo} onChange={(e) => cambia(i, { costo: digitos(e.target.value) })} />
            <button
              type="button"
              aria-label={`Quitar material ${i + 1}`}
              disabled={materiales.length === 1}
              onClick={() => setMateriales(materiales.filter((_, j) => j !== i))}
              className="mt-1 grid h-11 w-11 place-items-center text-ink-faint disabled:opacity-30"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setMateriales([...materiales, { nombre: '', costo: '' }])} className="min-h-[44px] self-start text-[12px] font-bold text-cobalt underline">
          Agregar material
        </button>
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        <label className={etiqueta}>
          Mano de obra ($)
          <input className={campo} inputMode="numeric" value={obra} onChange={(e) => setObra(digitos(e.target.value))} />
        </label>
        <label className={etiqueta}>
          Días de entrega
          <input className={campo} inputMode="numeric" value={dias} onChange={(e) => setDias(digitos(e.target.value).slice(0, 3))} />
        </label>
      </div>
      <label className={etiqueta}>
        Nota para el cliente
        <textarea className={campo} rows={2} maxLength={150} value={nota} onChange={(e) => setNota(e.target.value)} />
      </label>
      <div className="rounded-xl bg-cobalt-50 p-3 text-[13px] text-ink">
        <p className="flex justify-between font-bold">
          Total <span className="num">{mxn(totalOferta(oferta))}</span>
        </p>
        <p className="mt-2 text-[11px] font-bold text-ink-soft">Así se va a cobrar</p>
        {etapasDe(oferta).map((e) => (
          <p key={e.nombre} className="flex justify-between gap-2">
            {e.nombre} <span className="num">{mxn(e.monto)}</span>
          </p>
        ))}
      </div>
      <button type="submit" data-guia="ofertar" className={principal} disabled={!listo}>
        Mandar oferta
      </button>
    </form>
  );
}

// ---------- Un pedido ----------

function FormAvance({ p, i, d }: { p: Pedido; i: number; d: Props['d'] }) {
  const ultima = i === p.etapas.length - 1;
  const [fotos, setFotos] = useState([p.fotos[0] ?? 'dib:porton']);
  const [nota, setNota] = useState(ultima ? 'Quedó instalado y probado.' : 'Ya está armado, falta pintar.');
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
      <SelectorFotos etiqueta={ultima ? 'Fotos del trabajo terminado' : 'Fotos del avance'} fotos={fotos} onChange={setFotos} />
      <label className={etiqueta}>
        Nota
        <textarea className={campo} rows={2} maxLength={150} value={nota} onChange={(e) => setNota(e.target.value)} />
      </label>
      <button
        type="button"
        data-guia={ultima ? 'entrega' : 'avance'}
        className={principal}
        disabled={!fotos.length}
        onClick={() => d({ tipo: 'avance', id: p.id, etapa: i, fotos, nota: nota.trim() })}
      >
        Mandar al cliente
      </button>
    </div>
  );
}

function VerPedido({ s, d }: Props) {
  const p = s.pedidos.find((x) => x.id === s.pedidoId);
  if (!p) return <Pedidos s={s} d={d} />;
  const i = etapaActual(p);
  const e = p.estado === 'aceptada' ? p.etapas[i] : undefined;

  return (
    <div className="flex flex-col gap-3">
      <Volver onClick={() => d({ tipo: 'irE', vista: 'pedidos' })} texto="Pedidos" />
      <Titulo sub={`${p.cliente} · ${p.colonia}`}>{p.titulo}</Titulo>

      {p.estado === 'solicitada' && (
        <>
          <p className="text-[13px] text-ink">{p.detalle}</p>
          <p className="text-[12px] text-ink-soft">Medidas: {p.medidas}</p>
          <div className="grid grid-cols-3 gap-2">
            {p.fotos.map((f) => (
              <Foto key={f} src={f} />
            ))}
          </div>
          {p.ajuste && <Aviso>El cliente pidió: “{p.ajuste}”</Aviso>}
          <button type="button" data-guia="ofertar" className={principal} onClick={() => d({ tipo: 'irE', vista: 'oferta' })}>
            Preparar oferta
          </button>
        </>
      )}

      {p.etapas.length > 0 && (
        <>
          <p className="num text-[13px] text-ink-soft">
            Cobrado <strong className="text-acento">{mxn(cobradoDe(p))}</strong> de {mxn(totalDe(p))}
          </p>
          <ListaEtapas p={p} />
        </>
      )}

      {p.estado === 'ofertada' && <Aviso>Oferta enviada. Falta que {p.cliente} la revise.</Aviso>}
      {e?.estado === 'por_pagar' && <Aviso>Esperando el pago de {p.cliente}.</Aviso>}
      {e?.estado === 'revision' && <Aviso>{p.cliente} está revisando tus fotos.</Aviso>}
      {e?.estado === 'en_obra' && (
        <>
          {e.cambios && <p className="rounded-xl bg-estado-revision-bg p-3 text-[13px] font-semibold text-estado-revision">Pidió cambios: “{e.cambios}”</p>}
          <FormAvance key={`${p.id}-${i}`} p={p} i={i} d={d} />
        </>
      )}
      {p.estado === 'aceptada' && i === -1 && (
        <p className="rounded-xl border-2 border-acento p-3 text-center text-[13px] font-bold text-acento">Trabajo terminado y cobrado completo</p>
      )}
      {p.calificacion && (
        <div className="rounded-xl border border-line p-3">
          <Estrellas n={p.calificacion.estrellas} />
          <p className="text-[13px] text-ink">{p.calificacion.texto}</p>
        </div>
      )}
    </div>
  );
}

export function VistaEspecialista({ s, d }: Props) {
  if (!s.perfil || s.vistaE === 'registro') {
    return s.perfil ? <Inicio s={s} d={d} /> : <Registro s={s} d={d} />;
  }
  const vistas = {
    registro: Inicio,
    inicio: Inicio,
    servicios: Servicios,
    nuevoServicio: NuevoServicio,
    perfil: MiPerfil,
    nuevoTrabajo: NuevoTrabajo,
    invitar: Invitar,
    pedidos: Pedidos,
    pedido: VerPedido,
    oferta: CrearOferta,
  };
  const Vista = vistas[s.vistaE];
  return <Vista s={s} d={d} />;
}
