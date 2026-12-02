import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArcoMark, Logo } from '@/components/ui';

/** Estructura común de las páginas legales: encabezado, aviso de borrador y pie con enlaces. */
export function LegalLayout({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Tramo, ir al inicio" className="inline-flex min-h-[44px] min-w-[44px] items-center">
          <span className="hidden sm:inline-flex">
            <Logo />
          </span>
          <ArcoMark className="h-8 w-8 sm:hidden" />
        </Link>
        <Link href="/" className="text-label-lg text-ink-soft hover:text-cobalt">
          Volver al inicio
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-6 sm:px-8">
        <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">{titulo}</h1>
        <p className="mt-2 text-body-md text-ink-soft">Última actualización: {actualizado}</p>
        <p className="mt-5 rounded-xl bg-estado-revision-bg p-4 text-body-md text-estado-revision" role="note">
          Borrador del Hackatón México 2026. Falta la revisión de una persona abogada antes de usarlo con clientes reales.
        </p>
        <div className="mt-8 grid gap-8 text-body-lg text-ink [&_h2]:font-display [&_h2]:text-headline-sm [&_h2]:text-ink [&_li]:text-body-lg [&_p]:max-w-[68ch] [&_ul]:grid [&_ul]:gap-2 [&_ul]:pl-5 [&_ul]:list-disc">
          {children}
        </div>
      </main>
      <footer className="border-t border-line">
        <nav
          aria-label="Páginas legales"
          className="mx-auto flex max-w-3xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-label-lg sm:px-8"
        >
          <Link href="/privacidad" className="text-cobalt hover:underline">
            Aviso de privacidad
          </Link>
          <Link href="/terminos" className="text-cobalt hover:underline">
            Términos y condiciones
          </Link>
        </nav>
      </footer>
    </div>
  );
}
