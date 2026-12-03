import type { Metadata } from 'next';
import { DemoApp } from '@/components/demo/DemoApp';

export const metadata: Metadata = { title: 'Demo de Tramo en 5 escenas' };

export default function DemoPage() {
  return <DemoApp />;
}
