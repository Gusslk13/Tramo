/**
 * Comprueba qué puede hacer la llave pública en la base.
 *
 *   node scripts/probar-permisos.mjs
 *
 * Lee .env.local, crea un pedido desechable con la llave de servicio, intenta
 * leerlo y cambiarlo con la llave pública y al final borra todo lo que creó.
 * Nunca imprime las llaves.
 */
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]),
);
const url = env.NEXT_PUBLIC_SUPABASE_URL;
if (!url || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Faltan variables de Supabase en .env.local');
  process.exit(2);
}
const opciones = { auth: { persistSession: false } };
const publica = createClient(url, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, opciones);
const servidor = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, opciones);

const MARCA = 'prueba-permisos';
let fallas = 0;
const anotar = (bien, texto, detalle = '') => {
  if (!bien) fallas++;
  console.log(`${bien ? 'BIEN ' : 'FALLA'}  ${texto}${detalle ? `  [${detalle}]` : ''}`);
};
const exigir = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

/** La escritura debe dar error; si devuelve filas o nada, la puerta sigue abierta. */
async function debeRechazar(texto, consulta) {
  const { error } = await consulta;
  anotar(Boolean(error), `rechaza ${texto}`, error ? `${error.code} ${error.message}` : 'la base lo aceptó');
}

const proyecto = exigir(
  await servidor
    .from('proyectos')
    .insert({ token_publico: `${MARCA}-${Date.now()}`, titulo: MARCA, cliente_nombre: MARCA, monto_total: 1 })
    .select()
    .single(),
);

try {
  const etapa = exigir(
    await servidor.from('etapas').insert({ proyecto_id: proyecto.id, numero: 1, nombre: MARCA, monto: 1 }).select().single(),
  );

  console.log('\nEscrituras con la llave pública');
  await debeRechazar('marcar la etapa como "pagada"', publica.from('etapas').update({ estado: 'pagada' }).eq('id', etapa.id).select());
  const despues = exigir(await servidor.from('etapas').select('estado').eq('id', etapa.id).single());
  anotar(despues.estado === 'pendiente', 'la etapa sigue igual', `estado = ${despues.estado}`);
  await debeRechazar('inventar un pago PAID', publica.from('pagos_codi').insert({ etapa_id: etapa.id, proyecto_id: proyecto.id, tipo: 'PN', monto: 1, estado: 'PAID', concepto: MARCA }));
  await debeRechazar('cambiar el proyecto', publica.from('proyectos').update({ estado: 'completada' }).eq('id', proyecto.id).select());
  await debeRechazar('crear una etapa', publica.from('etapas').insert({ proyecto_id: proyecto.id, numero: 2, nombre: MARCA, monto: 1 }));
  await debeRechazar('escribir en la línea de tiempo', publica.from('linea_tiempo').insert({ proyecto_id: proyecto.id, tipo_evento: 'etapa_pagada', titulo: MARCA }));
  await debeRechazar('subir un avance', publica.from('avances').insert({ etapa_id: etapa.id, proyecto_id: proyecto.id, notas: MARCA }));
  await debeRechazar('borrar la etapa', publica.from('etapas').delete().eq('id', etapa.id).select());
  await debeRechazar('crear un perfil', publica.from('profesionistas').insert({ slug: MARCA, nombre_negocio: MARCA, titular: MARCA, oficio: MARCA, especialidad: MARCA, descripcion: MARCA }));

  console.log('\nLecturas privadas con la llave pública');
  for (const tabla of ['proyectos', 'etapas', 'avances', 'linea_tiempo', 'pagos_codi', 'especialistas', 'solicitudes', 'mensajes', 'materiales']) {
    const { data, error } = await publica.from(tabla).select('*').limit(1);
    anotar(Boolean(error), `no deja leer ${tabla}`, error ? error.code : `devolvió ${data.length} fila(s)`);
  }

  console.log('\nCatálogo público (sí se debe poder leer)');
  for (const tabla of ['profesionistas', 'portafolio', 'servicios', 'paquetes', 'resenas']) {
    const { error } = await publica.from(tabla).select('*').limit(1);
    anotar(!error, `lee ${tabla}`, error?.message);
  }
} finally {
  // Limpieza, incluso de lo que la llave pública haya logrado escribir.
  await servidor.from('pagos_codi').delete().eq('proyecto_id', proyecto.id);
  await servidor.from('proyectos').delete().eq('id', proyecto.id);
  await servidor.from('profesionistas').delete().eq('slug', MARCA);
  console.log('\nDatos de prueba borrados.');
}

console.log(fallas ? `\n${fallas} comprobación(es) fallaron.` : '\nTodo correcto: la llave pública solo lee el catálogo.');
process.exit(fallas ? 1 : 0);
