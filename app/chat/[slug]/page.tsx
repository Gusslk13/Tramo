import { notFound } from 'next/navigation';
import { getProfesionista } from '@/lib/data/marketplace';
import { ChatCliente } from './ChatCliente';

export const dynamic = 'force-dynamic';

export default async function ChatPage({ params }: { params: { slug: string } }) {
  const pro = await getProfesionista(params.slug);
  if (!pro) notFound();
  return <ChatCliente slug={pro.slug} nombreNegocio={pro.nombre_negocio} />;
}
