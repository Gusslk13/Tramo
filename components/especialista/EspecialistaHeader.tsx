import Link from 'next/link';
import { ArcoMark, Logo } from '@/components/ui';

const enlaces = [
  { href: '/especialista/panel', etiqueta: 'Panel', corta: 'Panel' },
  { href: '/especialista/servicios/nuevo', etiqueta: 'Nuevo servicio', corta: 'Servicio' },
  { href: '/cotizaciones/nueva', etiqueta: 'Nueva cotización', corta: 'Cotizar' },
];

/** Encabezado de las pantallas del especialista. */
export function EspecialistaHeader({ actual }: { actual?: string }) {
  return (
    <header className="solo-navegador sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-pagina items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="Tramo, ir al inicio" className="inline-flex min-h-[44px] min-w-[44px] items-center">
          <span className="hidden sm:inline-flex">
            <Logo />
          </span>
          <ArcoMark className="h-8 w-8 sm:hidden" />
        </Link>
        <nav aria-label="Especialista">
          <ul className="flex items-center gap-1">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  aria-current={actual === e.href ? 'page' : undefined}
                  className={
                    'inline-flex min-h-[40px] items-center rounded-full px-3 text-label-md transition-colors duration-state-change sm:px-4 sm:text-label-lg ' +
                    (actual === e.href ? 'bg-cobalt-50 text-cobalt' : 'text-ink-soft hover:bg-ink/5 hover:text-ink')
                  }
                >
                  <span className="sm:hidden">{e.corta}</span>
                  <span className="hidden sm:inline">{e.etiqueta}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
