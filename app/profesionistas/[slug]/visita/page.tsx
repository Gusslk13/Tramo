import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { DemoTag } from '@/components/ui';
import { profesionistas, servicios } from '@/mocks/profesionistas';
import { FormularioVisita } from './FormularioVisita';

export function generateStaticParams() {
  return profesionistas.map((p) => ({ slug: p.slug }));
}

export default function VisitaPage({ params }: { params: { slug: string } }) {
  const pro = profesionistas.find((p) => p.slug === params.slug);
  if (!pro) notFound();
  const visita = servicios.find((s) => s.profesionista_id === pro.id && s.modalidad === 'visita');

  return (
    <div className="min-h-screen bg-canvas">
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
        {visita && <FormularioVisita pro={pro.nombre_negocio} slug={pro.slug} precio={visita.desde} />}
      </main>
    </div>
  );
}
