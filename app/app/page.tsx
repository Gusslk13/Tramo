import React from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import { BottomNav } from '@/components/BottomNav';
import { StatusBadge } from '@/components/StatusBadge';
import { StageProgressBar } from '@/components/StageProgressBar';
import { esProyectoDemo, plural } from '@/lib/format';

export const revalidate = 0; // Datos frescos siempre

export default async function InicioEspecialistaPage() {
  // Consultar proyectos y etapas
  const { data: proyectos } = await supabase
    .from('proyectos')
    .select('*, etapas(*)')
    .order('created_at', { ascending: false });

  // Calcular totales
  let totalPorCobrar = 0;
  let totalCobrado = 0;

  if (proyectos) {
    proyectos.forEach((p) => {
      p.etapas?.forEach((e: any) => {
        if (e.estado === 'pagada') {
          totalCobrado += Number(e.monto || 0);
        } else {
          totalPorCobrar += Number(e.monto || 0);
        }
      });
    });
  }

  // Si no hay datos en base de datos aún, usar defaults de Stitch
  const displayPorCobrar = totalPorCobrar || 9000;
  const displayCobrado = totalCobrado || 3000;
  const chambasList = proyectos && proyectos.length > 0 ? proyectos : [
    {
      id: '11111111-1111-1111-1111-111111111111',
      token_publico: 'porton-mendez',
      titulo: 'Portón de herrería',
      cliente_nombre: 'Laura Méndez',
      monto_total: 12000,
      estado: 'en_chamba',
      etapas: [
        { id: '1', numero: 1, nombre: 'Anticipo', monto: 4000, estado: 'pagada', dias_entrega: 3 },
        { id: '2', numero: 2, nombre: 'Fabricación', monto: 5000, estado: 'en_revision', dias_entrega: 7 },
        { id: '3', numero: 3, nombre: 'Instalación', monto: 3000, estado: 'pendiente', dias_entrega: 3 },
      ]
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      token_publico: 'barandal-ruiz',
      titulo: 'Barandal de escalera',
      cliente_nombre: 'Carlos Ruiz',
      monto_total: 7500,
      estado: 'en_chamba',
      etapas: [
        { id: '4', numero: 1, nombre: 'Anticipo', monto: 2500, estado: 'pagada', dias_entrega: 3 },
        { id: '5', numero: 2, nombre: 'Armado', monto: 2500, estado: 'pagada', dias_entrega: 5 },
        { id: '6', numero: 3, nombre: 'Colocación', monto: 2500, estado: 'en_chamba', dias_entrega: 3 },
      ]
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      token_publico: 'puerta-vega',
      titulo: 'Puerta de servicio',
      cliente_nombre: 'Sra. Guadalupe Vega',
      monto_total: 4200,
      estado: 'enviada',
      etapas: [
        { id: '7', numero: 1, nombre: 'Anticipo', monto: 2100, estado: 'pendiente', dias_entrega: 3 },
        { id: '8', numero: 2, nombre: 'Entrega', monto: 2100, estado: 'pendiente', dias_entrega: 4 },
      ]
    }
  ];

  return (
    <div className="flex flex-col relative pb-32">
      {/* Encabezado arquitectónico Barragán */}
      <HeaderBarragan 
        tag="Tramo · Taller activo"
        title="Buenas, Herrería Hernández"
        action={
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-label-sm font-label text-secondary-container/80 hover:text-white underline transition-colors"
          >
            Portada
          </Link>
        }
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Tarjeta grande de resumen financiero */}
        <section aria-label="Resumen de cobros">
          <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md grid grid-cols-2 gap-gutter-md shadow-sm">
            <div className="flex flex-col gap-gutter-xs pr-gutter-sm border-r border-outline-variant">
              <span className="font-label text-label-md text-on-surface-variant">Por cobrar</span>
              <p className="font-headline text-headline-lg text-secondary tabular-nums">
                ${displayPorCobrar.toLocaleString('es-MX')}
              </p>
              <span className="font-label text-label-sm text-on-surface-variant">MXN en etapas</span>
            </div>
            <div className="flex flex-col gap-gutter-xs pl-gutter-xs">
              <span className="font-label text-label-md text-on-surface-variant">Cobrado este mes</span>
              <p className="font-headline text-headline-lg text-success tabular-nums">
                ${displayCobrado.toLocaleString('es-MX')}
              </p>
              <span className="font-label text-label-sm text-success font-medium">Directo vía CoDi</span>
            </div>
          </article>
        </section>

        {/* Lista de chambas activas */}
        <section aria-labelledby="titulo-chambas" className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 id="titulo-chambas" className="font-headline text-headline-md text-on-surface">
              Chambas activas
            </h2>
            <span className="font-label text-label-md text-on-surface-variant tabular-nums">
              {plural(chambasList.length, 'trabajo', 'trabajos')}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {chambasList.map((chamba: any) => {
              const etapasOrdenadas = chamba.etapas ? [...chamba.etapas].sort((a: any, b: any) => a.numero - b.numero) : [];
              const etapaActiva = etapasOrdenadas.find((e: any) => e.estado !== 'pagada') || etapasOrdenadas[etapasOrdenadas.length - 1];

              return (
                <Link
                  key={chamba.id}
                  href={`/especialista/pedido/${chamba.id}`}
                  className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm transition-colors duration-state-change hover:bg-surface-container-low"
                >
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-title text-title-lg text-on-surface">
                        {chamba.titulo}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {chamba.cliente_nombre} · ${Number(chamba.monto_total).toLocaleString('es-MX')} MXN
                      </p>
                      {esProyectoDemo(chamba.id) && (
                        <span className="self-start rounded-full border border-outline-variant px-2 py-0.5 text-[11px] text-on-surface-variant">
                          Datos de demostración
                        </span>
                      )}
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                      chevron_right
                    </span>
                  </header>

                  {/* Barra de progreso por etapas */}
                  <div className="flex flex-col gap-gutter-xs">
                    <StageProgressBar etapas={etapasOrdenadas} />
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                      <span className="text-[11px] text-on-surface-variant">
                        Etapa actual: {etapaActiva?.nombre || 'En proceso'}
                      </span>
                      {etapaActiva && <StatusBadge status={etapaActiva.estado} />}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* Botón flotante grande FAB */}
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-[410px] px-page-margin pointer-events-none z-30 flex justify-end">
        <Link
          href="/cotizaciones/nueva"
          className="pointer-events-auto inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-md rounded-full bg-primary text-on-primary font-label text-label-lg border border-primary shadow-lg transition-transform active:scale-95 hover:opacity-95"
        >
          <span className="material-symbols-outlined text-[22px]">add</span>
          <span>Nueva cotización</span>
        </Link>
      </div>

      {/* Barra de navegación inferior */}
      <BottomNav />
    </div>
  );
}
