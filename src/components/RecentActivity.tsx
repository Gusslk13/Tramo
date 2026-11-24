import React from 'react';
import { SaleTransaction } from '../types';
import { QrCode, Banknote, CreditCard, ArrowRight, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface RecentActivityProps {
  transactions: SaleTransaction[];
  onViewAllSales: () => void;
  onSelectTransaction?: (tx: SaleTransaction) => void;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({
  transactions,
  onViewAllSales,
  onSelectTransaction,
}) => {
  const getMethodIcon = (metodo: SaleTransaction['metodo']) => {
    switch (metodo) {
      case 'CoDi':
        return <QrCode className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Efectivo':
        return <Banknote className="w-3.5 h-3.5 text-amber-600" />;
      case 'Tarjeta':
      case 'Transferencia':
        return <CreditCard className="w-3.5 h-3.5 text-blue-600" />;
    }
  };

  const getMethodBadgeBg = (metodo: SaleTransaction['metodo']) => {
    switch (metodo) {
      case 'CoDi':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'Efectivo':
        return 'bg-amber-50 text-amber-700 border-amber-200/60';
      case 'Tarjeta':
      case 'Transferencia':
        return 'bg-blue-50 text-blue-700 border-blue-200/60';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 lg:p-6 border border-neutral-200/80 shadow-soft">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-neutral-900 tracking-tight">
            Actividad reciente
          </h3>
          <p className="text-xs text-neutral-500">
            Últimos cobros y movimientos registrados
          </p>
        </div>

        <button
          onClick={onViewAllSales}
          className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 flex items-center gap-1 transition px-2.5 py-1.5 rounded-xl hover:bg-neutral-100"
        >
          <span>Ver todas</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Transaction List with aesthetic timeline pills */}
      <div className="space-y-2.5">
        {transactions.slice(0, 5).map((tx) => {
          const isConfirmed = tx.estado === 'Confirmado';
          const isPending = tx.estado === 'Pendiente';

          return (
            <div
              key={tx.id}
              onClick={() => onSelectTransaction?.(tx)}
              className="group p-3 rounded-2xl border border-neutral-100 hover:border-neutral-200/80 bg-neutral-50/50 hover:bg-white hover:shadow-soft-sm transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Method icon circle */}
                <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200/70 shadow-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  {getMethodIcon(tx.metodo)}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-900 truncate">
                      {tx.cliente}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getMethodBadgeBg(tx.metodo)}`}>
                      {tx.metodo}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                    {tx.concepto}
                  </p>
                </div>
              </div>

              {/* Amount and Status */}
              <div className="text-right shrink-0">
                <div className="text-sm font-extrabold text-neutral-900">
                  +${tx.monto.toLocaleString('es-MX')} <span className="text-[10px] text-neutral-400 font-normal">MXN</span>
                </div>
                <div className="flex items-center justify-end gap-1 mt-0.5">
                  {isConfirmed && (
                    <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{tx.hora}</span>
                    </span>
                  )}
                  {isPending && (
                    <span className="text-[11px] font-medium text-amber-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>Pendiente</span>
                    </span>
                  )}
                  {!isConfirmed && !isPending && (
                    <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{tx.hora}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Demo indicator banner */}
      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
          Datos de demostración para el Hackatón
        </span>
        <span className="font-mono text-[10px]">Actualización en tiempo real</span>
      </div>
    </div>
  );
};
