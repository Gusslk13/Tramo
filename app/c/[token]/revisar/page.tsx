'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import type { Avance, Etapa, Proyecto } from '@/lib/types';
import { mxn } from '@/lib/format';

function RevisarAvanceContent({
  params,
}: {
  params: { token: string };
}) {
  const { token } = params;
  const router = useRouter();
  const searchParams = useSearchParams();
  const etapaId = searchParams.get('etapaId');

  const [proyecto, setProyecto] = useState<Proyecto | null>(null);
  const [etapa, setEtapa] = useState<Etapa | null>(null);
  const [avance, setAvance] = useState<Avance | null>(null);
  /** cargando: pidiendo datos · listo: se pintan · error: no se pudo mostrar */
  const [estadoCarga, setEstadoCarga] = useState<'cargando' | 'listo' | 'error'>('cargando');
  const [errorCarga, setErrorCarga] = useState('');
  const [fotosRotas, setFotosRotas] = useState<Record<number, boolean>>({});

  // REGLA: La casilla empieza desmarcada
  const [confirmadoEntregado, setConfirmadoEntregado] = useState(false);

  // REGLA: "Pedir cambios" abre un panel con motivo
  const [mostrarPanelCambios, setMostrarPanelCambios] = useState(false);
  const [motivoCambios, setMotivoCambios] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelado = false;
    setEstadoCarga('cargando');
    setErrorCarga('');

    (async () => {
      try {
        const res = await fetch(`/api/cotizaciones/${encodeURIComponent(token)}`, { cache: 'no-store' });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.proyecto) {
          throw new Error(data?.error || 'No pudimos cargar este pedido.');
        }
        const p = data.proyecto as Proyecto;
        const etapas = p.etapas ?? [];

        // Con etapaId se muestra esa etapa y no otra; sin él, la que está en revisión.
        const e = etapaId
          ? etapas.find((x) => x.id === etapaId)
          : etapas.find((x) => x.estado === 'en_revision');
        if (!e) {
          throw new Error(
            etapaId
              ? 'Esta etapa no existe en el pedido. Revisa que el enlace esté completo.'
              : 'Este pedido no tiene ninguna etapa esperando tu revisión.'
          );
        }

        // Último avance de esa etapa (el más reciente por fecha)
        const delaEtapa = (p.avances ?? [])
          .filter((x) => x.etapa_id === e.id)
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

        if (cancelado) return;
        setProyecto(p);
        setEtapa(e);
        setAvance(delaEtapa[delaEtapa.length - 1] ?? null);
        setEstadoCarga('listo');
      } catch (err) {
        if (cancelado) return;
        setErrorCarga(err instanceof Error ? err.message : 'No pudimos cargar este pedido.');
        setEstadoCarga('error');
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [token, etapaId]);

  // Manejar Aprobación y Pago
  const handleAprobarYPagar = async () => {
    if (!confirmadoEntregado || !avance || !etapa || !proyecto) return;

    setLoading(true);
    setErrorMsg('');
    try {
      // 1. Registrar la confirmación con fecha y hora en la línea de tiempo
      const res = await fetch('/api/avances/revisar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          avanceId: avance.id,
          etapaId: etapa.id,
          token,
          accion: 'aprobar',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al aprobar');

      // 2. Redirigir a la pantalla de pago CoDi para esta etapa
      router.push(`/c/${token}/pagar?etapaId=${etapa.id}`);
    } catch (err: any) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };

  // Manejar Solicitud de Cambios
  const handlePedirCambios = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!avance || !etapa || !proyecto) return;
    if (!motivoCambios.trim()) {
      setErrorMsg('Indica qué ajustes o cambios necesitas.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/avances/revisar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          avanceId: avance.id,
          etapaId: etapa.id,
          token,
          accion: 'pedir_cambios',
          motivoCambios,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al solicitar cambios');

      // Volver a la línea de tiempo
      router.push(`/c/${token}/pedido`);
    } catch (err: any) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };

  if (estadoCarga === 'cargando') {
    return (
      <div className="flex flex-col relative pb-28" role="status" aria-live="polite">
        <HeaderBarragan
          tag="Revisión de entrega de avance"
          title="Cargando avance…"
          backHref={`/c/${token}/pedido`}
        />
        <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
          <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm animate-pulse">
            <div className="h-5 w-2/3 rounded bg-surface-container-high" />
            <div className="h-48 rounded-xl bg-surface-container-high" />
            <div className="h-16 rounded-lg bg-surface-container-high" />
          </div>
          <span className="sr-only">Cargando las fotos y notas del avance</span>
        </main>
      </div>
    );
  }

  if (estadoCarga === 'error' || !proyecto || !etapa) {
    return (
      <div className="flex flex-col relative pb-28">
        <HeaderBarragan
          tag="Revisión de entrega de avance"
          title="No pudimos abrir este avance"
          backHref={`/c/${token}/pedido`}
        />
        <main className="flex-1 px-page-margin -mt-4 relative z-20">
          <div
            role="alert"
            className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm"
          >
            <p className="font-body text-body-md text-on-surface">
              {errorCarga || 'Ocurrió un problema al cargar el pedido.'}
            </p>
            <div className="flex flex-col gap-gutter-sm">
              <Link
                href={`/c/${token}/pedido`}
                className="w-full min-h-[48px] rounded-full bg-primary text-on-primary font-label text-label-lg flex items-center justify-center"
              >
                Ver el pedido
              </Link>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full min-h-[48px] rounded-full border border-outline-variant text-on-surface font-label text-label-lg"
              >
                Intentar de nuevo
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const yaPagada = etapa.estado === 'pagada';
  const puedeAprobar = Boolean(avance) && etapa.estado === 'en_revision';
  const fotos = avance?.fotos ?? [];

  return (
    <div className="flex flex-col relative pb-28">
      <HeaderBarragan
        tag="Revisión de entrega de avance"
        title={`Etapa ${etapa.numero}: ${etapa.nombre}`}
        backHref={`/c/${token}/pedido`}
        subtitle={`Para: ${proyecto.titulo} · ${proyecto.especialista?.nombre_negocio ?? ''}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Galería de fotos del avance */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
          <div>
            <h2 className="font-headline text-headline-sm text-secondary">
              Fotos del avance entregado
            </h2>
            <p className="text-body-md text-on-surface-variant text-xs mt-0.5">
              Revisa detalladamente las fotos tomadas por el especialista en su taller.
            </p>
          </div>

          {fotos.length > 0 ? (
            <div className="grid grid-cols-1 gap-gutter-sm">
              {fotos.map((url, idx) => (
                <div
                  key={url + idx}
                  className="rounded-xl overflow-hidden border border-outline-variant bg-surface-container-low"
                >
                  {fotosRotas[idx] ? (
                    <div className="h-40 flex items-center justify-center px-gutter-md text-center text-body-sm text-on-surface-variant">
                      No se pudo cargar la foto {idx + 1}.
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={url}
                      alt={`Foto ${idx + 1} del avance de la etapa ${etapa.numero}`}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      onError={() => setFotosRotas((prev) => ({ ...prev, [idx]: true }))}
                      className="w-full h-auto max-h-72 object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md text-body-md text-on-surface-variant">
              {yaPagada
                ? 'Este avance ya se aprobó y se pagó.'
                : 'El especialista todavía no sube fotos de esta etapa.'}
            </p>
          )}

          {/* Notas del especialista */}
          <div className="p-gutter-sm bg-surface-container-low rounded-lg border border-outline-variant">
            <span className="font-label text-label-xs font-bold text-secondary">
              Explicación del especialista
            </span>
            <p className="font-body text-body-md text-on-surface text-sm mt-1 leading-relaxed">
              {avance?.notas
                ? `“${avance.notas}”`
                : 'El especialista no dejó notas en este avance.'}
            </p>
          </div>
        </section>

        {/* Panel de pedir cambios (si se activó) */}
        {mostrarPanelCambios && (
          <section className="bg-surface-container border-2 border-warning rounded-xl p-gutter-md flex flex-col gap-gutter-sm shadow-md animate-fadeIn">
            <div className="flex items-center gap-gutter-xs text-warning">
              <span className="material-symbols-outlined text-[22px]">build</span>
              <h3 className="font-headline text-headline-sm text-secondary">
                Pedir cambios o correcciones
              </h3>
            </div>
            <p className="text-body-md text-on-surface-variant text-xs">
              Escribe qué detalles necesitas que el especialista ajuste antes de autorizar el pago.
            </p>

            <textarea
              rows={3}
              required
              placeholder="Ej. Favor de corregir el pulido en la esquina derecha y asegurar las soldaduras inferiores antes de la entrega final."
              value={motivoCambios}
              onChange={(e) => setMotivoCambios(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline text-body-md text-on-surface focus:outline-warning bg-surface"
            />

            <div className="flex gap-gutter-sm pt-1">
              <button
                type="button"
                onClick={() => setMostrarPanelCambios(false)}
                className="flex-1 py-2 rounded-full border border-outline-variant text-on-surface-variant font-label text-label-md"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handlePedirCambios}
                disabled={loading || !puedeAprobar}
                className="flex-1 py-2 rounded-full bg-secondary text-on-secondary font-label text-label-md font-bold shadow-sm disabled:opacity-60"
              >
                Enviar ajustes al especialista
              </button>
            </div>
          </section>
        )}

        {/* REGLA ESTRICTA: Casilla obligatoria y Botón de Aprobación */}
        {!mostrarPanelCambios && (
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
            {!puedeAprobar && (
              <p className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-sm text-body-md text-on-surface-variant">
                {yaPagada
                  ? 'Esta etapa ya está pagada.'
                  : 'Esta etapa aún no está lista para tu revisión.'}
              </p>
            )}

            {/* Casilla de confirmación que inicia desmarcada */}
            <label className="flex items-start gap-gutter-sm cursor-pointer p-gutter-xs rounded-md hover:bg-surface-container-low transition-colors">
              <input
                type="checkbox"
                checked={confirmadoEntregado}
                disabled={!puedeAprobar}
                onChange={(e) => setConfirmadoEntregado(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-outline text-primary focus:ring-primary cursor-pointer"
              />
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface font-bold">
                  Confirmo que se entregó lo acordado
                </span>
                <span className="text-[12px] text-on-surface-variant leading-snug">
                  He revisado las fotos y confirmo mi satisfacción con el trabajo realizado para esta etapa.
                </span>
              </div>
            </label>

            {errorMsg && (
              <div role="alert" className="p-gutter-sm bg-error-container text-on-error-container rounded-md font-label text-label-sm">
                {errorMsg}
              </div>
            )}

            {/* Botón "Aprobar y pagar con CoDi" (desactivado hasta marcar la casilla) */}
            <div className="flex flex-col gap-gutter-xs">
              <button
                type="button"
                disabled={!confirmadoEntregado || loading || !puedeAprobar}
                onClick={handleAprobarYPagar}
                className={`w-full min-h-[52px] rounded-full font-label text-label-lg shadow-lg flex items-center justify-center gap-gutter-sm transition ${
                  confirmadoEntregado && !loading && puedeAprobar
                    ? 'bg-success text-on-success hover:opacity-95 active:scale-98 cursor-pointer'
                    : 'bg-surface-container-high text-outline cursor-not-allowed opacity-60 shadow-none'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">verified</span>
                <span>Aprobar y pagar con CoDi ({mxn(etapa.monto)} MXN)</span>
              </button>

              {/* REGLA ESTRICTA: Debajo del botón de pago */}
              <p className="text-center font-label text-label-sm text-on-surface-variant mt-1">
                Directo a la cuenta de {proyecto.especialista?.nombre_negocio ?? 'el especialista'} · Sin comisión
              </p>
            </div>

            {/* Botón Pedir Cambios */}
            {puedeAprobar && (
              <div className="pt-gutter-xs border-t border-surface-container-high text-center">
                <button
                  type="button"
                  onClick={() => setMostrarPanelCambios(true)}
                  className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant hover:text-secondary underline"
                >
                  <span className="material-symbols-outlined text-[16px]">help_outline</span>
                  <span>¿Algo no quedó bien? Pedir cambios</span>
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default function RevisarAvanceClientePage() {
  const { token } = useParams<{ token: string }>();
  const props = { params: { token } };
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center font-label text-on-surface-variant" role="status">
          Cargando revisión de avance…
        </div>
      }
    >
      <RevisarAvanceContent {...props} />
    </Suspense>
  );
}
