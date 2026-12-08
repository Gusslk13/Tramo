import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServiceSupabase } from '@/lib/supabase';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import { StatusBadge } from '@/components/StatusBadge';

export const revalidate = 0;

export default async function CotizacionClientePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const supabase = getServiceSupabase();
  const { data } = await supabase
    .from('proyectos')
    .select('id, token_publico, titulo, descripcion, cliente_nombre, monto_total, estado, fecha_aceptacion, especialista:especialistas(nombre_negocio), etapas(*)' as string)
    .eq('token_publico', token)
    .single();
  const proyecto = data as any;

  if (!proyecto) {
    notFound();
  }

  const etapas = proyecto.etapas ? [...proyecto.etapas].sort((a: any, b: any) => a.numero - b.numero) : [];
  const etapaAnticipo = etapas[0];
  const yaAceptada = proyecto.estado !== 'enviada' && proyecto.estado !== 'borrador';
  const anticipoPagado = etapaAnticipo?.estado === 'pagada';

  return (
    <div className="flex flex-col relative pb-28">
      {/* Header Barragán para el cliente */}
      <HeaderBarragan
        tag="Cotización de trabajo formal"
        title={proyecto.titulo}
        subtitle={`Preparada por ${proyecto.especialista?.nombre_negocio || 'Herrería Hernández'}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Tarjeta de resumen para el cliente */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Cliente</span>
              <h2 className="font-title text-title-lg text-on-surface">
                {proyecto.cliente_nombre}
              </h2>
            </div>
            <div className="text-right">
              <span className="font-label text-label-sm text-on-surface-variant">Total acordado</span>
              <p className="font-headline text-headline-lg text-secondary tabular-nums">
                ${Number(proyecto.monto_total).toLocaleString('es-MX')} <span className="text-[12px] font-normal text-on-surface-variant">MXN</span>
              </p>
            </div>
          </div>

          {proyecto.descripcion && (
            <p className="font-body text-body-md text-on-surface-variant pt-gutter-xs border-t border-outline-variant">
              {proyecto.descripcion}
            </p>
          )}
        </section>

        {/* Desglose de etapas */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-headline-sm text-on-surface">
              Etapas acordadas ({etapas.length})
            </h3>
            <span className="font-label text-label-sm text-on-surface-variant">
              Pago por entrega
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {etapas.map((etapa: any) => (
              <article
                key={etapa.id}
                className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="font-label text-label-xs font-bold text-primary uppercase tracking-wider">
                      Etapa {etapa.numero} {etapa.numero === 1 ? '· Anticipo' : ''}
                    </span>
                    <h4 className="font-title text-title-md text-on-surface mt-0.5">
                      {etapa.nombre}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="font-headline text-headline-sm text-secondary tabular-nums">
                      ${Number(etapa.monto).toLocaleString('es-MX')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-gutter-xs mt-1 border-t border-surface-container-high text-[12px]">
                  <span className="text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">timer</span>
                    <span>Entrega: {etapa.dias_entrega} días hábiles</span>
                  </span>
                  <StatusBadge status={etapa.estado} />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Cómo funciona el cobro directo en Tramo */}
        <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm text-xs text-on-surface-variant">
          <div className="flex items-center gap-gutter-xs font-label text-label-md text-secondary">
            <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
            <span>Trato directo y sin intermediarios</span>
          </div>
          <p className="leading-relaxed">
            Cada pago se realiza mediante <strong>CoDi (Banco de México)</strong> directo de tu banco a la cuenta de <strong>{proyecto.especialista?.nombre_negocio || 'Herrería Hernández'}</strong>. Sin comisiones bancarias ni cobros ocultos.
          </p>
          <div className="flex items-center gap-2 pt-1 font-label text-label-sm text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
            <span>Revisas fotos de avance antes de pagar cada etapa.</span>
          </div>
        </section>

        {/* Botón de acción */}
        <div className="pt-2">
          {!anticipoPagado ? (
            <Link
              href={`/c/${token}/pagar?etapaId=${etapaAnticipo?.id}`}
              className="w-full min-h-[52px] rounded-full bg-primary text-on-primary font-label text-label-lg shadow-lg flex items-center justify-center gap-gutter-sm hover:opacity-95 active:scale-98 transition"
            >
              <span className="material-symbols-outlined text-[20px]">qr_code_2</span>
              <span>
                Aceptar y pagar anticipo (${Number(etapaAnticipo?.monto).toLocaleString('es-MX')} CoDi)
              </span>
            </Link>
          ) : (
            <Link
              href={`/c/${token}/pedido`}
              className="w-full min-h-[52px] rounded-full bg-secondary text-on-secondary font-label text-label-lg shadow-lg flex items-center justify-center gap-gutter-sm hover:opacity-95 active:scale-98 transition"
            >
              <span className="material-symbols-outlined text-[20px]">checklist</span>
              <span>Ver seguimiento del pedido y avances</span>
            </Link>
          )}

          <p className="text-center font-label text-label-sm text-on-surface-variant mt-2">
            Directo a la cuenta de {proyecto.especialista?.nombre_negocio || 'Herrería Hernández'} · Sin comisión
          </p>
        </div>
      </main>
    </div>
  );
}
