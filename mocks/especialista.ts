/** Datos de demostración del panel del especialista. */

export const especialistaEjemplo = {
  nombre_negocio: 'Herrería Quiroz',
  titular: 'Ramiro Quiroz',
  por_cobrar: 9940,
  cobrado_mes: 4960,
  trabajos_activos: 2,
  pagos_codi: 38,
};

export interface SolicitudNueva {
  id: string;
  cliente: string;
  colonia: string;
  resumen: string;
  hace: string;
}

export const solicitudesNuevas: SolicitudNueva[] = [
  { id: 's1', cliente: 'Cliente de ejemplo', colonia: 'Del Valle', resumen: 'Reja para ventana de 1.5 × 1.2 m', hace: 'hace 12 min' },
  { id: 's2', cliente: 'Cliente de ejemplo', colonia: 'Narvarte', resumen: 'Visita para medir un portón de 3 m', hace: 'hace 1 h' },
];

export interface TrabajoActivo {
  id: string;
  titulo: string;
  cliente: string;
  monto_total: number;
  pagado: number;
  accion: string;
  estado: 'pendiente' | 'en_revision' | 'pagado';
}

export const trabajosActivos: TrabajoActivo[] = [
  {
    id: 'ta1',
    titulo: 'Portón corredizo 3.5 m',
    cliente: 'Cliente de ejemplo',
    monto_total: 12400,
    pagado: 4960,
    accion: 'Esperando que el cliente revise la Etapa 2',
    estado: 'en_revision',
  },
  {
    id: 'ta2',
    titulo: 'Barandal de escalera',
    cliente: 'Cliente de ejemplo',
    monto_total: 7500,
    pagado: 5000,
    accion: 'Sube las fotos de la Etapa 3',
    estado: 'pendiente',
  },
];

export const oficiosDisponibles = [
  'Herrero',
  'Electricista',
  'Plomero',
  'Carpintero',
  'Albañil',
  'Pintor',
  'Técnico en aire acondicionado',
];

export interface CobroHistorial {
  folio: string;
  fecha: string;
  cliente: string;
  concepto: string;
  etapa: string;
  monto: number;
  referencia: string;
}

/** Cobros de demostración, del más reciente al más antiguo. */
export const historialCobros: CobroHistorial[] = [
  { folio: 'TR-000128', fecha: '2026-12-01', cliente: 'Cliente de ejemplo', concepto: 'Portón corredizo 3.5 m', etapa: 'Fabricación', monto: 4960, referencia: '4821907' },
  { folio: 'TR-000121', fecha: '2026-11-28', cliente: 'Cliente de ejemplo', concepto: 'Portón corredizo 3.5 m', etapa: 'Anticipo', monto: 4960, referencia: '4819002' },
  { folio: 'TR-000117', fecha: '2026-11-22', cliente: 'Cliente de ejemplo', concepto: 'Barandal de escalera', etapa: 'Armado', monto: 2500, referencia: '4801176' },
  { folio: 'TR-000109', fecha: '2026-11-15', cliente: 'Cliente de ejemplo', concepto: 'Barandal de escalera', etapa: 'Anticipo', monto: 2500, referencia: '4790452' },
  { folio: 'TR-000094', fecha: '2026-11-02', cliente: 'Cliente de ejemplo', concepto: 'Reja de ventana', etapa: 'Pago único', monto: 1800, referencia: '4770311' },
  { folio: 'TR-000081', fecha: '2026-10-19', cliente: 'Cliente de ejemplo', concepto: 'Visita de diagnóstico', etapa: 'Visita', monto: 350, referencia: '4741820' },
];

/** Trabajos que se cobran por hora o por día. */
export const trabajosPorHora = [
  { id: 'h1', titulo: 'Mantenimiento de portón · Del Valle', tarifa: 250 },
  { id: 'h2', titulo: 'Soldadura de reja · Narvarte', tarifa: 280 },
];
