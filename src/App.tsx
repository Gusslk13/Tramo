import React, { useState } from 'react';
import { NavSection, SaleTransaction, Customer } from './types';
import { 
  MOCK_TRANSACTIONS, 
  MOCK_CUSTOMERS, 
  INITIAL_METRICS 
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FloatingActionBar } from './components/FloatingActionBar';
import { QuickActionsModal } from './components/QuickActionsModal';

// Views
import { DashboardView } from './views/DashboardView';
import { SalesView } from './views/SalesView';
import { CustomersView } from './views/CustomersView';
import { PaymentsView } from './views/PaymentsView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';

export const App: React.FC = () => {
  const [currentSection, setCurrentSection] = useState<NavSection>('inicio');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // App data states
  const [transactions, setTransactions] = useState<SaleTransaction[]>(MOCK_TRANSACTIONS);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [metrics, setMetrics] = useState(INITIAL_METRICS);

  // Modal states
  const [activeModal, setActiveModal] = useState<'sale' | 'codi' | 'customer' | null>(null);
  const [prefilledCustomerForCodi, setPrefilledCustomerForCodi] = useState<string>('');

  // Handlers for adding data
  const handleAddSale = (newSaleData: Omit<SaleTransaction, 'id' | 'hora' | 'fecha'>) => {
    const newTx: SaleTransaction = {
      ...newSaleData,
      id: `TX-${Math.floor(1050 + Math.random() * 500)}`,
      hora: 'Hace un momento',
      fecha: 'Hoy, ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
    };

    setTransactions((prev) => [newTx, ...prev]);

    // Update metrics dynamically
    setMetrics((prev) => ({
      ...prev,
      ventasDelDia: prev.ventasDelDia + newSaleData.monto,
      cobrosConfirmados: newSaleData.metodo === 'CoDi' || newSaleData.metodo === 'Efectivo' 
        ? prev.cobrosConfirmados + newSaleData.monto 
        : prev.cobrosConfirmados,
      cobrosConfirmadosCantidad: prev.cobrosConfirmadosCantidad + 1,
    }));
  };

  const handleAddCustomer = (newCustomerData: Omit<Customer, 'id' | 'totalCompras' | 'saldoPendiente' | 'ultimaVisita' | 'pedidosTotales'>) => {
    const newCust: Customer = {
      ...newCustomerData,
      id: `CLI-0${customers.length + 1}`,
      totalCompras: 0,
      saldoPendiente: 0,
      ultimaVisita: 'Hoy, recién registrado',
      pedidosTotales: 0,
    };
    setCustomers((prev) => [newCust, ...prev]);
  };

  const handleOpenCodiForCustomer = (customerName: string) => {
    setPrefilledCustomerForCodi(customerName);
    setActiveModal('codi');
  };

  return (
    <div className="min-h-screen bg-[#eceef2] text-neutral-800 p-2 sm:p-4 lg:p-6 flex flex-col items-center justify-start relative">
      {/* Subtle background ambient light */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-white/40 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 right-1/4 w-96 h-96 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />

      {/* Main floating card container inspired by reference design */}
      <div className="w-full max-w-[1600px] bg-[#f8f9fa] rounded-[28px] lg:rounded-[36px] p-3 sm:p-5 lg:p-7 shadow-soft-lg border border-white/60 relative z-10 flex flex-col min-h-[92vh]">
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-7 flex-1">
          {/* 1. SIDEBAR */}
          <Sidebar
            currentSection={currentSection}
            onSelectSection={(sec) => setCurrentSection(sec)}
            isOpenMobile={isMobileMenuOpen}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />

          {/* 2. MAIN CONTENT AREA */}
          <main className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <Header
              currentSection={currentSection}
              onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
              onOpenNewSale={() => setActiveModal('sale')}
              onOpenNewCodi={() => {
                setPrefilledCustomerForCodi('');
                setActiveModal('codi');
              }}
              onOpenNewCustomer={() => setActiveModal('customer')}
            />

            {/* View router */}
            <div className="flex-1 pb-16">
              {currentSection === 'inicio' && (
                <DashboardView
                  metrics={metrics}
                  transactions={transactions}
                  customers={customers}
                  onOpenNewSale={() => setActiveModal('sale')}
                  onOpenNewCodi={() => {
                    setPrefilledCustomerForCodi('');
                    setActiveModal('codi');
                  }}
                  onOpenNewCustomer={() => setActiveModal('customer')}
                  onNavigate={(sec) => setCurrentSection(sec)}
                />
              )}

              {currentSection === 'ventas' && (
                <SalesView
                  transactions={transactions}
                  onOpenNewSale={() => setActiveModal('sale')}
                />
              )}

              {currentSection === 'clientes' && (
                <CustomersView
                  customers={customers}
                  onOpenNewCustomer={() => setActiveModal('customer')}
                  onOpenNewCodiForCustomer={handleOpenCodiForCustomer}
                />
              )}

              {currentSection === 'cobros' && (
                <PaymentsView
                  onOpenNewCodi={() => {
                    setPrefilledCustomerForCodi('');
                    setActiveModal('codi');
                  }}
                />
              )}

              {currentSection === 'reportes' && <ReportsView />}

              {currentSection === 'configuracion' && <SettingsView />}
            </div>
          </main>
        </div>
      </div>

      {/* Floating Action Pill Bar (Lancez votre projet reference style) */}
      <FloatingActionBar
        onOpenNewCodi={() => {
          setPrefilledCustomerForCodi('');
          setActiveModal('codi');
        }}
        onOpenNewSale={() => setActiveModal('sale')}
      />

      {/* Interactive Quick Action Modals */}
      <QuickActionsModal
        type={activeModal}
        initialCustomerName={prefilledCustomerForCodi}
        onClose={() => setActiveModal(null)}
        onAddSale={handleAddSale}
        onAddCustomer={handleAddCustomer}
      />
    </div>
  );
};

export default App;
