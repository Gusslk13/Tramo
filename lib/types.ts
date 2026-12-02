export type EstadoProyecto = 'borrador' | 'enviada' | 'aceptada' | 'en_chamba' | 'completada';
export type EstadoEtapa = 'pendiente' | 'en_chamba' | 'en_revision' | 'cambios_solicitados' | 'pagada';
export type TipoEvento = 
  | 'cotizacion_creada' 
  | 'cotizacion_aceptada' 
  | 'anticipo_pagado' 
  | 'avance_subido' 
  | 'avance_aprobado' 
  | 'cambios_solicitados' 
  | 'etapa_pagada';

export interface Especialista {
  id: string;
  nombre_negocio: string;
  nombre_titular: string;
  telefono: string;
  oficio: string;
  clabe: string;
}

export interface Proyecto {
  id: string;
  token_publico: string;
  especialista_id: string;
  titulo: string;
  descripcion: string;
  cliente_nombre: string;
  cliente_telefono: string;
  monto_total: number;
  estado: EstadoProyecto;
  fecha_aceptacion?: string;
  created_at: string;
  updated_at: string;
  etapas?: Etapa[];
  especialista?: Especialista;
  avances?: Avance[];
  linea_tiempo?: EventoLineaTiempo[];
}

export interface Etapa {
  id: string;
  proyecto_id: string;
  numero: number;
  nombre: string;
  monto: number;
  dias_entrega: number;
  estado: EstadoEtapa;
  fecha_pago?: string;
  created_at: string;
}

export interface Avance {
  id: string;
  etapa_id: string;
  proyecto_id: string;
  notas: string;
  fotos: string[];
  estado: 'en_revision' | 'aprobado' | 'cambios_solicitados';
  motivo_cambios?: string;
  fecha_aprobacion?: string;
  created_at: string;
}

export interface PagoCodi {
  id: string;
  etapa_id: string;
  proyecto_id: string;
  tipo: 'PN' | 'QR';
  pey_transaction_id?: string;
  pey_resource_id?: string;
  num_ref: string;
  monto: number;
  concepto: string;
  qr_string?: string;
  qr_image?: string;
  estado: 'PENDING' | 'PAID' | 'EXPIRED';
  expiracion_segundos: number;
  fecha_pago?: string;
  created_at: string;
}

export interface EventoLineaTiempo {
  id: string;
  proyecto_id: string;
  etapa_id?: string;
  tipo_evento: TipoEvento;
  titulo: string;
  descripcion: string;
  autor: 'especialista' | 'cliente' | 'sistema';
  created_at: string;
}

/* ════════════════════════════════════════════════════════════════════
 * Marketplace Tramo (rediseño): perfiles, servicios, chat, pagos CoDi.
 * Tipos de presentación: las pantallas los reciben por props. El backend
 * puede mapear sus filas a estas formas sin tocar los tipos de arriba.
 * ════════════════════════════════════════════════════════════════════ */

/** Estados visuales unificados para insignias (pedido, etapa o pago). */
export type EstadoVisual = 'pendiente' | 'en_revision' | 'pagado' | 'cancelado';

/** Cómo cobra el profesionista un servicio. */
export type ModalidadCobro = 'visita' | 'hora' | 'dia' | 'precio_fijo' | 'por_etapas';

export interface EtapaPaquete {
  nombre: string;
  /** 0–100; la suma de todas las etapas del paquete es 100. */
  porcentaje: number;
}

export interface Paquete {
  id: string;
  nombre: string;
  /** Precio en pesos mexicanos (MXN). */
  precio: number;
  descripcion: string;
  incluye: string[];
  etapas?: EtapaPaquete[];
  recomendado?: boolean;
}

export interface Servicio {
  id: string;
  profesionista_id: string;
  titulo: string;
  oficio: string;
  descripcion: string;
  modalidad: ModalidadCobro;
  /** Precio base mostrado como "desde". */
  desde: number;
  paquetes: Paquete[];
}

export interface GarantiaProfesionista {
  meses: number;
  cubre: string;
}

export interface TrabajoPortafolio {
  id: string;
  titulo: string;
  /** Ruta de la foto; si falta, la interfaz dibuja una pieza de color. */
  foto?: string;
  tono?: 'cobalto' | 'acento' | 'cantera' | 'claro';
}

export interface Profesionista {
  id: string;
  slug: string;
  nombre_negocio: string;
  titular: string;
  oficio: string;
  especialidad: string;
  descripcion: string;
  zona: string[];
  radio_km: number;
  distancia_km?: number;
  disponible_ahora: boolean;
  responde_en_min: number;
  /** Trabajos cuyo pago llegó por CoDi y fue confirmado por Pey. */
  trabajos_pagados_codi: number;
  anios_oficio: number;
  calificacion?: number;
  resenas_verificadas: number;
  garantia?: GarantiaProfesionista;
  preparacion: string[];
  portafolio: TrabajoPortafolio[];
  precio_desde: number;
  /** Verdadero en perfiles de ejemplo: la interfaz muestra "Datos de demostración". */
  es_demo: boolean;
}

export interface Resena {
  id: string;
  profesionista_id: string;
  autor: string;
  colonia: string;
  calificacion: number;
  texto: string;
  /** Solo pueden reseñar quienes pagaron el pedido con CoDi. */
  pagado_con_codi: boolean;
  es_demo: boolean;
}

export type AutorMensaje = 'yo' | 'otro' | 'sistema';

export interface MensajeChat {
  id: string;
  autor: AutorMensaje;
  texto?: string;
  hora: string;
  oferta?: OfertaPersonalizada;
}

export interface OfertaPersonalizada {
  id: string;
  titulo: string;
  descripcion: string;
  monto_total: number;
  modalidad: ModalidadCobro;
  etapas: { nombre: string; monto: number }[];
  dias_entrega: number;
  estado: 'enviada' | 'aceptada' | 'rechazada' | 'vencida';
}

export interface HitoLineaTiempo {
  id: string;
  titulo: string;
  descripcion?: string;
  /** Texto ya formateado, p. ej. "Hoy, 10:42". */
  fecha?: string;
  situacion: 'hecho' | 'actual' | 'pendiente';
  estado?: EstadoVisual;
}

export type MetodoCodi = 'push' | 'qr';

export interface SolicitudPagoCodi {
  monto: number;
  concepto: string;
  beneficiario: string;
  metodo: MetodoCodi;
  /** Segundos que faltan para que expire el cobro. */
  expira_en_s: number;
  /** Imagen del QR que entrega el backend (data URL); sin ella se muestra un marcador. */
  qr_image?: string;
}

export interface ReciboPago {
  folio: string;
  fecha: string;
  etapa: string;
  concepto: string;
  monto: number;
  comision: 0;
  beneficiario: string;
  pagador: string;
  metodo: 'CoDi';
  referencia: string;
}

export interface EtapaPedido {
  nombre: string;
  monto: number;
  estado: EstadoVisual;
}

export interface MaterialPedido {
  id: string;
  concepto: string;
  monto: number;
  /** Fecha ya formateada del ticket que subió el profesionista. */
  fecha_ticket: string;
}

export interface PedidoCliente {
  id: string;
  titulo: string;
  profesionista_slug: string;
  profesionista_nombre: string;
  estado: EstadoVisual;
  estado_texto: string;
  monto_total: number;
  etapas: EtapaPedido[];
  hitos: HitoLineaTiempo[];
  materiales: MaterialPedido[];
  garantia?: { meses: number; cubre: string; vigente_hasta: string };
  recibos: ReciboPago[];
}
