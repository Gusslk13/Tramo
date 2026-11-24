import React, { useState } from 'react';
import { 
  X, 
  QrCode, 
  PlusCircle, 
  UserPlus, 
  CheckCircle2, 
  Share2, 
  Copy, 
  Sparkles,
  Smartphone,
  Check
} from 'lucide-react';
import { SaleTransaction, Customer } from '../types';

interface QuickActionsModalProps {
  type: 'sale' | 'codi' | 'customer' | null;
  initialCustomerName?: string;
  onClose: () => void;
  onAddSale: (sale: Omit<SaleTransaction, 'id' | 'hora' | 'fecha'>) => void;
  onAddCustomer: (customer: Omit<Customer, 'id' | 'totalCompras' | 'saldoPendiente' | 'ultimaVisita' | 'pedidosTotales'>) => void;
}

export const QuickActionsModal: React.FC<QuickActionsModalProps> = ({
  type,
  initialCustomerName = '',
  onClose,
  onAddSale,
  onAddCustomer,
}) => {
  // Sale form states
  const [saleClient, setSaleClient] = useState('');
  const [saleConcept, setSaleConcept] = useState('');
  const [saleAmount, setSaleAmount] = useState('');
  const [saleMethod, setSaleMethod] = useState<'CoDi' | 'Efectivo' | 'Tarjeta'>('CoDi');

  // CoDi form states
  const [codiAmount, setCodiAmount] = useState('');
  const [codiConcept, setCodiConcept] = useState('');
  const [codiClient, setCodiClient] = useState('');
  const [codiGenerated, setCodiGenerated] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Customer form states
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');

  React.useEffect(() => {
    if (initialCustomerName) {
      setCodiClient(initialCustomerName);
      setSaleClient(initialCustomerName);
    }
  }, [initialCustomerName, type]);

  if (!type) return null;

  const handleSubmitSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saleAmount || !saleConcept) return;

    onAddSale({
      cliente: saleClient || 'Cliente de mostrador',
      concepto: saleConcept,
      monto: parseFloat(saleAmount),
      metodo: saleMethod,
      estado: 'Confirmado',
    });
    onClose();
  };

  const handleGenerateCodi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codiAmount) return;
    setCodiGenerated(true);
  };

  const handleSimulatePaymentReceived = () => {
    // When the merchant simulates that customer scanned the CoDi QR
    onAddSale({
      cliente: codiClient || 'Cliente CoDi',
      concepto: codiConcept || 'Cobro mediante CoDi QR',
      monto: parseFloat(codiAmount),
      metodo: 'CoDi',
      estado: 'Confirmado',
    });
    setCodiGenerated(false);
    onClose();
  };

  const handleSubmitCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone) return;

    onAddCustomer({
      nombre: custName,
      telefono: custPhone,
      email: custEmail,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white w-full max-w-lg rounded-3xl p-6 lg:p-7 shadow-floating border border-neutral-200/90 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-2xl text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* MODAL 1: REGISTRAR VENTA */}
        {type === 'sale' && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-neutral-900 text-white flex items-center justify-center">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-neutral-900 tracking-tight">Registrar nueva venta</h3>
                <p className="text-xs text-neutral-500">Agrega una venta realizada en tu negocio</p>
              </div>
            </div>

            <form onSubmit={handleSubmitSale} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Monto de la venta (MXN) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-neutral-400">$</span>
                  <input
                    type="number"
                    step="0.5"
                    required
                    placeholder="0.00"
                    value={saleAmount}
                    onChange={(e) => setSaleAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-2xl bg-neutral-50 border border-neutral-200 text-neutral-900 font-bold text-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  ¿Qué vendiste? (Concepto o productos) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 2 cafés americanos y pastel de zanahoria"
                  value={saleConcept}
                  onChange={(e) => setSaleConcept(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Cliente (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Nombre del cliente o mostrador"
                  value={saleClient}
                  onChange={(e) => setSaleClient(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-2">
                  Forma de cobro recibida
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['CoDi', 'Efectivo', 'Tarjeta'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setSaleMethod(method)}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition ${
                        saleMethod === method
                          ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                      }`}
                    >
                      {method === 'CoDi' ? '📲 CoDi' : method === 'Efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm shadow-md transition transform active:scale-98"
                >
                  Confirmar y registrar venta
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL 2: CREAR COBRO CODI */}
        {type === 'codi' && (
          <div>
            {!codiGenerated ? (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-neutral-900 tracking-tight">Cobrar con CoDi</h3>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                        Sin comisiones
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">Genera un código QR dinámico de cobro inmediato</p>
                  </div>
                </div>

                <form onSubmit={handleGenerateCodi} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Monto a cobrar (MXN) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xl font-bold text-neutral-400">$</span>
                      <input
                        type="number"
                        step="0.5"
                        required
                        autoFocus
                        placeholder="0.00"
                        value={codiAmount}
                        onChange={(e) => setCodiAmount(e.target.value)}
                        className="w-full pl-8 pr-4 py-3 rounded-2xl bg-neutral-50 border border-neutral-200 text-neutral-900 font-extrabold text-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Concepto del cobro (lo verá el cliente en su banco)
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Consumo mesa 2 / Panadería artesanal"
                      value={codiConcept}
                      onChange={(e) => setCodiConcept(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Nombre del cliente (opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Nombre del cliente"
                      value={codiClient}
                      onChange={(e) => setCodiClient(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                    />
                  </div>

                  <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200/80 text-xs text-neutral-600 flex items-start gap-2.5">
                    <Smartphone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      El cliente puede escanear con la app de cualquier banco en México: <strong>BBVA, Banorte, Santander, Hey Banco, Nu, Citibanamex, etc.</strong>
                    </span>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition transform active:scale-98 flex items-center justify-center gap-2"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Generar Código QR de CoDi</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* CoDi QR Ready View */
              <div className="text-center">
                <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-semibold mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Código de Cobro Listo</span>
                </div>

                <h3 className="text-3xl font-extrabold text-neutral-900 mb-1">
                  ${parseFloat(codiAmount).toLocaleString('es-MX', { minimumFractionDigits: 2 })} <span className="text-sm font-medium text-neutral-500">MXN</span>
                </h3>
                <p className="text-xs text-neutral-500 mb-4">
                  {codiConcept || 'Cobro CoDi'} {codiClient ? `para ${codiClient}` : ''}
                </p>

                {/* Simulated CoDi QR Code Box */}
                <div className="inline-block p-4 bg-white rounded-3xl border-2 border-dashed border-neutral-300 shadow-soft mb-4">
                  <div className="w-52 h-52 bg-neutral-900 rounded-2xl p-3 flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Visual QR Pattern representation */}
                    <QrCode className="w-full h-full text-white" />
                  </div>
                  <div className="mt-2 text-[11px] font-mono text-neutral-500">
                    Vigencia: 14:59 min • Ref: CD-{Math.floor(100000 + Math.random() * 900000)}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-4">
                  <button
                    onClick={() => {
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold transition"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Enlace copiado' : 'Copiar enlace'}</span>
                  </button>
                  <button
                    onClick={() => alert("Enlace de cobro listo para compartir por WhatsApp al cliente")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartir</span>
                  </button>
                </div>

                {/* Simulation button for Demo */}
                <div className="pt-2 border-t border-neutral-100">
                  <button
                    onClick={handleSimulatePaymentReceived}
                    className="w-full py-3 px-4 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition transform active:scale-98"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Simular pago recibido (Demostración Hackatón)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODAL 3: AGREGAR CLIENTE */}
        {type === 'customer' && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-neutral-900 text-white flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-neutral-900 tracking-tight">Nuevo cliente</h3>
                <p className="text-xs text-neutral-500">Registra los datos de contacto de tu cliente</p>
              </div>
            </div>

            <form onSubmit={handleSubmitCustomer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Ej. Roberto Morales o Papelería San Juan"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Número de teléfono (WhatsApp) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ej. 33 1234 5678"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Correo electrónico (opcional)
                </label>
                <input
                  type="email"
                  placeholder="cliente@ejemplo.com"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm shadow-md transition transform active:scale-98"
                >
                  Guardar cliente en directorio
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
