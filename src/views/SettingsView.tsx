import React, { useState } from 'react';
import { 
  Building2, 
  CreditCard, 
  Bell, 
  ShieldCheck, 
  Save, 
  Check, 
  Smartphone,
  Store,
  RefreshCw
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/mockData';

export const SettingsView: React.FC = () => {
  const [nombreNegocio, setNombreNegocio] = useState(BUSINESS_INFO.nombre);
  const [propietario, setPropietario] = useState(BUSINESS_INFO.propietario);
  const [banco, setBanco] = useState(BUSINESS_INFO.banco);
  const [clabe, setClabe] = useState(BUSINESS_INFO.clabeCodi);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 lg:p-7 border border-neutral-200/80 shadow-soft">
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Ajustes generales
        </span>
        <h2 className="text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight mt-0.5">
          Configuración de Moventa
        </h2>
        <p className="text-xs lg:text-sm text-neutral-500 mt-1">
          Configura los datos de tu negocio y la cuenta bancaria donde recibes tus pagos de CoDi.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Data */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-soft">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-800">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">Datos de tu negocio</h3>
              <p className="text-xs text-neutral-500">Esta información aparecerá en tus tickets y solicitudes de cobro</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Nombre comercial del negocio
              </label>
              <input
                type="text"
                value={nombreNegocio}
                onChange={(e) => setNombreNegocio(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Nombre del titular / responsable
              </label>
              <input
                type="text"
                value={propietario}
                onChange={(e) => setPropietario(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>
          </div>
        </div>

        {/* Banking and CoDi settings */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-soft">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">Cuenta bancaria para recibir CoDi</h3>
              <p className="text-xs text-neutral-500">Los pagos que escaneen tus clientes caerán directamente a esta cuenta</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Banco receptor
              </label>
              <input
                type="text"
                value={banco}
                onChange={(e) => setBanco(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Cuenta CLABE interbancaria (18 dígitos)
              </label>
              <input
                type="text"
                maxLength={18}
                value={clabe}
                onChange={(e) => setClabe(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm font-mono text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/60 text-xs text-emerald-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Cuenta vinculada y certificada para recibir pagos CoDi según estándares de Banxico.</span>
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 animate-fadeIn">
              <Check className="w-4 h-4" />
              <span>Cambios guardados con éxito</span>
            </span>
          )}

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs shadow-md transition transform active:scale-95"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>Guardar configuración</span>
          </button>
        </div>
      </form>
    </div>
  );
};
