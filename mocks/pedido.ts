import type { HitoLineaTiempo, MensajeChat, ReciboPago, SolicitudPagoCodi } from '@/lib/types';

/** Datos de demostración del chat, la línea de tiempo y el pago. */

export const chatEjemplo: MensajeChat[] = [
  { id: 'm1', autor: 'otro', texto: 'Hola, vi tu portón en el perfil. ¿Me puedes cotizar uno de 3.5 metros?', hora: '10:02' },
  { id: 'm2', autor: 'yo', texto: 'Claro. Paso mañana a medir y te mando la oferta por aquí.', hora: '10:05' },
  { id: 'm3', autor: 'sistema', texto: 'Visita de diagnóstico reservada para mañana a las 11:00', hora: '10:06' },
  {
    id: 'm4',
    autor: 'yo',
    hora: '18:40',
    oferta: {
      id: 'of1',
      titulo: 'Portón corredizo 3.5 m con motor',
      descripcion: 'Fabricación, instalación y motor con control remoto.',
      monto_total: 12400,
      modalidad: 'por_etapas',
      etapas: [
        { nombre: 'Anticipo', monto: 4960 },
        { nombre: 'Fabricación', monto: 4960 },
        { nombre: 'Instalación', monto: 2480 },
      ],
      dias_entrega: 12,
      estado: 'enviada',
    },
  },
];

export const hitosEjemplo: HitoLineaTiempo[] = [
  { id: 'h1', titulo: 'Cotización aceptada', fecha: '28 nov, 19:10', situacion: 'hecho' },
  {
    id: 'h2',
    titulo: 'Anticipo pagado con CoDi',
    descripcion: '$4,960.00 directo a la cuenta de Ramiro.',
    fecha: '28 nov, 19:14',
    situacion: 'hecho',
    estado: 'pagado',
  },
  {
    id: 'h3',
    titulo: 'Avance de fabricación',
    descripcion: 'Subió 4 fotos y el ticket del material.',
    fecha: 'Hoy, 10:42',
    situacion: 'actual',
    estado: 'en_revision',
  },
  {
    id: 'h4',
    titulo: 'Pago de fabricación',
    descripcion: '$4,960.00 cuando apruebes el avance.',
    situacion: 'pendiente',
    estado: 'pendiente',
  },
  { id: 'h5', titulo: 'Instalación y entrega', situacion: 'pendiente' },
];

export const solicitudEjemplo: SolicitudPagoCodi = {
  monto: 4960,
  concepto: 'Fabricación · Portón corredizo',
  beneficiario: 'Herrería Quiroz',
  metodo: 'push',
  expira_en_s: 360,
};

export const reciboEjemplo: ReciboPago = {
  folio: 'TR-000128',
  fecha: '1 dic 2026, 18:42',
  etapa: 'Fabricación',
  concepto: 'Portón corredizo 3.5 m',
  monto: 4960,
  comision: 0,
  beneficiario: 'Herrería Quiroz',
  pagador: 'Cliente de ejemplo',
  metodo: 'CoDi',
  referencia: '4821907',
};
