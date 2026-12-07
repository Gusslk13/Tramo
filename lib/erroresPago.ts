/**
 * Errores de cobro: el detalle técnico de Pey (ruta, código HTTP, JSON, requestId)
 * solo va al registro del servidor. A la pantalla llega un mensaje claro en español.
 * Este archivo no importa nada del servidor: también lo usan los componentes.
 */

export type CodigoErrorPago =
  | 'sin-codi'
  | 'telefono'
  | 'no-disponible'
  | 'expirado'
  | 'limite'
  | 'caido'
  | 'pin'
  | 'otro';

/** Qué botón ofrecer junto al mensaje. */
export type AccionErrorPago = 'qr' | 'reintentar' | null;

export interface InfoErrorPago {
  codigo: CodigoErrorPago;
  titulo: string;
  mensaje: string;
  accion: AccionErrorPago;
}

const MENSAJES: Record<CodigoErrorPago, Omit<InfoErrorPago, 'codigo'>> = {
  'sin-codi': {
    titulo: 'Este número no tiene CoDi',
    mensaje: 'Este número no tiene CoDi activado. Activa CoDi en la app de tu banco o paga con el código QR.',
    accion: 'qr',
  },
  telefono: {
    titulo: 'Revisa el número',
    mensaje: 'Revisa el número: deben ser 10 dígitos, sin lada ni espacios.',
    accion: null,
  },
  'no-disponible': {
    titulo: 'CoDi aún no está disponible',
    mensaje: 'Los cobros con CoDi aún no están disponibles para este negocio. Intenta más tarde.',
    accion: null,
  },
  expirado: {
    titulo: 'El cobro expiró',
    mensaje: 'El cobro expiró. Genera uno nuevo para continuar.',
    accion: 'reintentar',
  },
  limite: {
    titulo: 'Demasiados intentos',
    mensaje: 'Demasiados intentos. Espera unos segundos e intenta de nuevo.',
    accion: 'reintentar',
  },
  caido: {
    titulo: 'Sin conexión con pagos',
    mensaje: 'No pudimos conectar con el servicio de pagos. Intenta de nuevo o paga con el código QR.',
    accion: 'qr',
  },
  pin: { titulo: 'PIN incorrecto', mensaje: 'PIN incorrecto.', accion: null },
  otro: {
    titulo: 'No se generó el cobro',
    mensaje: 'No pudimos generar el cobro. Intenta de nuevo.',
    accion: 'reintentar',
  },
};

export const infoErrorPago = (codigo: CodigoErrorPago): InfoErrorPago => ({ codigo, ...MENSAJES[codigo] });

/** Error de la API de Pey con todo su detalle, para el registro del servidor. */
export class ErrorPey extends Error {
  constructor(
    public ruta: string,
    public status: number,
    public cuerpo: unknown,
  ) {
    super(`Error en Pey API ${ruta}: ${status} - ${JSON.stringify(cuerpo)}`);
    this.name = 'ErrorPey';
  }
}

/** Pey no contestó dentro del tiempo que le damos. */
export class ErrorPeyTiempo extends Error {
  constructor(ruta = '') {
    super(`Pey no respondió a tiempo ${ruta}`.trim());
    this.name = 'ErrorPeyTiempo';
  }
}

const sinAcentos = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function textoDePey(cuerpo: unknown): string {
  if (!cuerpo || typeof cuerpo !== 'object') return String(cuerpo ?? '');
  const e = (cuerpo as { error?: unknown; message?: unknown }).error ?? cuerpo;
  if (typeof e === 'string') return e;
  const { message = '', type = '', code = '' } = e as Record<string, unknown>;
  return `${message} ${type} ${code}`;
}

/** Decide qué le pasó al cobro, sin exponer nada técnico. */
export function clasificarErrorPago(e: unknown): CodigoErrorPago {
  if (e instanceof ErrorPeyTiempo) return 'caido';
  if (e instanceof DOMException && (e.name === 'TimeoutError' || e.name === 'AbortError')) return 'caido';
  if (e instanceof TypeError) return 'caido'; // fetch sin red

  if (e instanceof ErrorPey) {
    const t = sinAcentos(textoDePey(e.cuerpo));
    if (/no esta registrad|not registered|no registrad/.test(t)) return 'sin-codi';
    if (/expir/.test(t)) return 'expirado';
    if (/(telefono|phone|celular)/.test(t) && /(invalid|formato|format|digit|longitud|length)/.test(t)) return 'telefono';
    if (
      (/codi/.test(t) && /(habilit|activ|enabled|disabled|permis|not allowed)/.test(t)) ||
      /(cuenta|account).*(no .*activ|inactiv|habilit)/.test(t)
    )
      return 'no-disponible';
    if (e.status === 429) return 'limite';
    if (e.status === 401 || e.status === 403) return 'no-disponible';
    if (e.status >= 500 || e.status === 0) return 'caido';
    return 'otro';
  }
  return 'otro';
}

export const traducirErrorPago = (e: unknown) => infoErrorPago(clasificarErrorPago(e));

/**
 * Para las rutas: registra el error completo en el servidor y responde
 * solo con el mensaje traducido.
 */
export function responderErrorPago(e: unknown, donde: string) {
  console.error(`[pagos] ${donde}:`, e instanceof Error ? e.message : e);
  const info = traducirErrorPago(e);
  const status = info.codigo === 'limite' ? 429 : info.codigo === 'caido' ? 503 : 502;
  return Response.json({ error: info.mensaje, ...info }, { status });
}

/** Texto que parece técnico (JSON, rutas, códigos): nunca se muestra tal cual. */
const pareceTecnico = (t: string) => /[{}[\]]|https?:|\/[a-z]|requestid|api|\b[45]\d\d\b|error en|stack/i.test(t);

/**
 * Para el navegador: convierte la respuesta de error de nuestras rutas
 * (o un fallo de red) en el aviso que se pinta.
 */
export function infoDesdeRespuesta(json: unknown, status: number): InfoErrorPago {
  const j = (json && typeof json === 'object' ? json : {}) as Partial<InfoErrorPago> & { error?: string; pin?: boolean };
  if (j.codigo && j.codigo in MENSAJES) return infoErrorPago(j.codigo);
  const texto = typeof j.error === 'string' ? j.error.trim() : '';
  const legible = texto && !pareceTecnico(texto);
  if (j.pin && legible) {
    const base = infoErrorPago(status === 429 ? 'limite' : 'pin');
    return { ...base, mensaje: texto, accion: null };
  }
  if (j.pin && status === 401) return infoErrorPago('pin');
  if (status === 429) return infoErrorPago('limite');
  if (status >= 500 && !j.error) return infoErrorPago('caido');
  if (texto && !pareceTecnico(texto)) {
    return { codigo: 'otro', titulo: status === 400 ? 'Revisa los datos' : MENSAJES.otro.titulo, mensaje: texto, accion: null };
  }
  return infoErrorPago('otro');
}

/** Error que viaja del fetch a la pantalla con su aviso ya traducido. */
export class ErrorConAviso extends Error {
  constructor(public info: InfoErrorPago) {
    super(info.mensaje);
    this.name = 'ErrorConAviso';
  }
}

export const avisoDe = (e: unknown): InfoErrorPago => (e instanceof ErrorConAviso ? e.info : traducirErrorPago(e));
