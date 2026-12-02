import React from 'react';

export const PhoneMockupConfirmed: React.FC = () => {
  return (
    <div className="relative mx-auto w-full max-w-[320px] select-none">
      {/* Bloque arquitectónico estilo Barragán detrás del teléfono */}
      <div
        className="hidden sm:block absolute -top-5 -right-5 w-32 h-40 bg-acento rounded-lg -z-10"
        aria-hidden="true"
      />
      <div
        className="hidden sm:block absolute -bottom-5 -left-5 w-28 h-28 bg-primary rounded-lg -z-10"
        aria-hidden="true"
      />

      {/* Halo suave del color principal detrás del celular */}
      <div
        className="absolute inset-x-6 inset-y-10 -z-10 rounded-[48px] bg-primary/30 blur-3xl"
        aria-hidden="true"
      />

      {/* Botones laterales: volumen a la izquierda, encendido a la derecha */}
      <span className="absolute -left-[3px] top-24 h-8 w-[3px] rounded-l-sm bg-[#2B2B2B]" aria-hidden="true" />
      <span className="absolute -left-[3px] top-36 h-14 w-[3px] rounded-l-sm bg-[#2B2B2B]" aria-hidden="true" />
      <span className="absolute -left-[3px] top-52 h-14 w-[3px] rounded-l-sm bg-[#2B2B2B]" aria-hidden="true" />
      <span className="absolute -right-[3px] top-40 h-20 w-[3px] rounded-r-sm bg-[#2B2B2B]" aria-hidden="true" />

      {/* Borde metálico fino: degradado gris de #3A3A3A a #6B6B6B alrededor de todo el marco */}
      <div
        className="rounded-[46px] p-[2px] shadow-[0_40px_80px_-24px_rgba(10,10,10,0.55),0_16px_32px_-16px_rgba(10,10,10,0.4)]"
        style={{ background: 'linear-gradient(145deg, #6B6B6B 0%, #3A3A3A 50%, #6B6B6B 100%)' }}
      >
        {/* Marco negro sólido con esquinas redondeadas en los 4 lados */}
        <div className="relative rounded-[44px] bg-[#0A0A0A] p-3">
          {/* Isla dinámica */}
          <div
            className="absolute left-1/2 top-[22px] z-30 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-[#0A0A0A] ring-1 ring-white/10"
            aria-hidden="true"
          />

        {/* Pantalla interna replicando Pago confirmado */}
        <div className="bg-surface rounded-[34px] overflow-hidden flex flex-col">
          {/* HeaderBarragan compacto */}
          <div className="bg-secondary text-on-secondary px-4 pt-11 pb-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-14 h-full bg-primary" aria-hidden="true" />
            <div className="relative z-10 pr-10">
              <span className="font-label text-[10px] text-secondary-container tracking-wide block">
                Comprobante de pago
              </span>
              <p className="font-headline text-[20px] leading-tight text-on-secondary mt-0.5">
                ¡Pago confirmado!
              </p>
              <p className="font-body text-[11px] text-secondary-container/90 mt-0.5">
                Para Herrería Hernández
              </p>
            </div>
          </div>

          {/* Cuerpo */}
          <div className="px-3.5 -mt-3 pb-4 relative z-20 flex flex-col gap-3">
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
        </div>
        </div>
      </div>
    </div>
  );
};
