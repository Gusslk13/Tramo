'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Hammer, Search } from 'lucide-react';
import { ArcoMark } from '@/components/ui';
import { guardarRol, inicioDe, leerRol, type Rol } from '@/lib/modoApp';

const opciones = [
  ['cliente', 'Busco un especialista', 'Cotiza, sigue el avance y paga por etapas.', Search],
  ['especialista', 'Soy especialista', 'Arma ofertas, sube avances y cobra con CoDi.', Hammer],
] as const;

/** Entrada de la app: la primera vez pregunta el rol; después va directo a su inicio. */
export default function Bienvenida() {
  const router = useRouter();
  const [preguntar, setPreguntar] = useState(false);

  useEffect(() => {
    const rol = leerRol();
    if (rol) router.replace(inicioDe(rol));
    else setPreguntar(true);
  }, [router]);

  const elegir = (rol: Rol) => {
    guardarRol(rol);
    router.replace(inicioDe(rol));
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="text-center">
        <ArcoMark className="mx-auto h-20 w-20" />
        <h1 className="mt-4 font-display text-display-lg-mobile text-ink">Tramo</h1>
        <p className="mt-1 text-body-lg text-ink-soft">Paga conforme avanza el trabajo.</p>
      </div>
      <div className={`grid gap-3 ${preguntar ? '' : 'invisible'}`}>
        {opciones.map(([rol, titulo, texto, Icono]) => (
          <button
            key={rol}
            type="button"
            onClick={() => elegir(rol)}
            className="flex items-center gap-4 rounded-2xl border border-line-strong bg-paper p-5 text-left active:scale-[.98] active:border-cobalt"
          >
            <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-cobalt text-white">
              <Icono className="h-6 w-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-title-lg text-ink">{titulo}</span>
              <span className="block text-body-sm text-ink-soft">{texto}</span>
            </span>
            <ChevronRight className="h-5 w-5 flex-none text-ink-faint" aria-hidden />
          </button>
        ))}
      </div>
    </main>
  );
}
