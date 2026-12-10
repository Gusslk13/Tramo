import type { MensajeChat, OfertaPersonalizada } from '@/lib/types';

/**
 * Datos de demostración del chat del cliente.
 * Aquí "yo" es quien contrata y "otro" es el especialista.
 */

export function conversacionCliente(nombre: string): MensajeChat[] {
  return [
    { id: 'c1', autor: 'yo', texto: 'Hola, necesito un portón corredizo de 3.5 metros. ¿Me puedes cotizar?', hora: '10:02' },
    { id: 'c2', autor: 'otro', texto: `Claro, soy de ${nombre}. Paso a medir y te mando la oferta por aquí.`, hora: '10:05' },
    { id: 'c3', autor: 'sistema', texto: 'Visita de diagnóstico realizada', hora: 'Ayer' },
    {
      id: 'c4',
      autor: 'otro',
      hora: '18:40',
      oferta: ofertaPorProfesionista[nombre] ?? ofertaBase,
    },
  ];
}

const ofertaBase: OfertaPersonalizada = {
  id: 'of-base',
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
};

const ofertaPorProfesionista: Record<string, OfertaPersonalizada> = {
  'Herrería Quiroz': ofertaBase,
  'Herrería Mendoza': {
    ...ofertaBase,
    id: 'of-mendoza',
    monto_total: 10900,
    etapas: [
      { nombre: 'Anticipo', monto: 5450 },
      { nombre: 'Fabricación e instalación', monto: 5450 },
    ],
    dias_entrega: 18,
  },
  'Forja Aguilar': {
    ...ofertaBase,
    id: 'of-aguilar',
    monto_total: 13800,
    etapas: [
      { nombre: 'Anticipo', monto: 4140 },
      { nombre: 'Fabricación', monto: 5520 },
      { nombre: 'Instalación', monto: 4140 },
    ],
    dias_entrega: 9,
  },
};

/** Las tres ofertas que el cliente pidió para el mismo trabajo. */
export const cotizacionesParaComparar: { slug: string; oferta: OfertaPersonalizada }[] = [
  { slug: 'herreria-quiroz', oferta: ofertaPorProfesionista['Herrería Quiroz'] },
  { slug: 'herreria-mendoza', oferta: ofertaPorProfesionista['Herrería Mendoza'] },
  { slug: 'forja-aguilar', oferta: ofertaPorProfesionista['Forja Aguilar'] },
];
