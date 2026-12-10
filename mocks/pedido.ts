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
      monto_total: 12000,
      modalidad: 'por_etapas',
      etapas: [
        { nombre: 'Anticipo y material', monto: 4000 },
        { nombre: 'Fabricación', monto: 5000 },
        { nombre: 'Instalación', monto: 3000 },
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
    descripcion: '$4,000.00 directo a la cuenta de Ramiro.',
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
    descripcion: '$5,000.00 cuando apruebes el avance.',
    situacion: 'pendiente',
    estado: 'pendiente',
  },
  { id: 'h5', titulo: 'Instalación y entrega', situacion: 'pendiente' },
];

export const solicitudEjemplo: SolicitudPagoCodi = {
  monto: 5000,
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
  monto: 5000,
  comision: 0,
  beneficiario: 'Herrería Quiroz',
  pagador: 'Cliente de ejemplo',
  metodo: 'CoDi',
  referencia: '4821907',
};

import type { PedidoCliente } from '@/lib/types';

/** Pedidos de demostración para "Mis pedidos". */
export const pedidosEjemplo: PedidoCliente[] = [
  {
    id: 'ped-porton',
    titulo: 'Portón corredizo 3.5 m',
    profesionista_slug: 'herreria-quiroz',
    profesionista_nombre: 'Herrería Quiroz',
    estado: 'en_revision',
    estado_texto: 'Avance por revisar',
    monto_total: 12000,
    etapas: [
      { nombre: 'Anticipo y material', monto: 4000, estado: 'pagado' },
      { nombre: 'Fabricación', monto: 5000, estado: 'en_revision' },
      { nombre: 'Instalación', monto: 3000, estado: 'pendiente' },
    ],
    hitos: hitosEjemplo,
    materiales: [
      { id: 'mat1', concepto: 'Perfil tubular y lámina calibre 14', monto: 2760, fecha_ticket: '28 nov' },
      { id: 'mat2', concepto: 'Rieles, ruedas y herrajes', monto: 1240, fecha_ticket: '29 nov' },
    ],
    garantia: { meses: 6, cubre: 'soldadura y chapa', vigente_hasta: 'Se activa al entregar' },
    recibos: [
      {
        ...reciboEjemplo,
        folio: 'TR-000121',
        fecha: '28 nov 2026, 19:14',
        etapa: 'Anticipo y material',
        monto: 4000,
        referencia: '4819002',
      },
    ],
  },
  {
    id: 'ped-reja',
    titulo: 'Reja de ventana',
    profesionista_slug: 'herreria-quiroz',
    profesionista_nombre: 'Herrería Quiroz',
    estado: 'pagado',
    estado_texto: 'Entregado y pagado',
    monto_total: 1800,
    etapas: [{ nombre: 'Pago único', monto: 1800, estado: 'pagado' }],
    hitos: [
      { id: 'r1', titulo: 'Cotización aceptada', fecha: '2 nov, 12:10', situacion: 'hecho' },
      {
        id: 'r2',
        titulo: 'Pago único con CoDi',
        descripcion: '$1,800.00 directo a la cuenta de Ramiro.',
        fecha: '2 nov, 12:12',
        situacion: 'hecho',
        estado: 'pagado',
      },
      { id: 'r3', titulo: 'Reja instalada y entregada', fecha: '6 nov, 17:30', situacion: 'hecho' },
    ],
    materiales: [{ id: 'mat3', concepto: 'Varilla cuadrada y esmalte', monto: 560, fecha_ticket: '3 nov' }],
    garantia: { meses: 6, cubre: 'soldadura y chapa', vigente_hasta: '6 may 2027' },
    recibos: [
      {
        ...reciboEjemplo,
        folio: 'TR-000094',
        fecha: '2 nov 2026, 12:12',
        etapa: 'Pago único',
        concepto: 'Reja de ventana',
        monto: 1800,
        referencia: '4770311',
      },
    ],
  },
];
