import type { ReactNode } from 'react';

/** El mockup de teléfono de Tramo: marco metálico, isla y botones laterales. */
export function Telefono({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto w-full max-w-[320px] ${className}`}>
      <span className="absolute -left-[3px] top-24 h-8 w-[3px] rounded-l-sm bg-[#2B2B2B]" aria-hidden />
      <span className="absolute -left-[3px] top-36 h-14 w-[3px] rounded-l-sm bg-[#2B2B2B]" aria-hidden />
      <span className="absolute -left-[3px] top-52 h-14 w-[3px] rounded-l-sm bg-[#2B2B2B]" aria-hidden />
      <span className="absolute -right-[3px] top-40 h-20 w-[3px] rounded-r-sm bg-[#2B2B2B]" aria-hidden />
      <div
        className="rounded-[46px] p-[2px] shadow-[0_40px_80px_-28px_rgba(11,14,26,0.45),0_16px_32px_-18px_rgba(11,14,26,0.35)]"
        style={{ background: 'linear-gradient(145deg, #6B6B6B 0%, #3A3A3A 50%, #6B6B6B 100%)' }}
      >
        <div className="relative rounded-[44px] bg-[#0A0A0A] p-3">
          <div
            className="absolute left-1/2 top-[22px] z-30 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-[#0A0A0A] ring-1 ring-white/10"
            aria-hidden
          />
          <div className="flex flex-col overflow-hidden rounded-[34px] bg-white">{children}</div>
        </div>
      </div>
    </div>
  );
}
