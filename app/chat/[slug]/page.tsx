import { notFound } from 'next/navigation';
import { profesionistas } from '@/mocks/profesionistas';
import { ChatCliente } from './ChatCliente';

export function generateStaticParams() {
  return profesionistas.map((p) => ({ slug: p.slug }));
}

export default function ChatPage({ params }: { params: { slug: string } }) {
  const pro = profesionistas.find((p) => p.slug === params.slug);
  if (!pro) notFound();
  return <ChatCliente slug={pro.slug} nombreNegocio={pro.nombre_negocio} />;
}
