import { notFound } from 'next/navigation';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { pedidosEjemplo } from '@/mocks/pedido';
import { PedidoDetalle } from './PedidoDetalle';

export function generateStaticParams() {
  return pedidosEjemplo.map((p) => ({ id: p.id }));
}

export default async function PedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pedido = pedidosEjemplo.find((p) => p.id === id);
  if (!pedido) notFound();
  return (
    <div className="min-h-dvh bg-canvas">
      <ClienteHeader actual="/pedidos" />
      <PedidoDetalle pedido={pedido} />
    </div>
  );
}
