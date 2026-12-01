'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { HeaderBarragan } from '@/components/HeaderBarragan';

function RevisarAvanceContent({
  params,
}: {
  params: { token: string };
}) {
  const { token } = params;
  const router = useRouter();
  const searchParams = useSearchParams();
  const etapaId = searchParams.get('etapaId');

  const [proyecto, setProyecto] = useState<any>(null);
  const [etapa, setEtapa] = useState<any>(null);
  const [avance, setAvance] = useState<any>(null);

  // REGLA: La casilla empieza desmarcada
  const [confirmadoEntregado, setConfirmadoEntregado] = useState(false);

  // REGLA: "Pedir cambios" abre un panel con motivo
  const [mostrarPanelCambios, setMostrarPanelCambios] = useState(false);
  const [motivoCambios, setMotivoCambios] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch(`/api/cotizaciones/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.proyecto) {
          setProyecto(data.proyecto);
          const e = data.proyecto.etapas?.find((x: any) => x.id === etapaId) || data.proyecto.etapas?.find((x: any) => x.estado === 'en_revision');
          setEtapa(e);

          // Buscar el último avance para esta etapa
          const a = data.proyecto.avances?.filter((x: any) => x.etapa_id === e?.id)?.pop();
          setAvance(a || {
            id: 'mock-avance-id',
            notas: 'Terminamos el armado del marco principal, colocación de bisagras de uso rudo y soldadura con microalambre. Listo para revisión antes de pintura.',
            fotos: [
              'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
            ],
          });
        }
      });
  }, [token, etapaId]);

  // Manejar Aprobación y Pago
  const handleAprobarYPagar = async () => {
    if (!confirmadoEntregado) return;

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
          proyectoId: proyecto.id,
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
          proyectoId: proyecto.id,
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

  return (
    <div className="flex flex-col relative pb-28">
      <HeaderBarragan
        tag="Revisión de entrega de avance"
        title={etapa ? `Etapa ${etapa.numero}: ${etapa.nombre}` : 'Revisar avance'}
        backHref={`/c/${token}/pedido`}
        subtitle={`Para: ${proyecto?.titulo || 'Trabajo contratado'} · ${proyecto?.especialista?.nombre_negocio || 'Herrería Hernández'}`}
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

          <div className="grid grid-cols-1 gap-gutter-sm">
            {avance?.fotos?.map((url: string, idx: number) => (
              <div key={idx} className="rounded-xl overflow-hidden border border-outline-variant bg-black/5 shadow-inner">
                <img
                  src={url}
                  alt={`Avance foto ${idx + 1}`}
                  className="w-full h-auto max-h-72 object-cover"
                />
              </div>
            ))}
          </div>

          {/* Notas del especialista */}
          <div className="p-gutter-sm bg-surface-container-low rounded-lg border border-outline-variant">
            <span className="font-label text-label-xs font-bold text-secondary uppercase">
              Explicación del especialista:
            </span>
            <p className="font-body text-body-md text-on-surface text-sm mt-1 leading-relaxed">
              "{avance?.notas || 'Avance completado conforme a lo convenido.'}"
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
              Escribe qué detalles necesitas que el maestro ajuste antes de autorizar el pago.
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
                disabled={loading}
                className="flex-1 py-2 rounded-full bg-secondary text-on-secondary font-label text-label-md font-bold shadow-sm"
              >
                Enviar ajustes al maestro
              </button>
            </div>
          </section>
        )}

        {/* REGLA ESTRICTA: Casilla obligatoria y Botón de Aprobación */}
        {!mostrarPanelCambios && (
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
            {/* Casilla de confirmación que inicia desmarcada */}
            <label className="flex items-start gap-gutter-sm cursor-pointer p-gutter-xs rounded-md hover:bg-surface-container-low transition-colors">
              <input
                type="checkbox"
                checked={confirmadoEntregado}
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
              <div className="p-gutter-sm bg-error-container text-on-error-container rounded-md font-label text-label-sm">
                {errorMsg}
              </div>
            )}

            {/* Botón "Aprobar y pagar con CoDi" (desactivado hasta marcar la casilla) */}
            <div className="flex flex-col gap-gutter-xs">
              <button
                type="button"
                disabled={!confirmadoEntregado || loading}
                onClick={handleAprobarYPagar}
                className={`w-full min-h-[52px] rounded-full font-label text-label-lg shadow-lg flex items-center justify-center gap-gutter-sm transition-all ${
                  confirmadoEntregado && !loading
                    ? 'bg-success text-on-success hover:opacity-95 active:scale-98 cursor-pointer'
                    : 'bg-surface-container-high text-outline cursor-not-allowed opacity-60 shadow-none'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">verified</span>
                <span>
                  Aprobar y pagar con CoDi (${Number(etapa?.monto || 0).toLocaleString('es-MX')} MXN)
                </span>
              </button>

              {/* REGLA ESTRICTA: Debajo del botón de pago */}
              <p className="text-center font-label text-label-sm text-on-surface-variant mt-1">
                Directo a la cuenta de {proyecto?.especialista?.nombre_negocio || 'Herrería Hernández'} · Sin comisión
              </p>
            </div>

            {/* Botón Pedir Cambios */}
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
          </section>
        )}
      </main>
    </div>
  );
}

export default function RevisarAvanceClientePage(props: { params: { token: string } }) {
  return (
    <Suspense fallback={<div className="p-8 text-center font-label text-on-surface-variant">Cargando revisión de avance...</div>}>
      <RevisarAvanceContent {...props} />
    </Suspense>
  );
}
