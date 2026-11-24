import React from 'react';
import { 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  ShoppingBag, 
  ArrowUpRight, 
  Plus, 
  QrCode, 
  Sparkles,
  FileText,
  CreditCard,
  ChevronRight
} from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { SalesChart } from '../components/SalesChart';
import { DarkHighlightCard } from '../components/DarkHighlightCard';
import { RecentActivity } from '../components/RecentActivity';
import { SaleTransaction, Customer } from '../types';

interface DashboardViewProps {
  metrics: {
    ventasDelDia: number;
    ventasComparativaAyer: string;
    cobrosConfirmados: number;
    cobrosConfirmadosCantidad: number;
    pagosPendientes: number;
    pagosPendientesCantidad: number;
    pedidosPorEntregar: number;
  };
  transactions: SaleTransaction[];
  customers: Customer[];
  onOpenNewSale: () => void;
  onOpenNewCodi: () => void;
  onOpenNewCustomer: () => void;
  onNavigate: (section: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  transactions,
  customers,
  onOpenNewSale,
  onOpenNewCodi,
  onOpenNewCustomer,
  onNavigate,
}) => {
  return (
    <div className="space-y-6 lg:space-y-8 animate-fadeIn">
      {/* 1. METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Ventas del día */}
        <MetricCard
          title="Ventas del día"
          value={`$${metrics.ventasDelDia.toLocaleString('es-MX')}`}
          badge={metrics.ventasComparativaAyer}
          badgeType="success"
          subtitle="vs. ayer"
          icon={TrendingUp}
          iconBg="bg-neutral-900"
          iconColor="text-white"
        />

        {/* Cobros confirmados / Pagos recibidos */}
        <MetricCard
          title="Pagos recibidos"
          value={`$${metrics.cobrosConfirmados.toLocaleString('es-MX')}`}
          badge={`${metrics.cobrosConfirmadosCantidad} confirmados`}
          badgeType="success"
          subtitle="Acreditados hoy"
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          onClick={() => onNavigate('cobros')}
        />

        {/* Pagos pendientes */}
        <MetricCard
          title="Pagos pendientes"
          value={`$${metrics.pagosPendientes.toLocaleString('es-MX')}`}
          badge={`${metrics.pagosPendientesCantidad} clientes`}
          badgeType="warning"
          subtitle="Por cobrar"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          onClick={() => onNavigate('clientes')}
        />

        {/* Pedidos por preparar o entregar */}
        <MetricCard
          title="Pedidos activos"
          value={`${metrics.pedidosPorEntregar}`}
          badge="En curso"
          badgeType="neutral"
          subtitle="Por entregar hoy"
          icon={ShoppingBag}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          onClick={() => onNavigate('ventas')}
        />
      </div>

      {/* 2. MAIN VISUAL ROW: SALES CHART + CODI DARK HIGHLIGHT CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Sales Chart (7 columns on large screens) */}
        <div className="lg:col-span-7 flex">
          <div className="w-full">
            <SalesChart />
          </div>
        </div>

        {/* Dark Highlight Card (5 columns on large screens) */}
        <div className="lg:col-span-5 flex">
          <div className="w-full">
            <DarkHighlightCard onOpenNewCodi={onOpenNewCodi} />
          </div>
        </div>
      </div>

      {/* 3. BOTTOM ROW: RECENT ACTIVITY & PENDING ACTION SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recent Activity list (7 columns) */}
        <div className="lg:col-span-7">
          <RecentActivity 
            transactions={transactions} 
            onViewAllSales={() => onNavigate('ventas')}
          />
        </div>

        {/* Right: Quick Business Shortcuts & Top Clients (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Shortcuts pill container inspired by reference */}
          <div className="bg-white rounded-3xl p-5 lg:p-6 border border-neutral-200/80 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-neutral-900 tracking-tight">
                Operaciones del día
              </h3>
              <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Accesos
              </span>
            </div>

            <div className="space-y-2">
              <div 
                onClick={onOpenNewSale}
                className="p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100/80 border border-neutral-200/60 transition flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-neutral-800 shadow-sm border border-neutral-200/60 group-hover:scale-105 transition-transform">
                    <Plus className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-neutral-900">Registrar venta en mostrador</div>
                    <div className="text-[11px] text-neutral-500">Monto libre o ticket rápido</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition" />
              </div>

              <div 
                onClick={onOpenNewCodi}
                className="p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100/80 border border-neutral-200/60 transition flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-neutral-800 shadow-sm border border-neutral-200/60 group-hover:scale-105 transition-transform">
                    <QrCode className="w-4 h-4 text-neutral-800" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-neutral-900">Generar código CoDi instantáneo</div>
                    <div className="text-[11px] text-neutral-500">Cobro directo a tu banco sin cobro de comisión</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition" />
              </div>

              <div 
                onClick={() => onNavigate('clientes')}
                className="p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100/80 border border-neutral-200/60 transition flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-neutral-800 shadow-sm border border-neutral-200/60 group-hover:scale-105 transition-transform">
                    <Clock className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-neutral-900">Ver saldos pendientes por cobrar</div>
                    <div className="text-[11px] text-neutral-500">{metrics.pagosPendientesCantidad} clientes con cuenta pendiente</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition" />
              </div>
            </div>
          </div>

          {/* Frequent / Best Customers Mini Card */}
          <div className="bg-white rounded-3xl p-5 lg:p-6 border border-neutral-200/80 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-neutral-900 tracking-tight">
                Clientes frecuentes
              </h3>
              <button 
                onClick={() => onNavigate('clientes')}
                className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition"
              >
                Ver todos
              </button>
            </div>

            <div className="divide-y divide-neutral-100">
              {customers.slice(0, 3).map((cust) => (
                <div key={cust.id} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-700 font-bold text-xs flex items-center justify-center border border-neutral-200">
                      {cust.nombre.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-900">{cust.nombre}</div>
                      <div className="text-[11px] text-neutral-400">{cust.pedidosTotales} compras realizadas</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-extrabold text-neutral-900">
                      ${cust.totalCompras.toLocaleString('es-MX')}
                    </div>
                    {cust.saldoPendiente > 0 ? (
                      <span className="text-[10px] text-amber-600 font-semibold bg-amber-50 px-1.5 py-0.5 rounded-md">
                        Debe ${cust.saldoPendiente}
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-600 font-semibold">
                        Al corriente
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
