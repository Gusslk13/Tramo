'use client';

import React, { useEffect, useState } from 'react';

interface FlowStep {
  number: string;
  actor: string;
  title: string;
  detail: string;
  icon: string;
  accent: 'primary' | 'secondary' | 'success' | 'warning';
}

const FLOW_STEPS: FlowStep[] = [
  {
    number: '01',
    actor: 'Cliente',
    title: 'Cliente aprueba la etapa',
    detail: 'Marca "Confirmo que se entregó lo acordado" y se registra fecha y hora.',
    icon: 'fact_check',
    accent: 'primary',
  },
  {
    number: '02',
    actor: 'Tramo → Pey',
    title: 'Tramo crea el cobro con la API de Pey',
    detail: 'Llama a POST /codi/pn (notificación push) o POST /codi/qr con metadata.',
    icon: 'api',
    accent: 'secondary',
  },
  {
    number: '03',
    actor: 'Cliente',
    title: 'El cliente autoriza en la app de su banco',
    detail: 'Acepta el mensaje CoDi o escanea el QR desde su banca móvil.',
    icon: 'smartphone',
    accent: 'primary',
  },
  {
    number: '04',
    actor: 'CoDi / Banxico',
    title: 'Mueven el dinero de banco a banco',
    detail: 'Transferencia SPEI instantánea directa al especialista, sin pasar por Tramo.',
    icon: 'account_balance',
    accent: 'warning',
  },
  {
    number: '05',
    actor: 'Pey → Tramo',
    title: 'Pey envía un webhook firmado a Tramo',
    detail: 'Evento codi.pn.payment_received o codi.qr.payment_received con firma.',
    icon: 'webhook',
    accent: 'secondary',
  },
  {
    number: '06',
    actor: 'Tramo',
    title: 'Verifica la firma y marca la etapa como pagada',
    detail: 'Valida webhook-signature con Standard Webhooks y actualiza Supabase.',
    icon: 'verified_user',
    accent: 'success',
  },
  {
    number: '07',
    actor: 'Especialista',
    title: 'Ve el pago en su línea de tiempo',
    detail: 'La etapa pasa a Pagada CoDi y se habilita el siguiente tramo del trabajo.',
    icon: 'timeline',
    accent: 'success',
  },
];

export const CodiPeyFlowDiagram: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FLOW_STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const accentStyles = {
    primary: 'bg-primary text-on-primary',
    secondary: 'bg-secondary text-on-secondary',
    success: 'bg-success text-on-success',
    warning: 'bg-acento text-white',
  };

  return (
    <div className="bg-surface-container border-2 border-secondary rounded-xl p-5 sm:p-8 rotulo-shadow">
      {/* Encabezado del diagrama */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-6 border-b border-outline-variant">
        <div>
          <span className="font-mono text-label-sm uppercase tracking-wider text-primary font-bold">
            Arquitectura de cobro en vivo
          </span>
          <h3 className="font-headline text-headline-md text-secondary mt-0.5">
            Recorrido de punta a punta: de la aprobación al banco
          </h3>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success-container text-on-success-container text-label-sm font-label self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse-dot" />
          <span>Paso activo: {FLOW_STEPS[activeIndex].number}</span>
        </div>
      </div>

      {/* Flujo visual animado en desktop (SVG + nodos) y móvil (timeline vertical conectado) */}
      <div className="relative">
        {/* Línea conectora animada en escritorio (fila superior 1-4 y fila inferior 5-7) */}
        <svg
          className="hidden lg:block w-full h-10 mb-2 overflow-visible"
          viewBox="0 0 1000 40"
          fill="none"
          aria-hidden="true"
        >
          <line
            x1="60"
            y1="20"
            x2="940"
            y2="20"
            stroke="#E3E2E0"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="60"
            y1="20"
            x2="940"
            y2="20"
            stroke="#1F4FA3"
            strokeWidth="3"
            strokeLinecap="round"
            className="animate-flow-dash"
          />
          {[60, 206, 353, 500, 646, 793, 940].map((cx, idx) => (
            <circle
              key={cx}
              cx={cx}
              cy="20"
              r={activeIndex === idx ? 9 : 6}
              fill={
                idx <= 1
                  ? '#1F4FA3'
                  : idx === 3
                  ? '#0B7A75'
                  : idx >= 5
                  ? '#2E7D5B'
                  : '#14213D'
              }
              className="transition-all duration-300"
            />
          ))}
        </svg>

        {/* Grid de 7 pasos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {FLOW_STEPS.map((step, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`text-left rounded-lg p-3.5 border transition-all duration-300 flex flex-col justify-between gap-2.5 relative ${
                  isActive
                    ? 'bg-primary-container/60 border-primary shadow-md -translate-y-0.5'
                    : 'bg-surface border-outline-variant hover:border-secondary/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${accentStyles[step.accent]}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{step.icon}</span>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-on-surface-variant">
                    {step.number}
                  </span>
                </div>

                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary font-bold block">
                    {step.actor}
                  </span>
                  <h4 className="font-title text-[14px] leading-snug font-bold text-secondary mt-0.5">
                    {step.title}
                  </h4>
                  <p className="font-body text-[12px] leading-snug text-on-surface-variant mt-1">
                    {step.detail}
                  </p>
                </div>

                {/* Conector móvil hacia abajo */}
                {idx < FLOW_STEPS.length - 1 && (
                  <div
                    className="sm:hidden flex justify-center -mb-6 pt-1 text-primary"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
