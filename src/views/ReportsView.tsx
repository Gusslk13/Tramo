import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PiggyBank, 
  Coffee, 
  Award, 
  Calendar,
  Clock
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const topProducts = [
    { name: 'Café de Especialidad 1kg (Grano/Molido)', ventas: 84, total: '$23,520 MXN', porcentaje: '32%' },
    { name: 'Latte de la Casa (Mesa y Para llevar)', ventas: 142, total: '$10,650 MXN', porcentaje: '24%' },
    { name: 'Panino Gourmet Artesanal', ventas: 78, total: '$7,410 MXN', porcentaje: '18%' },
    { name: 'Pastel de Zanahoria & Nuez', ventas: 56, total: '$4,480 MXN', porcentaje: '14%' },
    { name: 'Cold Brew con Infusión Cítrica', ventas: 45, total: '$3,825 MXN', porcentaje: '12%' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 lg:p-7 border border-neutral-200/80 shadow-soft">
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Resumen de resultados
        </span>
        <h2 className="text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight mt-0.5">
          Reportes del negocio
        </h2>
        <p className="text-xs lg:text-sm text-neutral-500 mt-1">
          Cifras claras y directas para tomar mejores decisiones sobre tus compras, horarios y productos.
        </p>
      </div>

      {/* Highlights: Ahorro en comisiones + Ventas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft">
          <div className="flex items-center gap-2 text-emerald-600 mb-2">
            <PiggyBank className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Ahorro en comisiones</span>
          </div>
          <div className="text-3xl font-extrabold text-neutral-900">$2,480 <span className="text-xs font-medium text-neutral-500">MXN</span></div>
          <p className="text-xs text-neutral-500 mt-1">
            Lo que te ahorraste este mes al cobrar por CoDi en vez de terminal tradicional de tarjeta (3.5% + IVA).
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft">
          <div className="flex items-center gap-2 text-neutral-800 mb-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wider">Ticket promedio</span>
          </div>
          <div className="text-3xl font-extrabold text-neutral-900">$220 <span className="text-xs font-medium text-neutral-500">MXN</span></div>
          <p className="text-xs text-neutral-500 mt-1">
            Promedio que gasta cada cliente en cada compra en tu negocio.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft">
          <div className="flex items-center gap-2 text-neutral-800 mb-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider">Hora pico</span>
          </div>
          <div className="text-3xl font-extrabold text-neutral-900">09:30 - 12:00</div>
          <p className="text-xs text-neutral-500 mt-1">
            Horario en que recibes el mayor número de clientes y ventas.
          </p>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900">
              Productos y servicios más vendidos
            </h3>
            <p className="text-xs text-neutral-500">
              Tus artículos estrella ordenados por facturación del mes
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700">
            Top 5 del mes
          </span>
        </div>

        <div className="space-y-3">
          {topProducts.map((p, index) => (
            <div key={index} className="p-3.5 rounded-2xl bg-neutral-50/70 border border-neutral-200/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-xl bg-neutral-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <div>
                  <div className="text-xs font-bold text-neutral-900">{p.name}</div>
                  <div className="text-[11px] text-neutral-400">{p.ventas} unidades vendidas</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-extrabold text-neutral-900">{p.total}</div>
                <div className="text-[11px] font-semibold text-emerald-600">{p.porcentaje} de ventas</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
