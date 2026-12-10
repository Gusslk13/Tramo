import Link from 'next/link';
import { Droplets, Hammer, PlugZap, Ruler, Search, Zap } from 'lucide-react';
import { ProfessionalCard } from '@/components/ui';
import { getProfesionistas } from '@/lib/data/marketplace';

export const revalidate = 300;

const oficios = [
  ['Herrero', Hammer],
  ['Electricista', PlugZap],
  ['Plomero', Droplets],
  ['Carpintero', Ruler],
] as const;

export default async function InicioCliente() {
  const cercanos = (await getProfesionistas())
    .sort((a, b) => (a.distancia_km ?? 99) - (b.distancia_km ?? 99))
    .slice(0, 4);

  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-8 pt-5">
      <h1 className="font-display text-display-lg-mobile text-ink">¡Hola!</h1>
      <p className="text-body-lg text-ink-soft">¿Qué necesitas arreglar hoy?</p>

      <form action="/explorar" role="search" className="relative mt-4">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
        <input
          type="search"
          name="q"
          aria-label="Buscar por oficio, nombre o colonia"
          placeholder="Portón, fuga, colonia…"
          className="min-h-[52px] w-full rounded-full border border-line bg-paper pl-12 pr-4 text-[16px] text-ink focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15"
        />
      </form>

      <ul className="mt-5 grid grid-cols-4 gap-2" aria-label="Oficios">
        {oficios.map(([oficio, Icono]) => (
          <li key={oficio}>
            <Link href={`/explorar?oficio=${oficio}`} className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-paper px-1 py-3 text-label-xs text-ink active:bg-cobalt-50">
              <Icono className="h-6 w-6 text-cobalt" strokeWidth={1.75} aria-hidden />
              {oficio}
            </Link>
          </li>
        ))}
      </ul>

      <Link href="/hoy" className="mt-5 flex items-center gap-3 rounded-2xl bg-cobalt p-4 text-white active:bg-cobalt-700">
        <Zap className="h-6 w-6 flex-none" aria-hidden />
        <span>
          <span className="block font-display text-title-lg">Lo necesito hoy</span>
          <span className="block text-body-sm">Quienes están disponibles ahorita</span>
        </span>
      </Link>

      <h2 className="mt-7 font-display text-title-lg text-ink">Cerca de ti</h2>
      <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-4">
        {cercanos.map((p) => (
          <li key={p.id} className="min-w-0">
            <ProfessionalCard profesionista={p} />
          </li>
        ))}
      </ul>
    </main>
  );
}
