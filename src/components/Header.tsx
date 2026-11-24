import React from 'react';
import { 
  Search, 
  Bell, 
  Calendar, 
  Menu, 
  Sun, 
  PlusCircle, 
  QrCode, 
  UserPlus 
} from 'lucide-react';
import { NavSection } from '../types';

interface HeaderProps {
  currentSection: NavSection;
  onOpenMobileMenu: () => void;
  onOpenNewSale: () => void;
  onOpenNewCodi: () => void;
  onOpenNewCustomer: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSection,
  onOpenMobileMenu,
  onOpenNewSale,
  onOpenNewCodi,
  onOpenNewCustomer,
}) => {
  const getSectionTitle = (section: NavSection) => {
    switch (section) {
      case 'inicio':
        return 'Panel de control';
      case 'ventas':
        return 'Ventas y pedidos';
      case 'clientes':
        return 'Directorio de clientes';
      case 'cobros':
        return 'Cobros con CoDi';
      case 'reportes':
        return 'Reportes del negocio';
      case 'configuracion':
        return 'Configuración del negocio';
      default:
        return 'Panel de control';
    }
  };

  const getSectionSubtitle = (section: NavSection) => {
    switch (section) {
      case 'inicio':
        return 'Resumen en tiempo real de tus ventas y cobros';
      case 'ventas':
        return 'Registra ventas rápidas y gestiona pedidos pendientes';
      case 'clientes':
        return 'Historial de compras, teléfonos y saldos por cobrar';
      case 'cobros':
        return 'Genera códigos QR de CoDi para cobrar directo sin comisiones';
      case 'reportes':
        return 'Conoce cuánto has ganado y cuáles son tus productos estrella';
      case 'configuracion':
        return 'Cuenta CLABE bancaria, datos fiscales y horarios';
      default:
        return '';
    }
  };

  return (
    <header className="mb-6 lg:mb-8">
      {/* Top Bar with Widgets */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Mobile menu trigger & Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 rounded-2xl bg-white border border-neutral-200/80 shadow-sm text-neutral-700 hover:bg-neutral-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
                  {getSectionTitle(currentSection)}
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-medium border border-neutral-200/60 hidden sm:inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  En vivo
                </span>
              </div>
              <p className="text-xs lg:text-sm text-neutral-500 mt-0.5">
                {getSectionSubtitle(currentSection)}
              </p>
            </div>
          </div>
        </div>

        {/* Right side floating widgets & pills inspired by reference design */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date pill */}
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white border border-neutral-200/70 shadow-soft-sm text-xs font-semibold text-neutral-700">
            <Calendar className="w-3.5 h-3.5 text-neutral-500" />
            <span>23 Noviembre 2026</span>
          </div>

          {/* Status / Weather pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-neutral-200/70 shadow-soft-sm text-xs font-semibold text-neutral-700">
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>24°C Guadalajara</span>
          </div>

          {/* Search pill */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar cliente, venta o cobro..."
              className="w-full sm:w-60 pl-9 pr-3.5 py-2 rounded-2xl bg-white border border-neutral-200/80 shadow-soft-sm text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
            />
          </div>

          {/* Notification Button */}
          <button 
            className="relative p-2.5 rounded-2xl bg-white border border-neutral-200/80 shadow-soft-sm text-neutral-700 hover:bg-neutral-50 transition"
            title="Notificaciones"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
          </button>
        </div>
      </div>

      {/* Quick Action Pills for small businesses */}
      <div className="mt-4 flex flex-wrap items-center gap-2 pt-1 border-t border-neutral-200/40">
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mr-1">
          Acciones rápidas:
        </span>
        <button
          onClick={onOpenNewSale}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium shadow-sm transition transform active:scale-95"
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Registrar venta</span>
        </button>
        <button
          onClick={onOpenNewCodi}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-200/80 text-xs font-medium shadow-soft-sm transition transform active:scale-95"
        >
          <QrCode className="w-3.5 h-3.5 text-emerald-600" />
          <span>Crear cobro CoDi</span>
        </button>
        <button
          onClick={onOpenNewCustomer}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-200/80 text-xs font-medium shadow-soft-sm transition transform active:scale-95"
        >
          <UserPlus className="w-3.5 h-3.5 text-neutral-600" />
          <span>Agregar cliente</span>
        </button>
      </div>
    </header>
  );
};
