import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Avatar } from '@/components/ui';
import { getProfesionistas } from '@/lib/data/marketplace';
import { cotizacionesParaComparar } from '@/mocks/chat';
import { mxn } from '@/lib/format';

export const revalidate = 300;

export default async function Mensajes() {
  const todos = await getProfesionistas();
  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-8 pt-4">
      <h1 className="sr-only">Mensajes</h1>
      <ul className="divide-y divide-line">
        {cotizacionesParaComparar.map(({ slug, oferta }) => {
          const p = todos.find((x) => x.slug === slug);
          if (!p) return null;
          return (
            <li key={slug}>
              <Link href={`/chat/${slug}`} className="flex items-center gap-3 py-4 active:bg-ink/5">
                <Avatar nombre={p.nombre_negocio} tamano="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-title-md text-ink">{p.nombre_negocio}</span>
                  <span className="block truncate text-body-sm text-ink-soft">
                    Te mandó una oferta por {mxn(oferta.monto_total)}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 flex-none text-ink-faint" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
