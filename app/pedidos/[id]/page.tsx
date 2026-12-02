import { notFound } from 'next/navigation';
import { ClienteHeader } from '@/components/cliente/ClienteHeader';
import { pedidosEjemplo } from '@/mocks/pedido';
import { PedidoDetalle } from './PedidoDetalle';

export function generateStaticParams() {
  return pedidosEjemplo.map((p) => ({ id: p.id }));
}

export default function PedidoPage({ params }: { params: { id: string } }) {
  const pedido = pedidosEjemplo.find((p) => p.id === params.id);
  if (!pedido) notFound();
  return (
    <div className="min-h-screen bg-canvas">
      <ClienteHeader actual="/pedidos" />
      <PedidoDetalle pedido={pedido} />
    </div>
  );
}
