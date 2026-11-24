import React from 'react';
import { QrCode, PlusCircle, ArrowUpRight } from 'lucide-react';

interface FloatingActionBarProps {
  onOpenNewCodi: () => void;
  onOpenNewSale: () => void;
}

export const FloatingActionBar: React.FC<FloatingActionBarProps> = ({
  onOpenNewCodi,
  onOpenNewSale,
}) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
      <div className="flex items-center gap-2 p-1.5 pl-4 pr-2 bg-neutral-950/90 text-white rounded-full shadow-floating backdrop-blur-md border border-white/10 hover:bg-black transition-all">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs font-bold tracking-tight pr-2">Cobro rápido CoDi</span>
        </div>

        <button
          onClick={onOpenNewCodi}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-neutral-900 font-bold text-xs hover:bg-neutral-100 transition shadow-sm transform active:scale-95"
        >
          <QrCode className="w-3.5 h-3.5 text-emerald-600" />
          <span>Generar QR</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
        </button>

        <button
          onClick={onOpenNewSale}
          className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white transition transform active:scale-95"
          title="Registrar venta rápida"
        >
          <PlusCircle className="w-4 h-4 text-emerald-400" />
        </button>
      </div>
    </div>
  );
};
