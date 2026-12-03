/**
 * La historia del demo: una clienta, un especialista y un portón de $12,000.
 * Todo es inventado y vive en la memoria del navegador.
 *
 * La pantalla sale de dos números (escena y momento), así que cualquier escena
 * se puede abrir directamente sin haber pasado por las anteriores.
 */
import type { OfertaPersonalizada } from '@/lib/types';
import { profesionistas } from '@/mocks/profesionistas';

export const cliente = { nombre: 'Laura Méndez', corto: 'Laura', colonia: 'Del Valle' };
export const especialista = profesionistas.find((p) => p.slug === 'herreria-quiroz')!;

export const trabajo = 'Portón corredizo de 3.5 m';

export const oferta: OfertaPersonalizada = {
  id: 'demo-oferta',
  titulo: trabajo,
  descripcion: 'Fabricación en taller, pintura anticorrosiva e instalación.',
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

export const anticipo = oferta.etapas[0];

export const mensajes = {
  pide: 'Hola, necesito un portón corredizo de 3.5 metros para mi cochera. ¿Me puede cotizar?',
  responde: 'Claro que sí. Paso a medir mañana a las 10 y le mando la oferta por aquí.',
};

export interface Escena {
  /** Quién tiene el celular en la mano. */
  quien: 'cliente' | 'especialista';
  titulo: string;
  /** Qué hacer en cada momento de la escena. */
  momentos: string[];
}

export const ESCENAS: Escena[] = [
  {
    quien: 'cliente',
    titulo: 'Laura busca un herrero',
    momentos: [
      'Toca “Buscar herrero” o escríbelo en el buscador.',
      'Abre el perfil de Herrería Quiroz.',
      'Enseña sus trabajos y toca “Pedir cotización por chat”.',
    ],
  },
  {
    quien: 'cliente',
    titulo: 'Laura pide su cotización',
    momentos: ['Manda el mensaje que ya está escrito.', 'Espera la respuesta del taller.', 'Pasa a la oferta.'],
  },
  {
    quien: 'especialista',
    titulo: 'Herrería Quiroz manda la oferta',
    momentos: [
      'Ahora es el celular del taller. Toca “Armar oferta”.',
      'Muestra los tres pagos y envíala.',
      'La oferta ya está en el chat. Regresa con Laura.',
    ],
  },
  {
    quien: 'cliente',
    titulo: 'Laura acepta y paga el anticipo',
    momentos: [
      'Toca “Aceptar y pagar anticipo”.',
      'Genera el cobro CoDi. En esta simulación no se mueve dinero.',
      'Espera la confirmación del pago.',
      'Pago confirmado. Abre el recibo.',
      'Muestra el recibo y pasa con el taller.',
    ],
  },
  {
    quien: 'especialista',
    titulo: 'Al taller le cae su pago',
    momentos: [
      'Muestra el aviso y la línea de tiempo. Luego abre “Mi QR”.',
      'Con este código lo encuentran sus clientes. Abre “Mi panel”.',
      'Aquí ve lo cobrado y lo que falta. Fin del recorrido.',
    ],
  },
];
