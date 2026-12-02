import { getProfesionistas } from '@/lib/data/marketplace';
import { QrCliente } from './QrCliente';

export const dynamic = 'force-dynamic';

/** Mientras no haya inicio de sesión, el cartel usa el primer perfil de la lista. */
export default async function Page() {
  const [pro] = await getProfesionistas();
  return <QrCliente pro={pro} />;
}
