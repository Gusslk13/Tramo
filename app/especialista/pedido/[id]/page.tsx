import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServiceSupabase } from '@/lib/supabase';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import { BottomNav } from '@/components/BottomNav';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgressBar } from '@/components/StageProgressBar';
import { esProyectoDemo } from '@/lib/format';

export const revalidate = 0;

export default async function PedidoEspecialistaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = getServiceSupabase();
  const { data: proyecto } = await supabase
    .from('proyectos')
    .select('*, etapas(*), avances(*), linea_tiempo(*)')
    .eq('id', id)
    .single();

  if (!proyecto) notFound();

  const etapas = proyecto.etapas ? [...proyecto.etapas].sort((a: any, b: any) => a.numero - b.numero) : [];
  const eventos = proyecto.linea_tiempo ? [...proyecto.linea_tiempo].sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) : [];

  // Las etapas van en orden: solo cuenta la primera que aún no está pagada.
  // Así nunca se puede subir la Etapa 3 mientras la 2 siga sin cobrarse.
  const etapaActual = etapas.find((e: any) => e.estado !== 'pagada');
  const etapaEnRevision = etapaActual?.estado === 'en_revision' ? etapaActual : null;
  const etapaParaSubir =
    etapaActual && etapaActual.estado !== 'en_revision' ? etapaActual : null;

  return (
    <div className="flex flex-col relative pb-32">
      <HeaderBarragan
        tag="Taller · Vista especialista"
        title={proyecto.titulo}
        backHref="/especialista/panel"
        demo={esProyectoDemo(proyecto.id)}
        subtitle={`Cliente: ${proyecto.cliente_nombre} · ${proyecto.cliente_telefono}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Acciones de WhatsApp y Compartir link */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">Link del cliente</span>
            <span className="font-mono text-xs text-primary font-bold">/c/{proyecto.token_publico}</span>
          </div>
          <div className="grid grid-cols-2 gap-gutter-xs">
            <a
              href={`https://wa.me/52${proyecto.cliente_telefono.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 rounded-full bg-success text-on-success font-label text-label-xs flex items-center justify-center gap-1 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
              <span>WhatsApp cliente</span>
            </a>
            <Link
              href={`/c/${proyecto.token_publico}`}
              target="_blank"
              className="py-2 px-3 rounded-full bg-surface-container-low border border-outline-variant text-secondary font-label text-label-xs flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              <span>Abrir vista cliente</span>
            </Link>
          </div>
        </section>

        {/* Resumen financiero del trabajo */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-secondary">
              Progreso del cobro
            </h2>
            <span className="font-headline text-headline-sm text-secondary tabular-nums">
              ${Number(proyecto.monto_total).toLocaleString('es-MX')} MXN
            </span>
          </div>

          <StageProgressBar etapas={etapas} />
        </section>

        {/* Subir avance CTA */}
        {etapaParaSubir && (
          <div className="p-gutter-md bg-secondary text-on-secondary rounded-xl flex flex-col gap-gutter-sm shadow-md">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-warning text-[24px]">photo_camera</span>
              <div>
                <h3 className="font-title text-title-md text-on-secondary">
                  Subir avance: Etapa {etapaParaSubir.numero}
                </h3>
                <p className="text-body-md text-secondary-container text-xs">
                  {etapaParaSubir.nombre} · ${Number(etapaParaSubir.monto).toLocaleString('es-MX')} MXN
                </p>
              </div>
            </div>
            <Link
              href={`/especialista/pedido/${proyecto.id}/subir-avance?etapaId=${etapaParaSubir.id}`}
              className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md text-center shadow-sm flex items-center justify-center gap-1 hover:opacity-95"
            >
              <span className="material-symbols-outlined text-[18px]">upload</span>
              <span>Tomar fotos y enviar entrega</span>
            </Link>
          </div>
        )}

        {/* Etapa en revisión: no se sube la siguiente hasta que el cliente pague */}
        {etapaEnRevision && (
          <div
            role="status"
            className="p-gutter-md bg-surface-container border border-outline-variant rounded-xl flex items-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-secondary text-[24px]" aria-hidden="true">
              hourglass_top
            </span>
            <p className="font-title text-title-md text-on-surface">
              Esperando que el cliente revise la Etapa {etapaEnRevision.numero}
            </p>
          </div>
        )}

        {/* Lista de etapas */}
        <section className="flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-on-surface">
            Control de etapas
          </h3>

          <div className="flex flex-col gap-gutter-sm">
            {etapas.map((etapa: any) => (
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
                  {etapa.estado === 'en_revision' && (
                    <span className="text-warning font-label text-label-xs flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">hourglass_top</span>
                      <span>En espera de que el cliente autorice</span>
                    </span>
                  )}
                  {etapa.estado === 'pagada' && (
                    <span className="text-success font-label text-label-xs flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">check</span>
                      <span>Acreditado en cuenta</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Línea de tiempo */}
        <section className="flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-on-surface">
            Registro del trabajo
          </h3>

          <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
            {eventos.map((evt: any, idx: number) => (
              <div key={evt.id || idx} className="flex gap-gutter-sm text-xs">
                <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
                  check_circle
                </span>
                <div>
                  <div className="font-bold text-on-surface">{evt.titulo}</div>
                  <div className="text-on-surface-variant mt-0.5">{evt.descripcion}</div>
                  <div className="font-mono text-[10px] text-on-surface-variant mt-1">
                    {new Date(evt.created_at).toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
