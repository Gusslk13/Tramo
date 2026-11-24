import React from 'react';
import { 
  Home, 
  ShoppingBag, 
  Users, 
  QrCode, 
  BarChart3, 
  Settings, 
  Sparkles,
  ChevronRight,
  Store
} from 'lucide-react';
import { NavSection } from '../types';
import { BUSINESS_INFO } from '../data/mockData';

interface SidebarProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  isOpenMobile,
  onCloseMobile
}) => {
  const navItems = [
    { id: 'inicio' as NavSection, label: 'Inicio', icon: Home },
    { id: 'ventas' as NavSection, label: 'Ventas y pedidos', icon: ShoppingBag, badge: '5' },
    { id: 'clientes' as NavSection, label: 'Clientes', icon: Users },
    { id: 'cobros' as NavSection, label: 'Cobros CoDi', icon: QrCode, badge: 'Directo' },
    { id: 'reportes' as NavSection, label: 'Reportes', icon: BarChart3 },
    { id: 'configuracion' as NavSection, label: 'Configuración', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside className={`
        fixed lg:static top-0 bottom-0 left-0 z-50
        w-72 lg:w-64 p-3 lg:p-4 flex flex-col justify-between
        bg-white/95 lg:bg-white rounded-r-3xl lg:rounded-3xl border border-neutral-200/80 shadow-soft
        transform transition-transform duration-300 ease-in-out
        ${isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div>
          <div className="flex items-center justify-between px-3 py-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                M
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xl tracking-tight text-neutral-900">Moventa</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    CoDi
                  </span>
                </div>
                <p className="text-xs text-neutral-400 font-medium">Gestión para tu negocio</p>
              </div>
            </div>
            
            <button 
              onClick={onCloseMobile} 
              className="lg:hidden p-2 rounded-xl text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
            >
              ✕
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectSection(item.id);
                    onCloseMobile();
                  }}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-medium
                    transition-all duration-200 group
                    ${isActive 
                      ? 'bg-neutral-900 text-white shadow-md' 
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-900'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      isActive 
                        ? 'bg-white/20 text-white' 
                        : item.badge === 'Directo'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                          : 'bg-neutral-200 text-neutral-700'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Banner CoDi Destacado */}
          <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-br from-neutral-50 to-neutral-100 border border-neutral-200/70 text-xs">
            <div className="flex items-center gap-2 mb-1 text-neutral-900 font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Cobros sin comisión</span>
            </div>
            <p className="text-neutral-500 text-[11px] leading-relaxed">
              Recibe transferencias inmediatas por CoDi directo a tu cuenta de banco.
            </p>
          </div>
        </div>

        {/* User / Business Card */}
        <div className="pt-4 border-t border-neutral-100">
          <div className="p-2.5 rounded-2xl bg-neutral-50 border border-neutral-200/60 flex items-center justify-between hover:bg-neutral-100/70 transition cursor-pointer">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-neutral-200 flex items-center justify-center font-bold text-neutral-700 text-xs shrink-0">
                <Store className="w-4 h-4 text-neutral-700" />
              </div>
              <div className="truncate">
                <div className="text-xs font-semibold text-neutral-900 truncate">
                  {BUSINESS_INFO.nombre}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-emerald-700 font-medium">Caja abierta</span>
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
          </div>
        </div>
      </aside>
    </>
  );
};
