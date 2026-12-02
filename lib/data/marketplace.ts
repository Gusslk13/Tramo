import { supabase } from '@/lib/supabase';
import type { Paquete, Profesionista, Resena, Servicio } from '@/lib/types';
import {
  profesionistas as profesionistasDemo,
  resenas as resenasDemo,
  servicios as serviciosDemo,
} from '@/mocks/profesionistas';

/**
 * Lectura del marketplace. Si las tablas nuevas aún no existen o están vacías
 * (no se ha corrido supabase/migrations/20261202_marketplace.sql), se devuelven
 * los datos de demostración para que la app siga funcionando.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

function aProfesionista(r: any, resenas: any[], portafolio: any[]): Profesionista {
  const propias = resenas.filter((x) => x.profesionista_id === r.id);
  const validas = propias.filter((x) => x.pagado_con_codi);
  const promedio = validas.length
    ? Math.round((validas.reduce((s, x) => s + x.calificacion, 0) / validas.length) * 10) / 10
    : undefined;
  return {
    id: r.id,
    slug: r.slug,
    nombre_negocio: r.nombre_negocio,
    titular: r.titular,
    oficio: r.oficio,
    especialidad: r.especialidad,
    descripcion: r.descripcion,
    zona: r.zona ?? [],
    radio_km: r.radio_km,
    distancia_km: r.distancia_km != null ? Number(r.distancia_km) : undefined,
    disponible_ahora: r.disponible_ahora,
    responde_en_min: r.responde_en_min,
    trabajos_pagados_codi: r.trabajos_pagados_codi,
    anios_oficio: r.anios_oficio,
    calificacion: promedio,
    resenas_verificadas: validas.length,
    garantia: r.garantia_meses ? { meses: r.garantia_meses, cubre: r.garantia_cubre ?? '' } : undefined,
    preparacion: r.preparacion ?? [],
    portafolio: portafolio
      .filter((x) => x.profesionista_id === r.id)
      .sort((a, b) => a.orden - b.orden)
      .map((x) => ({ id: x.id, titulo: x.titulo, foto: x.foto_url ?? undefined, tono: x.tono ?? undefined })),
    precio_desde: Number(r.precio_desde),
    es_demo: r.es_demo,
  };
}

export async function getProfesionistas(): Promise<Profesionista[]> {
  const [p, rs, pf] = await Promise.all([
    supabase.from('profesionistas').select('*').order('created_at'),
    supabase.from('resenas').select('profesionista_id, calificacion, pagado_con_codi'),
    supabase.from('portafolio').select('*'),
  ]);
  if (p.error || !p.data || p.data.length === 0) return profesionistasDemo;
  return p.data.map((r: any) => aProfesionista(r, (rs.data as any[]) ?? [], (pf.data as any[]) ?? []));
}

export async function getProfesionista(slug: string): Promise<Profesionista | undefined> {
  const todos = await getProfesionistas();
  return todos.find((p) => p.slug === slug);
}

function aServicio(s: any, paquetes: any[]): Servicio {
  return {
    id: s.id,
    profesionista_id: s.profesionista_id,
    titulo: s.titulo,
    oficio: s.oficio,
    descripcion: s.descripcion,
    modalidad: s.modalidad,
    desde: Number(s.desde),
    paquetes: paquetes
      .filter((q) => q.servicio_id === s.id)
      .sort((a, b) => a.orden - b.orden)
      .map(
        (q): Paquete => ({
          id: q.id,
          nombre: q.nombre,
          precio: Number(q.precio),
          descripcion: q.descripcion,
          incluye: q.incluye ?? [],
          etapas: q.etapas ?? undefined,
          recomendado: q.recomendado || undefined,
        }),
      ),
  };
}

export async function getServicios(): Promise<Servicio[]> {
  const [s, q] = await Promise.all([
    supabase.from('servicios').select('*').order('created_at'),
    supabase.from('paquetes').select('*'),
  ]);
  if (s.error || !s.data || s.data.length === 0) return serviciosDemo;
  return s.data.map((x: any) => aServicio(x, (q.data as any[]) ?? []));
}

export async function getServicio(id: string): Promise<Servicio | undefined> {
  const todos = await getServicios();
  return todos.find((s) => s.id === id);
}

export async function getResenas(profesionistaId: string): Promise<Resena[]> {
  const r = await supabase
    .from('resenas')
    .select('id, profesionista_id, autor, colonia, calificacion, texto, pagado_con_codi, es_demo')
    .eq('profesionista_id', profesionistaId)
    .order('created_at', { ascending: false });
  if (r.error || !r.data || r.data.length === 0) {
    return resenasDemo.filter((x) => x.profesionista_id === profesionistaId);
  }
  return r.data as Resena[];
}
