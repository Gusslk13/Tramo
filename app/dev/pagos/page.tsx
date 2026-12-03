'use client';

import React, { useEffect, useState } from 'react';

interface EnvStatus {
  pagosModo: string;
  hasPeyApiKey: boolean;
  hasPeyWebhookSecret: boolean;
  peyBaseUrl: string;
}

export default function DevPagosPage() {
  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [pnResult, setPnResult] = useState<{ transactionId?: string; codiId?: string } | null>(null);
  const [qrResult, setQrResult] = useState<{ id?: string; qrString?: string; qrImage?: string } | null>(null);
  const [txStatus, setTxStatus] = useState<'IDLE' | 'PENDING' | 'PAID'>('IDLE');

  useEffect(() => {
    fetch('/api/dev/pagos')
      .then((r) => r.json())
      .then(setEnvStatus)
      .catch((e) => setError(String(e)));
  }, []);

  // Polling de estado cada 2.5s cuando hay un cobro pendiente
  useEffect(() => {
    if (txStatus !== 'PENDING') return;
    const txId = pnResult?.transactionId;
    const qrId = qrResult?.id;
    if (!txId && !qrId) return;

    const interval = setInterval(async () => {
      const qs = txId ? `transactionId=${encodeURIComponent(txId)}` : `qrId=${encodeURIComponent(qrId!)}`;
      try {
        const res = await fetch(`/api/pagos/consultar?${qs}`, { headers: { 'x-demo-pin': pin } });
        const data = await res.json();
        if (data.status === 'PAID') {
          setTxStatus('PAID');
          clearInterval(interval);
        }
      } catch {
        // continuar polling
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [txStatus, pnResult?.transactionId, qrResult?.id, pin]);

  const handleTestPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setQrResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/dev/pagos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-pin': pin },
        body: JSON.stringify({
          tipo: 'PN',
          phoneNumber: phone,
          amount: 0.01,
          concept: 'Prueba Tramo $0.01',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error al enviar Push');
      setPnResult(json.data);
      setTxStatus('PENDING');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleTestQr = async () => {
    setError('');
    setPnResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/dev/pagos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-pin': pin },
        body: JSON.stringify({
          tipo: 'QR',
          amount: 0.01,
          concept: 'Prueba QR Tramo $0.01',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error al generar QR');
      setQrResult(json.data);
      setTxStatus('PENDING');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 flex flex-col gap-5">
      <div className="bg-secondary text-on-secondary p-4 rounded-lg">
        <span className="font-mono text-label-sm text-warning block">DEV / FASE 1</span>
        <h1 className="font-headline text-headline-md mt-0.5">Prueba real CoDi ($0.01 MXN)</h1>
      </div>

      {/* Estado de entorno */}
      <div className="bg-surface-container border border-outline-variant rounded-lg p-4 text-xs flex flex-col gap-1.5">
        <div className="font-bold text-secondary">Estado de configuración</div>
        {envStatus ? (
          <>
            <div>
              PAGOS_MODO:{' '}
              <span className="font-mono font-bold text-primary">{envStatus.pagosModo}</span>
            </div>
            <div>
              PEY_API_KEY:{' '}
              <span className={envStatus.hasPeyApiKey ? 'text-success font-bold' : 'text-error font-bold'}>
                {envStatus.hasPeyApiKey ? 'Configurada' : 'Faltante'}
              </span>
            </div>
            <div>
              PEY_WEBHOOK_SECRET:{' '}
              <span className={envStatus.hasPeyWebhookSecret ? 'text-success font-bold' : 'text-error font-bold'}>
                {envStatus.hasPeyWebhookSecret ? 'Configurado' : 'Faltante'}
              </span>
            </div>
          </>
        ) : (
          <span>Cargando...</span>
        )}
      </div>

      {envStatus?.pagosModo === 'pey' && (
        <input
          type="password"
          autoComplete="off"
          aria-label="PIN para cobros reales"
          placeholder="PIN para cobros reales (DEMO_PIN)"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="w-full px-3 py-2 rounded-md border border-outline bg-surface text-body-md"
        />
      )}

      {/* Prueba Push */}
      <form
        onSubmit={handleTestPush}
        className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col gap-3"
      >
        <h2 className="font-title text-title-md text-secondary">1. Push al celular ($0.01)</h2>
        <input
          type="tel"
          maxLength={10}
          placeholder="Celular 10 dígitos"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
          className="w-full px-3 py-2 rounded-md border border-outline bg-surface text-body-md"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md"
        >
          {loading ? 'Enviando...' : 'Enviar Push $0.01 MXN'}
        </button>
      </form>

      {/* Prueba QR */}
      <div className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col gap-3">
        <h2 className="font-title text-title-md text-secondary">2. Código QR ($0.01)</h2>
        <button
          type="button"
          disabled={loading}
          onClick={handleTestQr}
          className="w-full py-2.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"
        >
          {loading ? 'Generando...' : 'Generar QR $0.01 MXN'}
        </button>

        {qrResult?.qrImage && (
          <div className="flex flex-col items-center gap-2 pt-2">
            <img src={qrResult.qrImage} alt="QR CoDi $0.01" className="w-52 h-52 border rounded-md" />
            <span className="font-mono text-[11px] text-on-surface-variant">
              QR ID: {qrResult.id}
            </span>
          </div>
        )}
      </div>

      {pnResult && (
        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-3 font-mono text-[11px] break-all">
          <div>transactionId: {pnResult.transactionId}</div>
          <div>codiId: {pnResult.codiId}</div>
        </div>
      )}

      {txStatus !== 'IDLE' && (
        <div
          className={`p-4 rounded-lg font-label text-label-md text-center ${
            txStatus === 'PAID'
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          {txStatus === 'PAID'
            ? '¡Pago de $0.01 confirmado (PAID)!'
            : 'Esperando confirmación en tu app bancaria...'}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs">
          {error}
        </div>
      )}
    </div>
  );
}
