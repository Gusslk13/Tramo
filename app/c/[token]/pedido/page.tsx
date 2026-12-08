import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServiceSupabase } from '@/lib/supabase';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgressBar } from '@/components/StageProgressBar';
import { esProyectoDemo } from '@/lib/format';

export const revalidate = 0;

export default async function PaginaPedidoClientePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const supabase = getServiceSupabase();
  const { data } = await supabase
    .from('proyectos')
    .select('id, token_publico, titulo, descripcion, cliente_nombre, monto_total, estado, fecha_aceptacion, especialista:especialistas(nombre_negocio), etapas(*), avances(*), linea_tiempo(*)' as string)
    .eq('token_publico', token)
    .single();
  const proyecto = data as any;

  if (!proyecto) notFound();

  const etapas = proyecto.etapas ? [...proyecto.etapas].sort((a: any, b: any) => a.numero - b.numero) : [];
  const eventos = proyecto.linea_tiempo ? [...proyecto.linea_tiempo].sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) : [];

  // Encontrar la etapa activa que requiere atención
  const etapaEnRevision = etapas.find((e: any) => e.estado === 'en_revision');
  const etapaPorPagar = etapas.find((e: any) => e.estado === 'pendiente' && e.numero === 1);

  return (
    <div className="flex flex-col relative pb-28">
      <HeaderBarragan
        tag="Línea de tiempo del pedido"
        title={proyecto.titulo}
        backHref={`/c/${token}`}
        demo={esProyectoDemo(proyecto.id)}
        subtitle={`Cliente: ${proyecto.cliente_nombre} · ${proyecto.especialista?.nombre_negocio || 'Herrería Hernández'}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Banner de acción urgente si hay un avance por revisar */}
        {etapaEnRevision && (
          <div className="bg-warning-container text-on-warning-container border-2 border-warning rounded-xl p-gutter-md flex flex-col gap-gutter-sm shadow-md animate-fadeIn">
            <div className="flex items-center gap-gutter-xs font-bold text-label-md">
              <span className="material-symbols-outlined text-[20px]">notifications_active</span>
              <span>¡Nuevo avance listo para tu revisión!</span>
            </div>
            <p className="text-body-md text-on-warning-container">
              El especialista subió fotos de la <strong>Etapa {etapaEnRevision.numero}: {etapaEnRevision.nombre}</strong>. Revisa la entrega para confirmar y proceder al pago con CoDi.
            </p>
            <Link
              href={`/c/${token}/revisar?etapaId=${etapaEnRevision.id}`}
              className="mt-1 w-full py-2.5 rounded-full bg-secondary text-on-secondary font-label text-label-md text-center shadow-sm flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-[18px]">photo_library</span>
              <span>Revisar fotos de avance</span>
            </Link>
          </div>
        )}

        {/* Resumen de avance del trabajo */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-secondary">
              Progreso de la chamba
            </h2>
            <span className="font-headline text-headline-sm text-secondary tabular-nums">
              ${Number(proyecto.monto_total).toLocaleString('es-MX')} MXN
            </span>
          </div>

          <StageProgressBar etapas={etapas} />
        </section>

        {/* Lista de etapas con estado */}
        <section className="flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-on-surface">
            Etapas acordadas
          </h3>

          <div className="flex flex-col gap-gutter-sm">
            {etapas.map((etapa: any) => {
              const tieneAvance = proyecto.avances?.some((a: any) => a.etapa_id === etapa.id);

              return (
                <div
                  key={etapa.id}
                  className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-primary uppercase">
                        Etapa {etapa.numero}
                      </span>
                      <h4 className="font-title text-title-md text-on-surface">
                        {etapa.nombre}
                      </h4>
                    </div>
                    <span className="font-headline text-headline-sm text-secondary tabular-nums">
                      ${Number(etapa.monto).toLocaleString('es-MX')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-gutter-xs mt-1 border-t border-surface-container-high">
                    <StatusBadge status={etapa.estado} />

                    {/* Botones de acción según el estado */}
                    {etapa.estado === 'en_revision' && (
                      <Link
                        href={`/c/${token}/revisar?etapaId=${etapa.id}`}
                        className="px-3 py-1 rounded-full bg-warning text-on-warning font-label text-label-xs font-bold flex items-center gap-1 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[14px]">visibility</span>
                        <span>Revisar avance</span>
                      </Link>
                    )}

                    {etapa.estado === 'pendiente' && etapa.numero === 1 && (
                      <Link
                        href={`/c/${token}/pagar?etapaId=${etapa.id}`}
                        className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-xs font-bold flex items-center gap-1 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[14px]">payments</span>
                        <span>Pagar anticipo</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Línea de tiempo con todo lo acordado, entregado y pagado */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-headline-sm text-on-surface">
              Registro del trabajo
            </h3>
            <span className="font-label text-label-sm text-on-surface-variant">
              Línea de tiempo
            </span>
          </div>

          <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
            {eventos.map((evt: any, idx: number) => {
              const isLast = idx === eventos.length - 1;
              let iconName = 'info';
              let iconColor = 'text-primary bg-primary-container';

              if (evt.tipo_evento.includes('pagad')) {
                iconName = 'verified';
                iconColor = 'text-success bg-success-container';
              } else if (evt.tipo_evento === 'avance_subido') {
                iconName = 'photo_camera';
                iconColor = 'text-warning bg-warning-container';
              } else if (evt.tipo_evento === 'cambios_solicitados') {
                iconName = 'build';
                iconColor = 'text-error bg-error-container';
              }

              return (
                <div key={evt.id || idx} className="flex gap-gutter-sm relative">
                  {!isLast && (
                    <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-outline-variant -ml-[1px]" />
                  )}

                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${iconColor}`}>
                    <span className="material-symbols-outlined text-[16px]">{iconName}</span>
                  </div>

                  <div className="flex flex-col gap-0.5 min-w-0 pb-gutter-md">
                    <span className="font-title text-title-sm text-on-surface font-bold">
                      {evt.titulo}
                    </span>
                    <p className="font-body text-body-md text-on-surface-variant text-xs leading-relaxed">
                      {evt.descripcion}
                    </p>
                    <span className="font-mono text-[10px] text-on-surface-variant mt-1">
                      {new Date(evt.created_at).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {evt.autor === 'cliente' ? 'Cliente' : evt.autor === 'especialista' ? 'Especialista' : 'Sistema CoDi'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <p className="text-center font-label text-label-sm text-on-surface-variant">
          Directo a la cuenta de {proyecto.especialista?.nombre_negocio || 'Herrería Hernández'} · Sin comisión
        </p>
      </main>
    </div>
  );
}
