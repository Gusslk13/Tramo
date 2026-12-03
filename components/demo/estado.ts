/** Estado del demo. Todo vive en memoria: no toca la base de datos ni mueve dinero. */

export type EstadoEtapa = 'espera' | 'por_pagar' | 'en_obra' | 'revision' | 'pagada';

export interface EtapaDemo {
  nombre: string;
  monto: number;
  estado: EstadoEtapa;
  cambios?: boolean;
}

export interface TrabajoDemo {
  id: string;
  titulo: string;
  cliente: string;
  estado: 'enviada' | 'aceptada';
  etapas: EtapaDemo[];
}

export interface Evento {
  id: number;
  texto: string;
  cuando: string;
  dinero?: boolean;
}

export type Rol = 'especialista' | 'cliente';
export type Vista = 'inicio' | 'nueva' | 'trabajo';

export interface Estado {
  trabajos: TrabajoDemo[];
  eventos: Evento[];
  rol: Rol;
  vista: Vista;
  abierto: string | null;
  cobrando: { id: string; etapa: number } | null;
}

export type Accion =
  | { tipo: 'rol'; rol: Rol }
  | { tipo: 'vista'; vista: Vista; id?: string }
  | { tipo: 'enviar'; titulo: string; cliente: string; montos: number[] }
  | { tipo: 'aceptar'; id: string }
  | { tipo: 'cobrar'; id: string; etapa: number }
  | { tipo: 'cerrarCobro' }
  | { tipo: 'pagado' }
  | { tipo: 'subir'; id: string; etapa: number }
  | { tipo: 'aprobar'; id: string; etapa: number }
  | { tipo: 'cambios'; id: string; etapa: number }
  | { tipo: 'reiniciar'; estado: Estado };

export const NOMBRES_ETAPA = ['Anticipo y material', 'Fabricación', 'Instalación'];

export const TALLER = 'Herrería Hernández';

export const cobradoDe = (t: TrabajoDemo) =>
  t.etapas.reduce((s, e) => s + (e.estado === 'pagada' ? e.monto : 0), 0);
export const totalDe = (t: TrabajoDemo) => t.etapas.reduce((s, e) => s + e.monto, 0);

function evento(estado: Estado, texto: string, dinero = false): Evento[] {
  return [{ id: Date.now() + estado.eventos.length, texto, cuando: 'ahora', dinero }, ...estado.eventos];
}

function cambiar(estado: Estado, id: string, f: (t: TrabajoDemo) => TrabajoDemo): TrabajoDemo[] {
  return estado.trabajos.map((t) => (t.id === id ? f(t) : t));
}

const conEtapa = (t: TrabajoDemo, i: number, cambio: Partial<EtapaDemo>): TrabajoDemo => ({
  ...t,
  etapas: t.etapas.map((e, j) => (j === i ? { ...e, ...cambio } : e)),
});

export function reducir(s: Estado, a: Accion): Estado {
  const trabajo = 'id' in a && a.id ? s.trabajos.find((t) => t.id === a.id) : undefined;
  switch (a.tipo) {
    case 'rol':
      return { ...s, rol: a.rol, vista: s.vista === 'nueva' ? 'inicio' : s.vista, cobrando: null };
    case 'vista':
      return { ...s, vista: a.vista, abierto: a.id ?? s.abierto };
    case 'enviar': {
      const id = `t${s.trabajos.length + 1}-${Date.now()}`;
      const nuevo: TrabajoDemo = {
        id,
        titulo: a.titulo,
        cliente: a.cliente,
        estado: 'enviada',
        etapas: a.montos.map((monto, i) => ({ nombre: NOMBRES_ETAPA[i], monto, estado: 'espera' })),
      };
      return {
        ...s,
        trabajos: [nuevo, ...s.trabajos],
        vista: 'trabajo',
        abierto: id,
        eventos: evento(s, `Enviaste la cotización “${a.titulo}” a ${a.cliente}`),
      };
    }
    case 'aceptar':
      return {
        ...s,
        trabajos: cambiar(s, a.id, (t) => conEtapa({ ...t, estado: 'aceptada' }, 0, { estado: 'por_pagar' })),
        eventos: evento(s, `${trabajo?.cliente} aceptó “${trabajo?.titulo}”`),
      };
    case 'cobrar':
      return { ...s, cobrando: { id: a.id, etapa: a.etapa } };
    case 'cerrarCobro':
      return { ...s, cobrando: null };
    case 'pagado': {
      if (!s.cobrando) return s;
      const { id, etapa } = s.cobrando;
      const t = s.trabajos.find((x) => x.id === id);
      if (!t || t.etapas[etapa].estado !== 'por_pagar') return { ...s, cobrando: null };
      return {
        ...s,
        cobrando: null,
        trabajos: cambiar(s, id, (x) => {
          const pagado = conEtapa(x, etapa, { estado: 'pagada' });
          return etapa + 1 < x.etapas.length ? conEtapa(pagado, etapa + 1, { estado: 'en_obra' }) : pagado;
        }),
        eventos: evento(
          s,
          `Cayeron $${t.etapas[etapa].monto.toLocaleString('es-MX')} de ${t.cliente} (${t.etapas[etapa].nombre})`,
          true,
        ),
      };
    }
    case 'subir':
      return {
        ...s,
        trabajos: cambiar(s, a.id, (t) => conEtapa(t, a.etapa, { estado: 'revision', cambios: false })),
        eventos: evento(s, `Subiste fotos de ${trabajo?.etapas[a.etapa].nombre} en “${trabajo?.titulo}”`),
      };
    case 'aprobar':
      return {
        ...s,
        trabajos: cambiar(s, a.id, (t) => conEtapa(t, a.etapa, { estado: 'por_pagar' })),
        cobrando: { id: a.id, etapa: a.etapa },
        eventos: evento(s, `${trabajo?.cliente} aprobó ${trabajo?.etapas[a.etapa].nombre}`),
      };
    case 'cambios':
      return {
        ...s,
        trabajos: cambiar(s, a.id, (t) => conEtapa(t, a.etapa, { estado: 'en_obra', cambios: true })),
        eventos: evento(s, `${trabajo?.cliente} pidió cambios en “${trabajo?.titulo}”`),
      };
    case 'reiniciar':
      return a.estado;
  }
}

export const estadoVacio: Estado = {
  trabajos: [],
  eventos: [],
  rol: 'especialista',
  vista: 'inicio',
  abierto: null,
  cobrando: null,
};

function ejemplo(
  id: string,
  titulo: string,
  cliente: string,
  montos: number[],
  estados: EstadoEtapa[],
  estado: TrabajoDemo['estado'] = 'aceptada',
): TrabajoDemo {
  return {
    id,
    titulo,
    cliente,
    estado,
    etapas: montos.map((monto, i) => ({ nombre: NOMBRES_ETAPA[i], monto, estado: estados[i] })),
  };
}

export const estadoActivo: Estado = {
  ...estadoVacio,
  trabajos: [
    ejemplo('porton', 'Portón corredizo', 'Cliente A · Del Valle', [4000, 5000, 3000], ['pagada', 'revision', 'espera']),
    ejemplo('reja', 'Reja de ventana', 'Cliente B · Narvarte', [900, 600, 300], ['espera', 'espera', 'espera'], 'enviada'),
    ejemplo('barandal', 'Barandal de escalera', 'Cliente C · Portales', [3000, 3000, 1500], ['pagada', 'pagada', 'en_obra']),
    ejemplo('pergola', 'Pérgola del patio', 'Cliente D · Coyoacán', [5200, 4800, 2000], ['por_pagar', 'espera', 'espera']),
    ejemplo('puerta', 'Puerta de lámina', 'Cliente E · Xoco', [1500, 1500, 800], ['pagada', 'pagada', 'pagada']),
  ],
  eventos: [
    { id: 1, texto: 'Subiste fotos de Fabricación en “Portón corredizo”', cuando: 'hace 20 min' },
    { id: 2, texto: 'Cayeron $3,000 de Cliente C (Fabricación)', cuando: 'hace 2 h', dinero: true },
    { id: 3, texto: 'Enviaste la cotización “Reja de ventana” a Cliente B', cuando: 'ayer' },
    { id: 4, texto: 'Cayeron $800 de Cliente E (Instalación)', cuando: 'ayer', dinero: true },
    { id: 5, texto: 'Cliente D aceptó “Pérgola del patio”', cuando: 'hace 2 días' },
  ],
};

/** Misión actual del tutorial, calculada a partir de lo que ya pasó. */
export interface Mision {
  numero: number;
  titulo: string;
  texto: string;
  objetivo: string;
}

export const TOTAL_MISIONES = 6;

export function misionDe(s: Estado): Mision | null {
  const t = s.trabajos[0];
  const m = (numero: number, titulo: string, texto: string, objetivo: string): Mision => ({
    numero,
    titulo,
    texto,
    objetivo,
  });
  const rol = (r: Rol, numero: number, titulo: string, texto: string) =>
    s.rol === r ? null : m(numero, titulo, texto, `rol-${r}`);
  /** Si la pantalla no muestra el trabajo, primero hay que abrirlo. */
  const abrir = (numero: number, titulo: string) =>
    s.vista !== 'trabajo' || s.abierto !== t.id
      ? m(numero, titulo, 'Abre el trabajo para seguir.', 'abrir-trabajo')
      : null;

  if (!t) {
    if (s.rol !== 'especialista')
      return m(1, 'Tu primera cotización', 'Vuelve a ser el especialista: toca “Mi taller”.', 'rol-especialista');
    return s.vista === 'nueva'
      ? m(1, 'Tu primera cotización', 'Ya viene llenada. Cambia los montos si quieres y mándala.', 'enviar')
      : m(1, 'Tu primera cotización', 'Tu taller está vacío. Crea la cotización del portón de la señora Méndez.', 'nueva');
  }

  if (t.estado === 'enviada') {
    const titulo = 'Ponte en los zapatos del cliente';
    return (
      rol('cliente', 2, titulo, 'Mandada. Ahora cámbiate a “Cliente” para ver lo que le llegó.') ??
      m(2, titulo, 'Así lo ve en su celular, sin instalar nada. Acepta la cotización.', 'aceptar')
    );
  }

  const i = t.etapas.findIndex((e) => e.estado !== 'pagada');
  if (i === -1) return null;
  const e = t.etapas[i];
  const numero = i === 0 ? 3 : i === 1 ? (e.estado === 'en_obra' ? 4 : 5) : 6;

  if (s.cobrando) {
    return m(numero, 'Cobro CoDi', 'Este es el momento. Confirma el pago como si fueras el banco del cliente.', 'confirmar');
  }
  if (e.estado === 'en_obra') {
    const titulo = i === 1 ? 'Enseña el avance' : 'Termina el trabajo';
    return (
      rol('especialista', numero, titulo, 'A trabajar. Regresa a “Mi taller” para mandar fotos de lo que hiciste.') ??
      abrir(numero, titulo) ??
      m(numero, titulo, e.cambios ? 'Pidió cambios. Corrige y sube fotos otra vez.' : `Terminaste ${e.nombre.toLowerCase()}. Sube la foto.`, 'subir')
    );
  }
  const titulo = e.estado === 'revision' ? 'Aprobar y cobrar' : i === 0 ? 'El primer cobro' : 'Cobrar el siguiente pago';
  return (
    rol('cliente', numero, titulo, 'Le toca al cliente. Cámbiate a “Cliente”.') ??
    abrir(numero, titulo) ??
    (e.estado === 'revision'
      ? m(numero, titulo, 'Revisa la foto. Si está bien, apruébala para pagar esta parte.', 'aprobar')
      : m(numero, titulo, i === 0 ? 'Paga el anticipo con CoDi.' : 'Paga esta parte con CoDi.', 'pagar'))
  );
}
