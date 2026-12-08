import { notFound } from 'next/navigation';
import { getProfesionista } from '@/lib/data/marketplace';
import { ChatCliente } from './ChatCliente';

export const dynamic = 'force-dynamic';

export default async function ChatPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pro = await getProfesionista(slug);
  if (!pro) notFound();
  return <ChatCliente slug={pro.slug} nombreNegocio={pro.nombre_negocio} />;
}
