import React, { useState } from 'react';
import { Customer } from '../types';
import { 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  QrCode, 
  Clock, 
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface CustomersViewProps {
  customers: Customer[];
  onOpenNewCustomer: () => void;
  onOpenNewCodiForCustomer: (customerName: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onOpenNewCustomer,
  onOpenNewCodiForCustomer,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = customers.filter(
    (c) =>
      c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.telefono.includes(searchTerm)
  );

  const totalPendiente = customers.reduce((sum, c) => sum + c.saldoPendiente, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Directorio y cuentas
          </span>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-0.5">
            Clientes del negocio
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Administra a tus clientes frecuentes, teléfonos de contacto y saldos por cobrar.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewCustomer}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold shadow-md transition transform active:scale-95"
          >
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <span>Agregar nuevo cliente</span>
          </button>
        </div>
      </div>

      {/* Summary Mini Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-4 border border-neutral-200/80 shadow-soft">
          <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Total de clientes</div>
          <div className="text-2xl font-extrabold text-neutral-900 mt-1">{customers.length} personas / empresas</div>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-neutral-200/80 shadow-soft">
          <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Total por cobrar</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">${totalPendiente.toLocaleString('es-MX')} MXN</div>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-neutral-200/80 shadow-soft">
          <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Clientes al corriente</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {customers.filter((c) => c.saldoPendiente === 0).length} de {customers.length}
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white rounded-3xl p-4 border border-neutral-200/80 shadow-soft">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre o teléfono de cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
          />
        </div>
      </div>

      {/* Customers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft flex flex-col justify-between hover:shadow-soft-lg transition group"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-neutral-100 border border-neutral-200 text-neutral-800 font-extrabold text-sm flex items-center justify-center group-hover:bg-neutral-900 group-hover:text-white transition">
                    {c.nombre.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">{c.nombre}</h3>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-500">
                      <Phone className="w-3 h-3 text-neutral-400" />
                      <span>{c.telefono}</span>
                    </div>
                  </div>
                </div>

                {c.saldoPendiente > 0 ? (
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-1 rounded-full">
                    Debe ${c.saldoPendiente}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-full">
                    Al corriente
                  </span>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-neutral-100 text-xs">
                <div>
                  <span className="text-neutral-400">Total acumulado:</span>
                  <div className="font-extrabold text-neutral-900 text-sm mt-0.5">
                    ${c.totalCompras.toLocaleString('es-MX')} MXN
                  </div>
                </div>
                <div>
                  <span className="text-neutral-400">Pedidos realizados:</span>
                  <div className="font-extrabold text-neutral-900 text-sm mt-0.5">
                    {c.pedidosTotales} pedidos
                  </div>
                </div>
              </div>
            </div>

            {/* Actions for customer */}
            <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-neutral-400">
                Última compra: {c.ultimaVisita}
              </span>

              <button
                onClick={() => onOpenNewCodiForCustomer(c.nombre)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-semibold transition"
              >
                <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                <span>Cobrar con CoDi</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
