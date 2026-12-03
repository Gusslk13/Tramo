import React from 'react';
import { Telefono } from './Telefono';

export const PhoneMockupConfirmed: React.FC = () => {
  return (
    <Telefono className="select-none">
          <div className="px-4 pb-4 pt-12">
            <span className="block text-[11px] font-semibold text-ink-faint">Comprobante de pago</span>
            <p className="font-display text-[22px] font-extrabold leading-tight text-ink">¡Pago confirmado!</p>
            <p className="text-[11px] text-ink-soft">Para Herrería Hernández</p>
          </div>

          {/* Cuerpo */}
          <div className="px-3.5 pb-4 flex flex-col gap-3">
            {/* Tarjeta de éxito */}
            <div className="bg-surface-container border-2 border-success rounded-xl p-3.5 flex flex-col items-center text-center gap-2.5 shadow-sm">
              <div className="w-11 h-11 rounded-full bg-success-container text-success flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">check_circle</span>
              </div>

              <div>
                <span className="font-label text-[10px] text-success font-bold uppercase tracking-wider block">
                  Transferencia CoDi SPEI Exitosa
                </span>
                <p className="font-headline text-[24px] leading-tight text-secondary tabular-nums mt-0.5">
                  $4,000 <span className="text-[12px] font-normal text-on-surface-variant">MXN</span>
                </p>
                <p className="font-body text-[12px] text-on-surface">
                  Anticipo y compra de acero
                </p>
              </div>

              <div className="w-full pt-2.5 border-t border-outline-variant flex flex-col gap-1 text-left text-[11px]">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Trabajo:</span>
                  <span className="font-bold text-on-surface">Portón de herrería</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Beneficiario:</span>
                  <span className="font-bold text-on-surface">Herrería Hernández</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Medio de cobro:</span>
                  <span className="font-bold text-success">CoDi (Banco de México)</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Comisión cobrada:</span>
                  <span className="font-bold text-on-surface">$0.00 MXN</span>
                </div>
              </div>
            </div>

            {/* Nota de acreditación */}
            <div className="p-2.5 bg-surface-container-low rounded-lg border border-outline-variant flex items-start gap-2 text-[10px] text-on-surface-variant">
              <span className="material-symbols-outlined text-primary text-[15px] shrink-0">info</span>
              <p className="leading-snug">
                El pago fue acreditado en la cuenta del especialista de inmediato y quedó registrado en la línea de tiempo.
              </p>
            </div>

            {/* Botón simulado */}
            <div className="flex flex-col gap-1">
              <div className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-[11px] flex items-center justify-center gap-1.5 shadow-sm">
                <span className="material-symbols-outlined text-[15px]">timeline</span>
                <span>Ver línea de tiempo del pedido</span>
              </div>
              <p className="text-center font-label text-[9px] text-on-surface-variant">
                Directo a la cuenta de Herrería Hernández · Sin comisión
              </p>
            </div>
          </div>
    </Telefono>
  );
};
