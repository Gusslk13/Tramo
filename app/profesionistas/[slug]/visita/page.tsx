import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { DemoTag } from '@/components/ui';
import { getProfesionista, getServicios } from '@/lib/data/marketplace';
import { FormularioVisita } from './FormularioVisita';

export const dynamic = 'force-dynamic';

export default async function VisitaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pro = await getProfesionista(slug);
  if (!pro) notFound();
  const visita = (await getServicios()).find((s) => s.profesionista_id === pro.id && s.modalidad === 'visita');

  return (
    <div className="min-h-dvh bg-canvas">
      <ClienteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-6 sm:px-8">
        <Link href={`/profesionistas/${pro.slug}`} className="inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
          ← {pro.nombre_negocio}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-headline-lg">Agendar visita de diagnóstico</h1>
          {pro.es_demo && <DemoTag />}
        </div>
        <p className="mt-2 text-body-lg text-ink-soft">
          {visita
            ? 'Va a tu casa, mide y te manda la cotización por el chat. La visita se paga con CoDi.'
            : 'Esta persona aún no ofrece visita de diagnóstico.'}
        </p>
        {visita && <FormularioVisita pro={pro.nombre_negocio} proId={pro.id} slug={pro.slug} precio={visita.desde} />}
      </main>
    </div>
  );
}
