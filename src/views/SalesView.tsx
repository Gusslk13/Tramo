import React, { useState } from 'react';
import { SaleTransaction } from '../types';
import { 
  PlusCircle, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  QrCode, 
  Banknote, 
  CreditCard,
  Download,
  Calendar
} from 'lucide-react';

interface SalesViewProps {
  transactions: SaleTransaction[];
  onOpenNewSale: () => void;
}

export const SalesView: React.FC<SalesViewProps> = ({ transactions, onOpenNewSale }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Confirmado' | 'Pendiente'>('Todos');

  const filtered = transactions.filter((t) => {
    const matchesSearch = t.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.concepto.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'Todos' || t.estado === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalFiltrado = filtered.reduce((acc, curr) => acc + curr.monto, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Control de operaciones
          </span>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-0.5">
            Ventas y pedidos
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Revisa todos los tickets generados, entregas pendientes y cobros registrados.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewSale}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold shadow-md transition transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span>Registrar nueva venta</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 lg:p-5 border border-neutral-200/80 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por cliente o producto vendido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {(['Todos', 'Confirmado', 'Pendiente'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-neutral-900 text-white shadow-sm'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/80'
              }`}
            >
              {status === 'Todos' ? 'Todos los registros' : status === 'Confirmado' ? 'Cobrados' : 'Por cobrar'}
            </button>
          ))}
        </div>
      </div>

      {/* Sales Table / Cards */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-soft overflow-hidden">
        <div className="p-4 bg-neutral-50/70 border-b border-neutral-200/60 flex items-center justify-between text-xs text-neutral-500 font-semibold">
          <span>Mostrando {filtered.length} operaciones</span>
          <span className="text-neutral-900 font-bold">Total listado: ${totalFiltrado.toLocaleString('es-MX')} MXN</span>
        </div>

        <div className="divide-y divide-neutral-100">
          {filtered.map((t) => (
            <div 
              key={t.id}
              className="p-4 lg:p-5 hover:bg-neutral-50/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 text-neutral-700 flex items-center justify-center font-bold text-xs shrink-0">
                  {t.metodo === 'CoDi' ? <QrCode className="w-5 h-5 text-emerald-600" /> : t.metodo === 'Efectivo' ? <Banknote className="w-5 h-5 text-amber-600" /> : <CreditCard className="w-5 h-5 text-blue-600" />}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-neutral-900">{t.cliente}</span>
                    <span className="text-[11px] font-mono text-neutral-400 font-medium">#{t.id}</span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">{t.concepto}</p>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-400">
                    <Calendar className="w-3 h-3" />
                    <span>{t.fecha}</span>
                    <span>•</span>
                    <span>Método: {t.metodo}</span>
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-0 pt-2 sm:pt-0 border-neutral-100">
                <span className="text-base font-extrabold text-neutral-900">
                  ${t.monto.toLocaleString('es-MX')} MXN
                </span>
                <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${
                  t.estado === 'Confirmado' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                    : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                }`}>
                  {t.estado === 'Confirmado' ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Cobro Recibido</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" />
                      <span>Pago Pendiente</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
