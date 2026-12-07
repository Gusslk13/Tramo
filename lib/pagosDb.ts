/**
 * Cómo se marca un pago como recibido. El webhook de Pey y la consulta de respaldo
 * pasan por aquí, así que los dos dejan la base exactamente igual.
 */
import { getServiceSupabase } from '@/lib/supabase';
import { consultarTransaccionPey, consultarTransaccionesQrPey } from '@/lib/pey';

type Db = ReturnType<typeof getServiceSupabase>;

/** Origen que lleva en su metadata cada cobro de prueba creado desde /dev/pagos. */
export const ORIGEN_DEV = 'tramo-dev-pagos';

/** Quita la CLABE del pagador antes de guardar o devolver un evento o transacción de Pey. */
export function sinDatosBancarios<T>(valor: T): T {
  const copia = JSON.parse(JSON.stringify(valor ?? null));
  if (copia && typeof copia === 'object' && copia.metadata && typeof copia.metadata === 'object') {
    delete copia.metadata.clabe;
  }
  return copia;
}

export interface PagoGuardado {
  id: string;
  tipo: string;
  estado: string;
  pey_transaction_id?: string | null;
  pey_resource_id?: string | null;
}

/**
 * Pregunta a Pey (solo lectura) si un cobro guardado ya está pagado.
 * Un QR se consulta por su ID de QR; una notificación push, por su transacción.
 */
export async function consultarPagoEnPey(
  pago: Pick<PagoGuardado, 'tipo' | 'pey_transaction_id' | 'pey_resource_id'>,
): Promise<{ pagado: boolean; transactionId?: string; datePaid?: number }> {
  if (pago.tipo === 'QR' && pago.pey_resource_id) {
    const { items } = await consultarTransaccionesQrPey(pago.pey_resource_id);
    const pagada = items?.find((i) => i.status === 'PAID');
    return pagada ? { pagado: true, transactionId: pagada.id, datePaid: pagada.datePaid } : { pagado: false };
  }
  if (pago.pey_transaction_id) {
    const tx = await consultarTransaccionPey(pago.pey_transaction_id);
    return tx.status === 'PAID' ? { pagado: true, transactionId: tx.id, datePaid: tx.datePaid } : { pagado: false };
  }
  return { pagado: false };
}

const aFecha = (unix?: number) => (unix ? new Date(unix * 1000).toISOString() : new Date().toISOString());

/** Marca como pagado un cobro guardado (por ejemplo, uno de /dev/pagos). */
export async function marcarPagoGuardado(
  db: Db,
  id: string,
  datos: { transactionId?: string; datePaid?: number; evento?: unknown; rawActual?: Record<string, unknown> | null },
) {
  const cambios: Record<string, unknown> = { estado: 'PAID', fecha_pago: aFecha(datos.datePaid) };
  if (datos.transactionId) cambios.pey_transaction_id = datos.transactionId;
  if (datos.evento) cambios.raw_data = { ...(datos.rawActual ?? {}), webhook: sinDatosBancarios(datos.evento) };
  await db.from('pagos_codi').update(cambios).eq('id', id).neq('estado', 'PAID');
}

/**
 * Marca una etapa como pagada, deja el aviso en la línea de tiempo y activa la siguiente.
 * Se puede llamar dos veces (webhook y consulta a la vez): solo la primera cambia algo.
 */
export async function registrarPagoEtapa(
  db: Db,
  etapaId: string,
  opciones: { via: 'webhook' | 'consulta'; transactionId?: string; datePaid?: number; evento?: unknown },
): Promise<{ estado: 'pagada' | 'ya-pagada' | 'no-existe'; etapa?: { numero: number; nombre: string } }> {
  const { data: etapa } = await db
    .from('etapas')
    .select('id, proyecto_id, numero, nombre, monto, estado')
    .eq('id', etapaId)
    .maybeSingle();
  if (!etapa) return { estado: 'no-existe' };
  if (etapa.estado === 'pagada') return { estado: 'ya-pagada', etapa };

  const ahora = aFecha(opciones.datePaid);
  // El filtro hace que, si otro proceso ya la marcó, este no repita el resto.
  const { data: cambiadas } = await db
    .from('etapas')
    .update({ estado: 'pagada', fecha_pago: ahora })
    .eq('id', etapa.id)
    .neq('estado', 'pagada')
    .select('id');
  if (!cambiadas?.length) return { estado: 'ya-pagada', etapa };

  const cobro: Record<string, unknown> = { estado: 'PAID', fecha_pago: ahora };
  if (opciones.transactionId) cobro.pey_transaction_id = opciones.transactionId;
  if (opciones.evento) cobro.raw_data = sinDatosBancarios(opciones.evento);
  await db.from('pagos_codi').update(cobro).eq('etapa_id', etapa.id).eq('estado', 'PENDING');

  const esAnticipo = etapa.numero === 1;
  const monto = `$${Number(etapa.monto).toLocaleString('es-MX')} MXN`;
  await db.from('linea_tiempo').insert({
    proyecto_id: etapa.proyecto_id,
    etapa_id: etapa.id,
    tipo_evento: esAnticipo ? 'anticipo_pagado' : 'etapa_pagada',
    titulo: esAnticipo ? 'Anticipo pagado con CoDi' : `Etapa ${etapa.numero}: ${etapa.nombre} pagada`,
    descripcion:
      opciones.via === 'webhook'
        ? `Pago confirmado de ${monto} vía CoDi. Acreditación directa e inmediata sin comisión.`
        : `Pago de ${monto} confirmado vía CoDi por consulta de transacción.`,
    autor: opciones.via === 'webhook' ? 'cliente' : 'sistema',
  });

  const { data: siguiente } = await db
    .from('etapas')
    .select('id')
    .eq('proyecto_id', etapa.proyecto_id)
    .eq('numero', etapa.numero + 1)
    .maybeSingle();
  if (siguiente) {
    await db.from('etapas').update({ estado: 'en_chamba' }).eq('id', siguiente.id);
  } else {
    await db.from('proyectos').update({ estado: 'completada' }).eq('id', etapa.proyecto_id);
  }
  return { estado: 'pagada', etapa };
}
