'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ClipboardList, FilePlus2, Home, MessageCircle, Search, User, Wallet } from 'lucide-react';
import { ArcoMark, cn } from '@/components/ui';
import { enModoApp, leerRol, type Rol } from '@/lib/modoApp';

const PESTANAS = {
  cliente: [
    ['/app/cliente', 'Inicio', Home],
    ['/explorar', 'Buscar', Search],
    ['/pedidos', 'Pedidos', ClipboardList],
    ['/app/mensajes', 'Mensajes', MessageCircle],
    ['/app/perfil', 'Perfil', User],
  ],
  especialista: [
    ['/app/especialista', 'Inicio', Home],
    ['/app/especialista/pedidos', 'Pedidos', ClipboardList],
    ['/especialista/oferta', 'Cotizar', FilePlus2],
    ['/app/especialista/cobros', 'Cobros', Wallet],
    ['/app/perfil', 'Perfil', User],
  ],
} as const;

const TITULOS: [RegExp, string][] = [
  [/^\/explorar/, 'Buscar'],
  [/^\/hoy/, 'Lo necesito hoy'],
  [/^\/comparar/, 'Cotizaciones'],
  [/^\/profesionistas\/.+\/visita/, 'Agendar visita'],
  [/^\/profesionistas/, 'Especialista'],
  [/^\/servicios/, 'Paquetes'],
  [/^\/pedidos\/.+/, 'Pedido'],
  [/^\/pedidos/, 'Pedidos'],
  [/^\/app\/mensajes/, 'Mensajes'],
  [/^\/app\/perfil/, 'Perfil'],
  [/^\/app\/especialista\/pedidos/, 'Pedidos'],
  [/^\/app\/especialista\/cobros/, 'Cobros'],
  [/^\/especialista\/oferta/, 'Cotizar'],
  [/^\/especialista\/avance/, 'Subir avance'],
  [/^\/especialista\/qr/, 'Mi QR'],
  [/^\/especialista\/servicios/, 'Nuevo servicio'],
  [/^\/especialista\/horas/, 'Registrar horas'],
  [/^\/privacidad/, 'Privacidad'],
  [/^\/terminos/, 'Términos'],
];

/** Pantallas que en la app no se muestran: llevan a su equivalente. */
const EQUIVALENTE: Record<string, string> = {
  '/': '/app',
  '/demo': '/app',
  '/especialista/panel': '/app/especialista',
  '/especialista/historial': '/app/especialista/cobros',
};

/** Encabezado con "regresar" y barra inferior. Solo se ven con `modo-app` (ver globals.css). */
export function ChromeApp({ children }: { children: ReactNode }) {
  const ruta = usePathname() || '/';
  const router = useRouter();
  const [rol, setRol] = useState<Rol>('cliente');

  useEffect(() => {
    if (!enModoApp()) return;
    if (EQUIVALENTE[ruta]) return router.replace(EQUIVALENTE[ruta]);
    setRol(leerRol() ?? 'cliente');
  }, [ruta, router]);

  // En la app, los enlaces a la portada, el demo o el panel web llevan a su pantalla equivalente.
  useEffect(() => {
    const alTocar = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a');
      if (!a || !enModoApp() || a.origin !== window.location.origin) return;
      const destino = EQUIVALENTE[a.pathname];
      if (!destino) return;
      e.preventDefault();
      router.push(destino);
    };
    document.addEventListener('click', alTocar, true);
    return () => document.removeEventListener('click', alTocar, true);
  }, [router]);

  const pestanas = PESTANAS[rol];
  const esRaiz = pestanas.some(([href]) => href === ruta);
  const titulo = TITULOS.find(([r]) => r.test(ruta))?.[1];
  // El chat trae su propio encabezado; la bienvenida y la portada van limpias.
  const sinChrome = ['/', '/index', '/demo', '/app'].includes(ruta) || ruta.startsWith('/chat') || ruta.startsWith('/c/');
  // En el detalle de un especialista manda su botón de contratar, no la barra.
  const sinBarra = sinChrome || ruta.startsWith('/profesionistas');

  const regresar = () => (window.history.length > 1 ? router.back() : router.replace('/app'));

  return (
    <>
      {!sinChrome && (
        <header className="solo-app sticky top-0 z-40 border-b border-line bg-canvas pt-[env(safe-area-inset-top)] print:hidden">
          <div className="mx-auto flex h-14 max-w-pagina items-center gap-2 px-3">
            {esRaiz ? (
              <ArcoMark className="mx-1.5 h-7 w-7" />
            ) : (
              <button type="button" onClick={regresar} aria-label="Regresar" className="grid h-11 w-11 place-items-center rounded-full text-ink active:bg-ink/10">
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
            )}
            <p className="font-display text-title-lg text-ink">{titulo ?? 'Tramo'}</p>
          </div>
        </header>
      )}
      {children}
      {!sinBarra && (
        <>
          <div className="solo-app h-[calc(4rem+env(safe-area-inset-bottom))] flex-none" aria-hidden />
          <nav aria-label="Navegación de la app" className="solo-app fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] print:hidden">
            <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
              {pestanas.map(([href, texto, Icono]) => (
                <li key={href} className="min-w-0">
                  <Link
                    href={href}
                    aria-current={ruta === href ? 'page' : undefined}
                    className={cn(
                      'flex h-full flex-col items-center justify-center gap-1 text-label-xs active:bg-ink/5',
                      ruta === href ? 'font-bold text-cobalt' : 'text-ink-soft',
                    )}
                  >
                    <Icono className="h-5 w-5" strokeWidth={ruta === href ? 2.25 : 1.75} aria-hidden />
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </>
  );
}
