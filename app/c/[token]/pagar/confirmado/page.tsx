import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getServiceSupabase } from '@/lib/supabase';
import { HeaderBarragan } from '@/components/HeaderBarragan';

export const revalidate = 0;

export default async function PagoConfirmadoPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ etapaId?: string }>;
}) {
  const { token } = await params;
  const { etapaId } = await searchParams;

  const supabase = getServiceSupabase();
  const { data } = await supabase
    .from('proyectos')
    .select('id, token_publico, titulo, descripcion, cliente_nombre, monto_total, estado, fecha_aceptacion, especialista:especialistas(nombre_negocio), etapas(*)' as string)
    .eq('token_publico', token)
    .single();
  const proyecto = data as any;

  if (!proyecto) notFound();

  const etapa = proyecto.etapas?.find((e: any) => e.id === etapaId) || proyecto.etapas?.[0];
  // El comprobante solo existe si la etapa está pagada.
  if (etapa?.estado !== 'pagada') redirect(etapa ? `/c/${token}/pagar?etapaId=${etapa.id}` : `/c/${token}`);

  return (
    <div className="flex flex-col relative pb-28">
      <HeaderBarragan
        tag="Comprobante de pago"
        title="¡Pago confirmado!"
        subtitle={`Para ${proyecto.especialista?.nombre_negocio || 'Herrería Hernández'}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Tarjeta de éxito */}
        <section className="bg-surface-container border-2 border-success rounded-xl p-gutter-lg flex flex-col items-center text-center gap-gutter-md shadow-md animate-fadeIn">
          <div className="w-16 h-16 rounded-full bg-success-container text-success flex items-center justify-center shadow-inner">
            <span className="material-symbols-outlined text-[36px]">check_circle</span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-success font-bold uppercase tracking-wider">
              Transferencia CoDi SPEI Exitosa
            </span>
            <h2 className="font-headline text-display-lg-mobile text-secondary tabular-nums">
              ${Number(etapa?.monto || 0).toLocaleString('es-MX')} <span className="text-body-md font-normal text-on-surface-variant">MXN</span>
            </h2>
            <p className="font-body text-body-md text-on-surface">
              {etapa?.nombre || 'Anticipo del trabajo'}
            </p>
          </div>

          <div className="w-full pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-xs text-left text-xs">
            <div className="flex justify-between text-on-surface-variant">
              <span>Trabajo:</span>
              <span className="font-bold text-on-surface">{proyecto.titulo}</span>
            </div>
            <div className="flex justify-between text-on-surface-variant">
              <span>Beneficiario:</span>
              <span className="font-bold text-on-surface">{proyecto.especialista?.nombre_negocio || 'Herrería Hernández'}</span>
            </div>
            <div className="flex justify-between text-on-surface-variant">
              <span>Medio de cobro:</span>
              <span className="font-bold text-success">CoDi (Banco de México)</span>
            </div>
            <div className="flex justify-between text-on-surface-variant">
              <span>Comisión cobrada:</span>
              <span className="font-bold text-on-surface">$0.00 MXN</span>
            </div>
            <div className="flex justify-between text-on-surface-variant">
              <span>Fecha y hora:</span>
              <span className="font-mono text-on-surface">
                {new Date().toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </section>

        {/* Mensaje informativo */}
        <section className="p-gutter-md bg-surface-container-low rounded-lg border border-outline-variant flex items-start gap-gutter-sm text-xs text-on-surface-variant">
          <span className="material-symbols-outlined text-primary text-[20px] shrink-0">info</span>
          <p className="leading-relaxed">
            El pago fue acreditado en la cuenta del especialista de inmediato. Cada avance que realice será documentado con fotos en la línea de tiempo antes de solicitar el pago de la siguiente etapa.
          </p>
        </section>

        {/* Botón a la línea de tiempo */}
        <div className="pt-2 flex flex-col gap-gutter-sm">
          <Link
            href={`/c/${token}/pedido`}
            className="w-full min-h-[52px] rounded-full bg-primary text-on-primary font-label text-label-lg shadow-lg flex items-center justify-center gap-gutter-sm hover:opacity-95 active:scale-98 transition"
          >
            <span className="material-symbols-outlined text-[20px]">timeline</span>
            <span>Ver línea de tiempo del pedido</span>
          </Link>
          <p className="text-center font-label text-label-sm text-on-surface-variant">
            Directo a la cuenta de {proyecto.especialista?.nombre_negocio || 'Herrería Hernández'} · Sin comisión
          </p>
        </div>
      </main>
    </div>
  );
}
