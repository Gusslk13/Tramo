import React, { useState } from 'react';
import { QrCode, Sparkles, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface DarkHighlightCardProps {
  onOpenNewCodi: () => void;
}

export const DarkHighlightCard: React.FC<DarkHighlightCardProps> = ({ onOpenNewCodi }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyClabe = () => {
    navigator.clipboard?.writeText("012180004567891234");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#121316] text-white rounded-3xl p-5 lg:p-6 shadow-soft-lg flex flex-col justify-between relative overflow-hidden group">
      {/* Background soft ambient glow */}
      <div className="absolute -top-16 -right-16 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-neutral-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Terminal CoDi Digital
            </span>
          </div>
          <span className="text-[10px] bg-white/10 text-neutral-300 px-2 py-0.5 rounded-full font-mono">
            Banxico 2026
          </span>
        </div>

        <h3 className="text-xl font-bold text-white tracking-tight leading-snug">
          Cobra directo desde tu mostrador
        </h3>
        <p className="text-xs text-neutral-400 mt-1">
          Sin terminal física, sin rentas mensuales y con acreditación inmediata.
        </p>

        {/* Visual QR / Minimal Hologram aesthetic */}
        <div className="my-5 p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex items-center gap-4 relative overflow-hidden">
          <div className="w-16 h-16 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-inner">
            <QrCode className="w-full h-full text-neutral-900" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <span>QR Dinámico Activo</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-[11px] text-neutral-400 truncate mt-0.5">
              Tu cliente solo abre su app bancaria y escanea.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
                0% Comisión
              </span>
              <span className="text-[10px] text-neutral-400">
                100% Directo a tu cuenta
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CLABE & CTA */}
      <div className="relative z-10 pt-3 border-t border-neutral-800/80">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="text-neutral-400">Cuenta CLABE vinculada:</span>
          <button 
            onClick={handleCopyClabe}
            className="text-[11px] text-neutral-300 hover:text-white font-mono flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg border border-white/10"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>¡Copiada!</span>
              </>
            ) : (
              <span>••• 1234 (Copiar)</span>
            )}
          </button>
        </div>

        <button
          onClick={onOpenNewCodi}
          className="w-full py-3 px-4 rounded-2xl bg-white text-neutral-900 font-bold text-xs flex items-center justify-center gap-2 hover:bg-neutral-100 transition shadow-sm group-hover:shadow-md transform active:scale-[0.98]"
        >
          <span>Generar cobro para cliente</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
};
