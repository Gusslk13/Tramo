import { getProfesionistas } from '@/lib/data/marketplace';
import { HoyCliente } from './HoyCliente';

export const dynamic = 'force-dynamic';

export default async function Page() {
  return <HoyCliente profesionistas={await getProfesionistas()} />;
}
