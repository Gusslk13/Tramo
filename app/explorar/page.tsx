import { getProfesionistas } from '@/lib/data/marketplace';
import { ExplorarCliente } from './ExplorarCliente';

export const dynamic = 'force-dynamic';

export default async function Page() {
  return <ExplorarCliente profesionistas={await getProfesionistas()} />;
}
