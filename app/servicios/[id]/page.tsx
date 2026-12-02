import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { DemoTag } from '@/components/ui';
import { profesionistas, servicios } from '@/mocks/profesionistas';
import { ContratarServicio } from './ContratarServicio';

export function generateStaticParams() {
  return servicios.map((s) => ({ id: s.id }));
}

export default function ServicioPage({ params }: { params: { id: string } }) {
  const servicio = servicios.find((s) => s.id === params.id);
  if (!servicio) notFound();
  const pro = profesionistas.find((p) => p.id === servicio.profesionista_id);
  if (!pro) notFound();

  return (
    <div className="min-h-screen bg-canvas">
      <ClienteHeader />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-6 sm:px-8">
        <Link href={`/profesionistas/${pro.slug}`} className="inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
          ← {pro.nombre_negocio}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">{servicio.titulo}</h1>
          {pro.es_demo && <DemoTag />}
        </div>
        <p className="mt-2 max-w-[60ch] text-body-lg text-ink-soft">{servicio.descripcion}</p>

        <ContratarServicio servicio={servicio} slug={pro.slug} nombreNegocio={pro.nombre_negocio} />
      </main>
    </div>
  );
}
