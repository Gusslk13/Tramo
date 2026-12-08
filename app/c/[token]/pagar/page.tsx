'use client';
import { AvisoErrorPago } from '@/components/pagos/AvisoErrorPago';
import { avisoDe, ErrorConAviso, infoDesdeRespuesta, infoErrorPago, type InfoErrorPago } from '@/lib/erroresPago';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { HeaderBarragan } from '@/components/HeaderBarragan';

function PagarCodiContent({
  params,
}: {
  params: { token: string };
}) {
  const { token } = params;
  const searchParams = useSearchParams();
  const etapaId = searchParams.get('etapaId');
  const router = useRouter();

  const [metodo, setMetodo] = useState<'PN' | 'QR'>('PN');
  const [telefono, setTelefono] = useState('');
  const [proyecto, setProyecto] = useState<any>(null);
  const [etapa, setEtapa] = useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [pnEnviado, setPnEnviado] = useState(false);
  const [qrData, setQrData] = useState<{ qrImage?: string; qrString?: string; expiration?: number; numRef?: string } | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState(360);
  const [expirado, setExpirado] = useState(false);
  const [errorMsg, setErrorMsg] = useState<InfoErrorPago | null>(null);
  // Mientras no haya cuentas, el servidor pide un PIN para mandar cobros reales.
  const [pin, setPin] = useState('');
  const [pidePin, setPidePin] = useState(false);
  const [simulacion, setSimulacion] = useState(false);

  // 1. Cargar datos del proyecto y la etapa
  useEffect(() => {
    fetch(`/api/cotizaciones/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.proyecto) {
          setSimulacion(Boolean(data.simulacion));
          setProyecto(data.proyecto);
          const e = data.proyecto.etapas?.find((x: any) => x.id === etapaId) || data.proyecto.etapas?.[0];
          setEtapa(e);

          // Si la etapa ya está pagada, ir directo a confirmado
          if (e?.estado === 'pagada') {
            router.push(`/c/${token}/pagar/confirmado?etapaId=${e.id}`);
          }
        }
      })
      .catch((err) => console.error(err));
  }, [token, etapaId, router]);

  // 2. Temporizador regresivo
  useEffect(() => {
    if (segundosRestantes <= 0) {
      setExpirado(true);
      return;
    }

    const timer = setInterval(() => {
      setSegundosRestantes((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [segundosRestantes]);

  // 3. Polling activo para detectar el pago en tiempo real
  useEffect(() => {
    if (!etapa?.id || expirado) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/pagos/consultar?etapaId=${etapa.id}`);
        const data = await res.json();
        if (data.status === 'PAID') {
          clearInterval(interval);
          router.push(`/c/${token}/pagar/confirmado?etapaId=${etapa.id}`);
        }
      } catch (err) {
        console.warn('Error en polling de pago:', err);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [etapa?.id, expirado, token, router]);

  // Enviar Push Notification
  const handleEnviarPush = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!telefono || telefono.length !== 10) {
      setErrorMsg(infoErrorPago('telefono'));
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/pagos/codi-pn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-pin': pin },
        body: JSON.stringify({
          etapaId: etapa.id,
          proyectoId: proyecto.id,
          phoneNumber: telefono,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (json.pin) setPidePin(true);
      if (!res.ok) throw new ErrorConAviso(infoDesdeRespuesta(json, res.status));

      setPnEnviado(true);
      setSegundosRestantes(360);
      setExpirado(false);
    } catch (err: any) {
      setErrorMsg(avisoDe(err));
    } finally {
      setLoading(false);
    }
  };

  // Generar Código QR
  const handleGenerarQr = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/pagos/codi-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-pin': pin },
        body: JSON.stringify({
          etapaId: etapa.id,
          proyectoId: proyecto.id,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (json.pin) setPidePin(true);
      if (!res.ok) throw new ErrorConAviso(infoDesdeRespuesta(json, res.status));

      setQrData(json.data);
      setSegundosRestantes(600);
      setExpirado(false);
    } catch (err: any) {
      setErrorMsg(avisoDe(err));
    } finally {
      setLoading(false);
    }
  };

  // Switch de pestañas
  const handleSelectTab = (tab: 'PN' | 'QR') => {
    setMetodo(tab);
    setErrorMsg(null);
    if (tab === 'QR' && !qrData && etapa && proyecto) {
      handleGenerarQr();
    }
  };

  // Simulación de Webhook para el jurado del Hackatón
  const handleSimularWebhookDemo = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pagos/simular-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          etapaId: etapa.id,
          proyectoId: proyecto.id,
          tipo: metodo,
          amount: etapa.monto,
        }),
      });
      if (!res.ok) throw new Error('la simulación no está disponible');
      // El polling o la redirección automática se activarán
      router.push(`/c/${token}/pagar/confirmado?etapaId=${etapa.id}`);
    } catch (err: any) {
      setErrorMsg(avisoDe(err));
      setLoading(false);
    }
  };

  const minutos = Math.floor(segundosRestantes / 60);
  const segundos = segundosRestantes % 60;
  const tiempoFormateado = `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;

  return (
    <div className="flex flex-col relative pb-28">
      <HeaderBarragan
        tag="Cobro directo sin comisión"
        title="Pagar con CoDi"
        backHref={`/c/${token}`}
        subtitle={`Para ${proyecto?.especialista?.nombre_negocio || 'Herrería Hernández'}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Resumen del monto a pagar */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between shadow-sm">
          <div>
            <span className="font-label text-label-xs font-bold text-primary uppercase">
              Etapa {etapa?.numero || 1}
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {etapa?.nombre || 'Anticipo acordado'}
            </h2>
          </div>
          <div className="text-right">
            <span className="font-headline text-display-lg-mobile text-secondary tabular-nums">
              ${Number(etapa?.monto || 0).toLocaleString('es-MX')}
            </span>
            <span className="text-[12px] font-mono text-on-surface-variant block">MXN</span>
          </div>
        </section>

        {pidePin && (
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <label className="font-label text-label-md text-on-surface" htmlFor="pin-cobro">
              PIN para cobros reales
            </label>
            <input
              id="pin-cobro"
              type="password"
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline bg-surface text-[16px]"
            />
            {metodo === 'QR' && (
              <button type="button" onClick={handleGenerarQr} disabled={!pin || loading} className="min-h-[48px] rounded-full bg-primary text-on-primary font-label text-label-lg disabled:opacity-40">
                Generar QR
              </button>
            )}
          </section>
        )}

        {/* Pestañas: Push Notification vs Código QR */}
        <section className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-xl border border-outline-variant">
            <button
              type="button"
              onClick={() => handleSelectTab('PN')}
              className={`py-gutter-sm rounded-lg font-label text-label-md flex items-center justify-center gap-gutter-xs transition ${
                metodo === 'PN'
                  ? 'bg-surface text-secondary shadow-sm font-bold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">notifications_active</span>
              <span>Notificación Push</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('QR')}
              className={`py-gutter-sm rounded-lg font-label text-label-md flex items-center justify-center gap-gutter-xs transition ${
                metodo === 'QR'
                  ? 'bg-surface text-secondary shadow-sm font-bold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">qr_code</span>
              <span>Código QR</span>
            </button>
          </div>

          {/* OPCIÓN 1: PUSH NOTIFICATION */}
          {metodo === 'PN' && (
            <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
              {!pnEnviado ? (
                <form onSubmit={handleEnviarPush} className="flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-md text-on-surface">
                      Tu número de celular (10 dígitos)
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                        smartphone
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        placeholder="55 1234 5678"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
                        className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-md border border-outline text-headline-sm text-secondary font-headline bg-surface tracking-wider"
                      />
                    </div>
                    <span className="text-[12px] text-on-surface-variant mt-0.5">
                      Recibirás una notificación en la app de tu banco (BBVA, Banorte, Santander, Hey Banco, etc.) para autorizar el cobro.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[48px] rounded-full bg-primary text-on-primary font-label text-label-lg shadow-md hover:opacity-95 active:scale-98 transition flex items-center justify-center gap-gutter-sm"
                  >
                    {loading ? (
                      <span>Generando cobro CoDi…</span>
                    ) : (
                      <>
                        <span className="material-symbols-outlined">send</span>
                        <span>Enviar cobro a mi celular CoDi</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* Notificación Enviada */
                <div className="flex flex-col items-center text-center gap-gutter-sm py-gutter-sm">
                  <div className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center animate-pulse">
                    <span className="material-symbols-outlined text-[32px]">smartphone</span>
                  </div>

                  <h3 className="font-headline text-headline-sm text-secondary">
                    ¡Cobro enviado a tu celular!
                  </h3>

                  <p className="font-body text-body-md text-on-surface-variant max-w-[280px]">
                    Abre la aplicación de tu banco en tu teléfono <strong>{telefono}</strong> y acepta el cobro CoDi.
                  </p>

                  {/* Contador de expiración */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-mono text-mono-md text-secondary">
                    <span className="material-symbols-outlined text-[16px] text-warning">timer</span>
                    <span>Vigencia: {tiempoFormateado} min</span>
                  </div>

                  {expirado && (
                    <div className="p-gutter-sm bg-warning-container text-on-warning-container rounded-md text-label-sm w-full mt-2">
                      El cobro ha expirado. Puedes volver a generarlo.
                    </div>
                  )}

                  <div className="flex gap-gutter-sm w-full pt-gutter-sm">
                    {expirado ? (
                      <button
                        type="button"
                        onClick={() => handleEnviarPush()}
                        className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md"
                      >
                        Reintentar cobro CoDi
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleEnviarPush()}
                        className="w-full py-2 rounded-full border border-outline-variant text-on-surface-variant font-label text-label-sm hover:text-on-surface"
                      >
                        Reenviar notificación
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* OPCIÓN 2: CÓDIGO QR */}
          {metodo === 'QR' && (
            <div className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col items-center text-center gap-gutter-md shadow-sm">
              <h3 className="font-headline text-headline-sm text-secondary">
                Escanea con tu aplicación bancaria
              </h3>

              {qrData?.qrImage ? (
                <div className="p-4 bg-white rounded-xl border-2 border-dashed border-outline-variant shadow-inner flex flex-col items-center">
                  <img
                    src={qrData.qrImage}
                    alt="Código QR CoDi"
                    className="w-56 h-56 object-contain"
                  />
                  <span className="font-mono text-[11px] text-on-surface-variant mt-2">
                    Ref: {qrData.numRef || 'CoDi Banxico'}
                  </span>
                </div>
              ) : (
                <div className="w-56 h-56 rounded-xl bg-surface-container-low flex flex-col items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[36px] text-primary animate-spin">
                    progress_activity
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Generando QR oficial...
                  </span>
                </div>
              )}

              {/* Contador */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-mono text-mono-md text-secondary">
                <span className="material-symbols-outlined text-[16px] text-warning">timer</span>
                <span>Vigencia: {tiempoFormateado} min</span>
              </div>

              <p className="text-[12px] text-on-surface-variant max-w-[280px]">
                Abre la app de tu banco, busca la opción <strong>"CoDi"</strong> o <strong>"Cobro/Pago CoDi"</strong> y escanea este código.
              </p>

              {expirado && (
                <button
                  type="button"
                  onClick={handleGenerarQr}
                  className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md"
                >
                  Regenerar código QR
                </button>
              )}
            </div>
          )}
        </section>

        {errorMsg && (
          <AvisoErrorPago
            info={errorMsg}
            onQr={metodo === 'PN' ? () => handleSelectTab('QR') : undefined}
            onReintentar={() => (metodo === 'QR' ? handleGenerarQr() : setErrorMsg(null))}
          />
        )}

        {/* Modo Demo de Respaldo para el Hackatón */}
        {simulacion && (
          <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-sm flex flex-col gap-gutter-xs text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-success"></span>
            <span>Entorno Hackatón México 2026</span>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleSimularWebhookDemo}
            className="w-full py-2 px-3 rounded-full bg-secondary text-on-secondary font-label text-label-sm shadow-sm hover:opacity-90 transition flex items-center justify-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">touch_app</span>
            <span>Simular pago recibido (Webhook Pey)</span>
          </button>
          <span className="text-[10px] text-on-surface-variant">
            Emite el webhook oficial y marca la etapa como pagada al instante.
          </span>
          
          </section>
        )}

        <p className="text-center font-label text-label-sm text-on-surface-variant">
          Directo a la cuenta de {proyecto?.especialista?.nombre_negocio || 'Herrería Hernández'} · Sin comisión
        </p>
      </main>
    </div>
  );
}

export default function PagarCodiPage() {
  const { token } = useParams<{ token: string }>();
  const props = { params: { token } };
  return (
    <Suspense fallback={<div className="p-8 text-center font-label text-on-surface-variant">Cargando opciones de cobro CoDi…</div>}>
      <PagarCodiContent {...props} />
    </Suspense>
  );
}
