import React, { useState } from 'react';
import { TrendingUp, ArrowUpRight } from 'lucide-react';

export const SalesChart: React.FC = () => {
  const [period, setPeriod] = useState<'dia' | 'semana' | 'mes' | 'año'>('dia');

  // Chart data for different periods
  const periodData = {
    dia: {
      total: "$4,850",
      label: "Hoy hasta ahora",
      comparison: "+14.8% vs. ayer a esta hora",
      points: [15, 30, 45, 25, 60, 50, 85, 70, 95],
      labels: ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '17:30'],
      breakdown: [
        { label: 'CoDi (Sin comisión)', percent: '65%', amount: '$3,150', color: 'bg-emerald-500' },
        { label: 'Efectivo', percent: '22%', amount: '$1,070', color: 'bg-neutral-400' },
        { label: 'Tarjeta / Otros', percent: '13%', amount: '$630', color: 'bg-neutral-900' },
      ]
    },
    semana: {
      total: "$32,490",
      label: "Lunes a Domingo",
      comparison: "+21.2% vs. semana anterior",
      points: [30, 45, 60, 40, 75, 90, 80],
      labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      breakdown: [
        { label: 'CoDi (Sin comisión)', percent: '68%', amount: '$22,090', color: 'bg-emerald-500' },
        { label: 'Efectivo', percent: '20%', amount: '$6,500', color: 'bg-neutral-400' },
        { label: 'Tarjeta / Otros', percent: '12%', amount: '$3,900', color: 'bg-neutral-900' },
      ]
    },
    mes: {
      total: "$128,750",
      label: "Noviembre 2026",
      comparison: "+18.5% vs. mes anterior",
      points: [25, 40, 55, 70, 65, 80, 92],
      labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
      breakdown: [
        { label: 'CoDi (Sin comisión)', percent: '70%', amount: '$90,125', color: 'bg-emerald-500' },
        { label: 'Efectivo', percent: '18%', amount: '$23,175', color: 'bg-neutral-400' },
        { label: 'Tarjeta / Otros', percent: '12%', amount: '$15,450', color: 'bg-neutral-900' },
      ]
    },
    año: {
      total: "$1,420,800",
      label: "Año 2026",
      comparison: "+34.0% vs. año 2025",
      points: [20, 35, 45, 50, 65, 70, 85, 95],
      labels: ['Ene-Mar', 'Abr-Jun', 'Jul-Sep', 'Oct-Dic'],
      breakdown: [
        { label: 'CoDi (Sin comisión)', percent: '62%', amount: '$880,896', color: 'bg-emerald-500' },
        { label: 'Efectivo', percent: '25%', amount: '$355,200', color: 'bg-neutral-400' },
        { label: 'Tarjeta / Otros', percent: '13%', amount: '$184,704', color: 'bg-neutral-900' },
      ]
    }
  };

  const current = periodData[period];

  // Generate SVG path from points
  const width = 340;
  const height = 90;
  const step = width / (current.points.length - 1);
  const pathData = current.points.reduce((acc, point, index) => {
    const x = index * step;
    const y = height - (point / 100) * (height - 20) - 10;
    return index === 0 ? `M ${x} ${y}` : `${acc} C ${x - step / 2} ${acc.split(' ').slice(-1)[0]}, ${x - step / 2} ${y}, ${x} ${y}`;
  }, '');

  const areaData = `${pathData} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="bg-white rounded-3xl p-5 lg:p-6 border border-neutral-200/80 shadow-soft flex flex-col justify-between">
      {/* Header with period pill tabs */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              Ritmo de ventas
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                {current.total}
              </h2>
              <span className="text-xs text-neutral-500 font-medium">MXN</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{current.comparison}</span>
            </div>
          </div>

          {/* Period selector pills */}
          <div className="flex items-center p-1 rounded-2xl bg-neutral-100 border border-neutral-200/60 self-start sm:self-auto">
            {(['dia', 'semana', 'mes', 'año'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-xs font-semibold rounded-xl capitalize transition-all ${
                  period === p
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {p === 'dia' ? 'Día' : p === 'semana' ? 'Semana' : p === 'mes' ? 'Mes' : 'Año'}
              </button>
            ))}
          </div>
        </div>

        {/* Minimalist Smooth SVG Chart like the design reference */}
        <div className="py-2">
          <div className="relative w-full h-24 overflow-hidden">
            <svg 
              viewBox={`0 0 ${width} ${height}`} 
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaData} fill="url(#chartGradient)" />
              <path
                d={pathData}
                fill="none"
                stroke="#171717"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Highlight active peak point */}
              <circle
                cx={width - step}
                cy={height - (current.points[current.points.length - 2] / 100) * (height - 20) - 10}
                r="4"
                className="fill-emerald-500 stroke-white stroke-2"
              />
            </svg>
          </div>

          {/* Chart X-axis labels */}
          <div className="flex justify-between items-center text-[11px] text-neutral-400 font-medium px-1 mt-1">
            {current.labels.map((lbl, idx) => (
              <span key={idx}>{lbl}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Breakdown list inspired by reference design */}
      <div className="pt-4 mt-3 border-t border-neutral-100 space-y-2">
        <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2">
          Distribución por método de pago
        </div>
        {current.breakdown.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${item.color}`}></span>
              <span className="text-neutral-700 font-medium">{item.label}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-neutral-900">{item.amount}</span>
              <span className="text-neutral-400 font-mono text-[11px] w-8 text-right">{item.percent}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
