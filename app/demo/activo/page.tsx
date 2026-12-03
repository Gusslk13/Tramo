import type { Metadata } from 'next';
import { DemoApp } from '@/components/demo/DemoApp';

export const metadata: Metadata = { title: 'Tramo · Demo con actividad' };

export default function DemoActivoPage() {
  return <DemoApp modo="activo" />;
}
