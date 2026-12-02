'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Printer } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import { ArcoMark, Button, DemoTag } from '@/components/ui';
import { profesionistas } from '@/mocks/profesionistas';

const pro = profesionistas[0];

/**
 * Cartel con el QR del perfil. El código apunta al perfil público; imprímelo
 * y pégalo en tu taller o tu camioneta para que te encuentren y te contraten.
 */
export default function QrImprimiblePage() {
  const [qr, setQr] = useState<string>('');
  const [enlace, setEnlace] = useState('');

  useEffect(() => {
    const url = `${window.location.origin}/profesionistas/${pro.slug}`;
    setEnlace(url);
    QRCode.toDataURL(url, { width: 640, margin: 1, errorCorrectionLevel: 'M' }).then(setQr);
  }, []);

  return (
    <div className="min-h-screen bg-canvas print:bg-white">
      <div className="print:hidden">
        <EspecialistaHeader />
      </div>
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-8 sm:px-8 print:max-w-none print:p-0">
        <div className="print:hidden">
          <Link href="/especialista/panel" className="inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
            ← Panel
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Tu QR</h1>
            <DemoTag />
          </div>
          <p className="mt-2 text-body-lg text-ink-soft">
            Quien lo escanee ve tu perfil y puede escribirte. Imprímelo en hoja tamaño carta.
          </p>
          <div className="mt-5">
            <Button icono={<Printer className="h-4 w-4" />} onClick={() => window.print()} disabled={!qr}>
              Imprimir cartel
            </Button>
          </div>
        </div>

        {/* Cartel */}
        <section
          aria-label="Cartel imprimible"
          className="mt-8 rounded-3xl border-2 border-cobalt bg-paper p-8 text-center print:mt-0 print:rounded-none print:border-4 print:p-12"
        >
          <div className="flex items-center justify-center gap-2 font-display text-headline-sm font-extrabold text-cobalt">
            <ArcoMark className="h-8 w-8" />
            Tramo
          </div>
          <h2 className="mt-6 font-display text-headline-lg text-ink print:text-display-lg">{pro.nombre_negocio}</h2>
          <p className="text-body-lg text-ink-soft">{pro.especialidad}</p>

          <div className="mx-auto mt-6 grid aspect-square w-full max-w-[320px] place-items-center rounded-2xl border border-line bg-white p-3 print:max-w-[420px]">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={`Código QR del perfil de ${pro.nombre_negocio}`} className="h-full w-full" />
            ) : (
              <span className="text-body-sm text-ink-soft">Generando el código…</span>
            )}
          </div>

          <p className="mt-6 font-display text-title-lg text-ink">Escanea y mira mi trabajo</p>
          <p className="text-body-md text-ink-soft">Cada etapa se paga con CoDi, directo a mi cuenta y sin comisión.</p>
          {enlace && <p className="num mt-4 break-all text-body-sm text-ink-faint">{enlace}</p>}
        </section>
      </main>
    </div>
  );
}
