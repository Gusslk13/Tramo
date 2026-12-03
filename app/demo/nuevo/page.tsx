import type { Metadata } from 'next';
import { DemoApp } from '@/components/demo/DemoApp';

export const metadata: Metadata = { title: 'Tramo · Demo desde cero' };

export default function DemoNuevoPage() {
  return <DemoApp modo="nuevo" />;
}
