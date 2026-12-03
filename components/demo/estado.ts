/** Estado del demo. Todo vive en la memoria del navegador: no hay base de datos, cuentas ni dinero reales. */

export type Rol = 'especialista' | 'cliente';

export type EstadoEtapa = 'espera' | 'por_pagar' | 'en_obra' | 'revision' | 'pagada';

export interface Etapa {
  nombre: string;
  monto: number;
  estado: EstadoEtapa;
  fotos: string[];
  nota?: string;
  cambios?: string;
}

export interface TrabajoHecho {
  id: string;
  titulo: string;
  descripcion: string;
  foto: string;
}

export interface Resena {
  cliente: string;
  estrellas: number;
  texto: string;
}

export interface Perfil {
  nombre: string;
  negocio: string;
  oficio: string;
  zona: string;
  telefono: string;
  anios: number;
  descripcion: string;
  trabajos: TrabajoHecho[];
  resenas: Resena[];
}

export interface Paquete {
  nombre: string;
  precio: number;
  dias: number;
  incluye: string;
}

export interface Servicio {
  id: string;
  titulo: string;
  categoria: string;
  descripcion: string;
  fotos: string[];
  materiales: string[];
  paquetes: Paquete[];
  aMedida: boolean;
}

export interface Concepto {
  nombre: string;
  costo: number;
}

export interface Oferta {
  materiales: Concepto[];
  manoDeObra: number;
  dias: number;
  nota: string;
}

export interface Pedido {
  id: string;
  titulo: string;
  cliente: string;
  colonia: string;
  detalle: string;
  medidas: string;
  fotos: string[];
  estado: 'solicitada' | 'ofertada' | 'aceptada';
  oferta?: Oferta;
  ajuste?: string;
  etapas: Etapa[];
  calificacion?: Resena;
}

export interface Cliente {
  nombre: string;
  telefono: string;
  colonia: string;
}

export type VistaE =
  | 'registro'
  | 'inicio'
  | 'servicios'
  | 'nuevoServicio'
  | 'perfil'
  | 'nuevoTrabajo'
  | 'invitar'
  | 'pedidos'
  | 'pedido'
  | 'oferta';

export type VistaC = 'mensaje' | 'perfil' | 'servicio' | 'cuenta' | 'solicitar' | 'pedidos' | 'pedido';

export interface Evento {
  id: number;
  texto: string;
  cuando: string;
  dinero?: boolean;
}

export interface Estado {
  perfil: Perfil | null;
  servicios: Servicio[];
  invitado: boolean;
  abrioEnlace: boolean;
  cliente: Cliente | null;
  pedidos: Pedido[];
  eventos: Evento[];
  rol: Rol;
  vistaE: VistaE;
  vistaC: VistaC;
  pedidoId: string | null;
  servicioId: string | null;
  cobrando: { id: string; etapa: number } | null;
}

export type Accion =
  | { tipo: 'rol'; rol: Rol }
  | { tipo: 'irE'; vista: VistaE; pedido?: string }
  | { tipo: 'irC'; vista: VistaC; pedido?: string; servicio?: string | null }
  | { tipo: 'registrar'; perfil: Omit<Perfil, 'trabajos' | 'resenas'> }
  | { tipo: 'trabajoHecho'; trabajo: Omit<TrabajoHecho, 'id'> }
  | { tipo: 'publicar'; servicio: Omit<Servicio, 'id'> }
  | { tipo: 'invitar' }
  | { tipo: 'abrirEnlace' }
  | { tipo: 'cuenta'; cliente: Cliente }
  | { tipo: 'solicitar'; titulo: string; detalle: string; medidas: string; fotos: string[] }
  | { tipo: 'ofertar'; id: string; oferta: Oferta }
  | { tipo: 'ajustar'; id: string; texto: string }
  | { tipo: 'aceptar'; id: string }
  | { tipo: 'cobrar'; id: string; etapa: number }
  | { tipo: 'cerrarCobro' }
  | { tipo: 'pagado' }
  | { tipo: 'avance'; id: string; etapa: number; fotos: string[]; nota: string }
  | { tipo: 'cambios'; id: string; etapa: number; texto: string }
  | { tipo: 'aprobar'; id: string; etapa: number }
  | { tipo: 'calificar'; id: string; estrellas: number; texto: string }
  | { tipo: 'reiniciar'; estado: Estado };

export const NOMBRES_ETAPA = ['Anticipo y material', 'Avance de obra', 'Entrega'];
export const ENLACE = 'tramo.mx/e/herreria-hernandez';

const pesos = (n: number) => `$${n.toLocaleString('es-MX')}`;
const nuevoId = (p: string) => `${p}-${Date.now()}-${Math.floor(Math.random() * 999)}`;

export const totalOferta = (o: Oferta) => o.materiales.reduce((a, m) => a + m.costo, 0) + o.manoDeObra;

/** El anticipo cubre el material; la mano de obra se reparte entre avance y entrega. */
export function etapasDe(o: Oferta): Etapa[] {
  const material = o.materiales.reduce((a, m) => a + m.costo, 0);
  const avance = Math.round((o.manoDeObra * 5) / 8);
  return [material, avance, o.manoDeObra - avance].map((monto, i) => ({
    nombre: NOMBRES_ETAPA[i],
    monto,
    estado: 'espera',
    fotos: [],
  }));
}

export const cobradoDe = (p: Pedido) => p.etapas.reduce((a, e) => a + (e.estado === 'pagada' ? e.monto : 0), 0);
export const totalDe = (p: Pedido) => p.etapas.reduce((a, e) => a + e.monto, 0);
export const etapaActual = (p: Pedido) => p.etapas.findIndex((e) => e.estado !== 'pagada');
export const terminado = (p: Pedido) => p.estado === 'aceptada' && etapaActual(p) === -1;

function anotar(s: Estado, texto: string, dinero = false): Evento[] {
  return [{ id: Date.now() + s.eventos.length, texto, cuando: 'ahora', dinero }, ...s.eventos];
}

const enPedido = (s: Estado, id: string, f: (p: Pedido) => Pedido) => s.pedidos.map((p) => (p.id === id ? f(p) : p));

const conEtapa = (p: Pedido, i: number, cambio: Partial<Etapa>): Pedido => ({
  ...p,
  etapas: p.etapas.map((e, j) => (j === i ? { ...e, ...cambio } : e)),
});

export function reducir(s: Estado, a: Accion): Estado {
  const p = 'id' in a ? s.pedidos.find((x) => x.id === a.id) : undefined;
  switch (a.tipo) {
    case 'rol':
      return { ...s, rol: a.rol, cobrando: null };
    case 'irE':
      return { ...s, rol: 'especialista', vistaE: a.vista, pedidoId: a.pedido ?? s.pedidoId };
    case 'irC':
      return {
        ...s,
        rol: 'cliente',
        vistaC: a.vista,
        pedidoId: a.pedido ?? s.pedidoId,
        servicioId: a.servicio === undefined ? s.servicioId : a.servicio,
      };
    case 'registrar':
      return {
        ...s,
        perfil: { ...a.perfil, trabajos: [], resenas: [] },
        vistaE: 'inicio',
        eventos: anotar(s, `Se creó la cuenta de ${a.perfil.negocio}`),
      };
    case 'trabajoHecho':
      if (!s.perfil) return s;
      return {
        ...s,
        perfil: { ...s.perfil, trabajos: [{ ...a.trabajo, id: nuevoId('t') }, ...s.perfil.trabajos] },
        vistaE: 'perfil',
        eventos: anotar(s, `Nuevo trabajo en tu perfil: ${a.trabajo.titulo}`),
      };
    case 'publicar':
      return {
        ...s,
        servicios: [{ ...a.servicio, id: nuevoId('s') }, ...s.servicios],
        vistaE: 'servicios',
        eventos: anotar(s, `Publicaste el servicio “${a.servicio.titulo}”`),
      };
    case 'invitar':
      return { ...s, invitado: true, eventos: anotar(s, 'Mandaste tu enlace por WhatsApp') };
    case 'abrirEnlace':
      return { ...s, abrioEnlace: true, vistaC: 'perfil', eventos: anotar(s, 'Tu cliente abrió tu perfil') };
    case 'cuenta':
      return {
        ...s,
        cliente: a.cliente,
        vistaC: 'solicitar',
        eventos: anotar(s, `${a.cliente.nombre} creó su cuenta de cliente`),
      };
    case 'solicitar': {
      if (!s.cliente) return s;
      const pedido: Pedido = {
        id: nuevoId('p'),
        titulo: a.titulo,
        cliente: s.cliente.nombre,
        colonia: s.cliente.colonia,
        detalle: a.detalle,
        medidas: a.medidas,
        fotos: a.fotos,
        estado: 'solicitada',
        etapas: [],
      };
      return {
        ...s,
        pedidos: [pedido, ...s.pedidos],
        pedidoId: pedido.id,
        vistaC: 'pedido',
        eventos: anotar(s, `${pedido.cliente} pidió cotización: ${pedido.titulo}`),
      };
    }
    case 'ofertar':
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) => ({
          ...x,
          estado: 'ofertada',
          oferta: a.oferta,
          ajuste: undefined,
          etapas: etapasDe(a.oferta),
        })),
        vistaE: 'pedido',
        eventos: anotar(s, `Mandaste una oferta de ${pesos(totalOferta(a.oferta))} a ${p?.cliente}`),
      };
    case 'ajustar':
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) => ({ ...x, estado: 'solicitada', ajuste: a.texto })),
        eventos: anotar(s, `${p?.cliente} pidió ajustar la oferta`),
      };
    case 'aceptar':
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) => conEtapa({ ...x, estado: 'aceptada' }, 0, { estado: 'por_pagar' })),
        eventos: anotar(s, `${p?.cliente} aceptó la oferta de “${p?.titulo}”`),
      };
    case 'cobrar':
      return { ...s, cobrando: { id: a.id, etapa: a.etapa } };
    case 'cerrarCobro':
      return { ...s, cobrando: null };
    case 'pagado': {
      if (!s.cobrando) return s;
      const { id, etapa } = s.cobrando;
      const x = s.pedidos.find((q) => q.id === id);
      if (!x || x.etapas[etapa].estado !== 'por_pagar') return { ...s, cobrando: null };
      return {
        ...s,
        cobrando: null,
        pedidos: enPedido(s, id, (q) => {
          const pagado = conEtapa(q, etapa, { estado: 'pagada' });
          return etapa + 1 < q.etapas.length ? conEtapa(pagado, etapa + 1, { estado: 'en_obra' }) : pagado;
        }),
        eventos: anotar(s, `Cayeron ${pesos(x.etapas[etapa].monto)} de ${x.cliente}`, true),
      };
    }
    case 'avance':
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) =>
          conEtapa(x, a.etapa, { estado: 'revision', fotos: a.fotos, nota: a.nota, cambios: undefined }),
        ),
        eventos: anotar(s, `Mandaste fotos de “${p?.titulo}” a ${p?.cliente}`),
      };
    case 'cambios':
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) => conEtapa(x, a.etapa, { estado: 'en_obra', cambios: a.texto })),
        eventos: anotar(s, `${p?.cliente} pidió cambios en “${p?.titulo}”`),
      };
    case 'aprobar':
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) => conEtapa(x, a.etapa, { estado: 'por_pagar' })),
        cobrando: { id: a.id, etapa: a.etapa },
        eventos: anotar(s, `${p?.cliente} aprobó las fotos de “${p?.titulo}”`),
      };
    case 'calificar': {
      if (!p || !s.perfil) return s;
      const resena = { cliente: p.cliente, estrellas: a.estrellas, texto: a.texto };
      const foto = p.etapas[p.etapas.length - 1]?.fotos[0] ?? 'dib:porton';
      return {
        ...s,
        pedidos: enPedido(s, a.id, (x) => ({ ...x, calificacion: resena })),
        perfil: {
          ...s.perfil,
          resenas: [resena, ...s.perfil.resenas],
          trabajos: [{ id: nuevoId('t'), titulo: p.titulo, descripcion: `Entregado en ${p.colonia}`, foto }, ...s.perfil.trabajos],
        },
        eventos: anotar(s, `${p.cliente} te calificó con ${a.estrellas} de 5`),
      };
    }
    case 'reiniciar':
      return a.estado;
  }
}

export const estadoVacio: Estado = {
  perfil: null,
  servicios: [],
  invitado: false,
  abrioEnlace: false,
  cliente: null,
  pedidos: [],
  eventos: [],
  rol: 'especialista',
  vistaE: 'registro',
  vistaC: 'mensaje',
  pedidoId: null,
  servicioId: null,
  cobrando: null,
};

// ---------- Taller con actividad (todo inventado) ----------

function pedidoEjemplo(
  id: string,
  titulo: string,
  cliente: string,
  colonia: string,
  material: number,
  obra: number,
  estados: EstadoEtapa[],
  fotos: string,
  estado: Pedido['estado'] = 'aceptada',
): Pedido {
  const oferta: Oferta = {
    materiales: [{ nombre: 'Material', costo: material }],
    manoDeObra: obra,
    dias: 10,
    nota: 'Incluye instalación y una mano de pintura anticorrosiva.',
  };
  return {
    id,
    titulo,
    cliente,
    colonia,
    detalle: 'Necesito que quede igual de ancho que el actual.',
    medidas: '3.5 m de ancho por 2.2 m de alto',
    fotos: [fotos],
    estado,
    oferta: estado === 'solicitada' ? undefined : oferta,
    etapas:
      estado === 'solicitada'
        ? []
        : etapasDe(oferta).map((e, i) => ({
            ...e,
            estado: estados[i],
            fotos: estados[i] === 'revision' || (estados[i] === 'pagada' && i > 0) ? [fotos] : [],
          })),
  };
}

export const estadoActivo: Estado = {
  ...estadoVacio,
  vistaE: 'inicio',
  vistaC: 'perfil',
  invitado: true,
  abrioEnlace: true,
  cliente: { nombre: 'Laura Méndez', telefono: '55 0000 0000', colonia: 'Del Valle' },
  perfil: {
    nombre: 'Rubén Hernández',
    negocio: 'Herrería Hernández',
    oficio: 'Herrería',
    zona: 'Benito Juárez, CDMX',
    telefono: '55 0000 0000',
    anios: 14,
    descripcion: 'Portones, rejas y barandales a la medida. Mido, fabrico en mi taller e instalo.',
    trabajos: [
      { id: 't1', titulo: 'Portón corredizo', descripcion: 'Acero calibre 18, 4 metros', foto: 'dib:porton' },
      { id: 't2', titulo: 'Reja de ventana', descripcion: 'Cuatro ventanas de planta baja', foto: 'dib:reja' },
      { id: 't3', titulo: 'Barandal de escalera', descripcion: 'Con pasamanos de madera', foto: 'dib:barandal' },
      { id: 't4', titulo: 'Pérgola de patio', descripcion: 'Estructura de 3 × 4 metros', foto: 'dib:pergola' },
    ],
    resenas: [
      { cliente: 'Cliente de ejemplo 1', estrellas: 5, texto: 'Me fue mandando fotos y llegó el día que dijo.' },
      { cliente: 'Cliente de ejemplo 2', estrellas: 4, texto: 'Buen trabajo. La pintura tardó un día más.' },
    ],
  },
  servicios: [
    {
      id: 's1',
      titulo: 'Portón de herrería a la medida',
      categoria: 'Herrería',
      descripcion: 'Tomo medidas en tu casa, fabrico el portón en mi taller y lo instalo.',
      fotos: ['dib:porton', 'dib:puerta'],
      materiales: ['Tubular calibre 18', 'Lámina', 'Rieles y carretillas', 'Pintura anticorrosiva'],
      paquetes: [
        { nombre: 'Sencillo', precio: 9500, dias: 10, incluye: 'Portón abatible de barrotes, pintado e instalado.' },
        { nombre: 'Completo', precio: 14500, dias: 15, incluye: 'Portón corredizo con lámina, chapa e instalación.' },
      ],
      aMedida: true,
    },
    {
      id: 's2',
      titulo: 'Protecciones para ventana',
      categoria: 'Herrería',
      descripcion: 'Rejas discretas o con diseño, según tu fachada.',
      fotos: ['dib:reja'],
      materiales: ['Solera', 'Cuadrado de 1/2"', 'Taquetes de expansión'],
      paquetes: [{ nombre: 'Por ventana', precio: 1800, dias: 5, incluye: 'Una reja de hasta 1.5 × 1.2 m instalada.' }],
      aMedida: true,
    },
  ],
  pedidos: [
    pedidoEjemplo('p1', 'Portón corredizo', 'Laura Méndez', 'Del Valle', 4000, 8000, ['pagada', 'revision', 'espera'], 'dib:porton'),
    pedidoEjemplo('p2', 'Reja para dos ventanas', 'Cliente B', 'Narvarte', 0, 0, [], 'dib:reja', 'solicitada'),
    pedidoEjemplo('p3', 'Barandal de escalera', 'Cliente C', 'Portales', 3000, 4800, ['pagada', 'pagada', 'en_obra'], 'dib:barandal'),
    pedidoEjemplo('p4', 'Pérgola del patio', 'Cliente D', 'Coyoacán', 5200, 6800, ['por_pagar', 'espera', 'espera'], 'dib:pergola'),
    pedidoEjemplo('p5', 'Puerta de lámina', 'Cliente E', 'Xoco', 1500, 2400, ['pagada', 'pagada', 'pagada'], 'dib:puerta'),
  ],
  eventos: [
    { id: 1, texto: 'Mandaste fotos de “Portón corredizo” a Laura Méndez', cuando: 'hace 20 min' },
    { id: 2, texto: 'Cliente B pidió cotización: Reja para dos ventanas', cuando: 'hace 1 h' },
    { id: 3, texto: 'Cayeron $3,000 de Cliente C', cuando: 'hace 2 h', dinero: true },
    { id: 4, texto: 'Cayeron $900 de Cliente E', cuando: 'ayer', dinero: true },
    { id: 5, texto: 'Cliente D aceptó la oferta de “Pérgola del patio”', cuando: 'hace 2 días' },
  ],
};

// ---------- Guía paso a paso ----------

export interface Paso {
  id: string;
  rol: Rol;
  titulo: string;
  texto: string;
}

export const PASOS: Paso[] = [
  { id: 'registro', rol: 'especialista', titulo: 'Crear la cuenta del taller', texto: 'El especialista se registra con su nombre, oficio, zona y teléfono. Los campos ya vienen llenados con un ejemplo.' },
  { id: 'portafolio', rol: 'especialista', titulo: 'Mostrar un trabajo ya hecho', texto: 'Las fotos de trabajos anteriores son lo primero que verá un cliente en el perfil.' },
  { id: 'servicio', rol: 'especialista', titulo: 'Publicar un servicio', texto: 'Se describe qué se ofrece: fotos, materiales, paquetes, precios aproximados y tiempo de entrega.' },
  { id: 'invitar', rol: 'especialista', titulo: 'Invitar al cliente', texto: 'El especialista manda su enlace por WhatsApp o enseña su código QR. El cliente no tiene que descargar nada.' },
  { id: 'solicitar', rol: 'cliente', titulo: 'El cliente pide su cotización', texto: 'Abre el enlace, revisa el perfil y los servicios, crea su cuenta y explica lo que necesita.' },
  { id: 'ofertar', rol: 'especialista', titulo: 'Mandar la oferta personalizada', texto: 'Con los datos del cliente se arma la oferta: materiales, mano de obra y días. Los tres pagos salen solos.' },
  { id: 'aceptar', rol: 'cliente', titulo: 'El cliente revisa y acepta', texto: 'Ve el desglose y cuánto paga en cada momento. También puede pedir un ajuste.' },
  { id: 'anticipo', rol: 'cliente', titulo: 'Pagar el anticipo', texto: 'El primer pago cubre el material. Aquí el cobro CoDi es simulado.' },
  { id: 'avance', rol: 'especialista', titulo: 'Mandar el avance', texto: 'Cuando va la fabricación, el especialista sube fotos y una nota.' },
  { id: 'aprobar', rol: 'cliente', titulo: 'Aprobar y pagar el avance', texto: 'El cliente ve las fotos. Si está de acuerdo, aprueba y paga; si no, pide cambios.' },
  { id: 'entrega', rol: 'especialista', titulo: 'Entregar el trabajo', texto: 'Al terminar, se suben las fotos del trabajo instalado.' },
  { id: 'final', rol: 'cliente', titulo: 'Aprobar la entrega y pagar', texto: 'Con el trabajo a la vista, el cliente hace el último pago.' },
  { id: 'calificar', rol: 'cliente', titulo: 'Calificar', texto: 'La calificación y las fotos quedan en el perfil, para el siguiente cliente.' },
];

/** Índice del paso en el que va el recorrido; PASOS.length cuando ya terminó. */
export function pasoDe(s: Estado): number {
  const id = (() => {
    if (!s.perfil) return 'registro';
    if (!s.perfil.trabajos.length) return 'portafolio';
    if (!s.servicios.length) return 'servicio';
    if (!s.invitado) return 'invitar';
    const p = s.pedidos[0];
    if (!p) return 'solicitar';
    if (p.estado === 'solicitada') return 'ofertar';
    if (p.estado === 'ofertada') return 'aceptar';
    const i = etapaActual(p);
    if (i === -1) return p.calificacion ? '' : 'calificar';
    if (i === 0) return 'anticipo';
    const obra = p.etapas[i].estado === 'en_obra';
    if (i === 1) return obra ? 'avance' : 'aprobar';
    return obra ? 'entrega' : 'final';
  })();
  const n = PASOS.findIndex((x) => x.id === id);
  return n === -1 ? PASOS.length : n;
}

/** A qué pantalla lleva el botón de la guía. */
export function irAlPaso(s: Estado, id: string): Accion {
  const p = s.pedidos[0]?.id;
  switch (id) {
    case 'registro':
      return { tipo: 'irE', vista: 'registro' };
    case 'portafolio':
      return { tipo: 'irE', vista: 'nuevoTrabajo' };
    case 'servicio':
      return { tipo: 'irE', vista: 'nuevoServicio' };
    case 'invitar':
      return { tipo: 'irE', vista: 'invitar' };
    case 'solicitar':
      return { tipo: 'irC', vista: !s.abrioEnlace ? 'mensaje' : s.cliente ? 'solicitar' : 'perfil' };
    case 'ofertar':
      return { tipo: 'irE', vista: 'oferta', pedido: p };
    case 'avance':
    case 'entrega':
      return { tipo: 'irE', vista: 'pedido', pedido: p };
    default:
      return { tipo: 'irC', vista: 'pedido', pedido: p };
  }
}
