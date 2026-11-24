import React, { useState } from 'react';
import { 
  QrCode, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  ArrowUpRight, 
  Smartphone,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import { MOCK_CODI_HISTORY, BUSINESS_INFO } from '../data/mockData';

interface PaymentsViewProps {
  onOpenNewCodi: () => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({ onOpenNewCodi }) => {
  const [copiedClabe, setCopiedClabe] = useState(false);

  const copyClabe = () => {
    navigator.clipboard?.writeText(BUSINESS_INFO.clabeCodi);
    setCopiedClabe(true);
    setTimeout(() => setCopiedClabe(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 lg:p-7 border border-neutral-200/80 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              CoDi Banxico • 0% Comisión
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
            Cobros Digitales con CoDi
          </h2>
          <p className="text-xs lg:text-sm text-neutral-500 mt-1 max-w-xl">
            Recibe pagos de cualquier banco en México directo a tu cuenta de cheques o débito. Sin comisiones bancarias ni rentas de terminal.
          </p>
        </div>

        <button
          onClick={onOpenNewCodi}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition transform active:scale-95 shrink-0"
        >
          <QrCode className="w-4 h-4" />
          <span>Generar nuevo cobro QR</span>
        </button>
      </div>

      {/* Grid: Account details & How CoDi works */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Account Info */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft">
          <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Cuenta de depósito
          </div>
          <div className="text-lg font-bold text-neutral-900 mt-1">
            {BUSINESS_INFO.banco}
          </div>
          <div className="mt-2 p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/60 flex items-center justify-between font-mono text-xs">
            <span className="text-neutral-700">{BUSINESS_INFO.clabeCodi}</span>
            <button 
              onClick={copyClabe}
              className="text-neutral-500 hover:text-neutral-900 p-1"
              title="Copiar CLABE"
            >
              {copiedClabe ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            Titular: {BUSINESS_INFO.propietario}
          </p>
        </div>

        {/* Feature 1 */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold mb-3">
            0%
          </div>
          <h4 className="text-sm font-bold text-neutral-900">Sin comisiones por cobro</h4>
          <p className="text-xs text-neutral-500 mt-1">
            A diferencia de terminales tradicionales que descuentan del 3% al 4.5% + IVA por cada venta, CoDi es 100% gratuito.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold mb-3">
            <Clock className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-neutral-900">Acreditación en segundos</h4>
          <p className="text-xs text-neutral-500 mt-1">
            El dinero se transfiere en tiempo real mediante la infraestructura del Banco de México (SPEI). No tienes que esperar días.
          </p>
        </div>
      </div>

      {/* History of CoDi requests */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900">
              Historial de códigos CoDi generados
            </h3>
            <p className="text-xs text-neutral-500">
              Monitorea los cobros generados en caja o mostrador
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600 font-medium">
            Mostrando últimos cobros
          </span>
        </div>

        <div className="divide-y divide-neutral-100">
          {MOCK_CODI_HISTORY.map((req) => (
            <div key={req.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  req.estado === 'Cobrado' 
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/60'
                    : 'bg-neutral-100 text-neutral-500 border border-neutral-200'
                }`}>
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-900">{req.concepto}</span>
                    <span className="text-[10px] font-mono text-neutral-400">{req.referencia}</span>
                  </div>
                  <div className="text-[11px] text-neutral-400 mt-0.5">
                    Cliente: {req.clienteNombre} • Creado a las {req.fechaCreacion}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-extrabold text-neutral-900">
                  ${req.monto.toLocaleString('es-MX')} MXN
                </div>
                <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${
                  req.estado === 'Cobrado'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {req.estado === 'Cobrado' ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Cobro exitoso</span>
                    </>
                  ) : (
                    <span>Expirado</span>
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
