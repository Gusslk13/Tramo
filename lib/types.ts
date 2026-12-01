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
