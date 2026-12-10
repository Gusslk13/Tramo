import Link from 'next/link';
import { ArcoMark, Logo } from '@/components/ui';
import { BotonInstalar } from '@/components/pwa/BotonInstalar';

const enlaces = [
  { href: '/explorar', etiqueta: 'Explorar', corta: 'Explorar' },
  { href: '/hoy', etiqueta: 'Lo necesito hoy', corta: 'Hoy' },
  { href: '/comparar', etiqueta: 'Cotizaciones', corta: 'Cotizar' },
  { href: '/pedidos', etiqueta: 'Mis pedidos', corta: 'Pedidos' },
];

/** Encabezado de las pantallas del cliente: logo y dos accesos. */
export function ClienteHeader({ actual }: { actual?: '/explorar' | '/hoy' | '/comparar' | '/pedidos' }) {
  return (
    <header className="solo-navegador sticky top-0 z-30 border-b border-line bg-canvas/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-pagina items-center justify-between gap-2 px-3 sm:gap-4 sm:px-8">
        <Link href="/" aria-label="Tramo, ir al inicio" className="inline-flex min-h-[44px] min-w-[44px] items-center">
          <span className="hidden sm:inline-flex"><Logo /></span>
          <ArcoMark className="h-8 w-8 sm:hidden" />
        </Link>
        <nav aria-label="Principal">
          <ul className="flex items-center sm:gap-1">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  aria-current={actual === e.href ? 'page' : undefined}
                  className={
                    'inline-flex min-h-[40px] items-center rounded-full px-2 text-label-md min-[380px]:px-3 sm:px-4 sm:text-label-lg transition-colors duration-state-change ' +
                    (actual === e.href ? 'bg-cobalt-50 text-cobalt' : 'text-ink-soft hover:bg-ink/5 hover:text-ink')
                  }
                >
                  <span className="sm:hidden">{e.corta}</span>
                  <span className="hidden sm:inline">{e.etiqueta}</span>
                </Link>
              </li>
            ))}
            <li className="solo-navegador ml-1">
              <BotonInstalar variante="icono" />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
