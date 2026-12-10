'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Repeat } from 'lucide-react';
import { InterruptorReal } from '@/components/demo/CobroReal';
import { useCobroApp } from '@/components/app/Cobro';
import { Avatar, Card } from '@/components/ui';
import { guardarRol, inicioDe, leerRol, type Rol } from '@/lib/modoApp';
import { especialistaEjemplo } from '@/mocks/especialista';

const enlaces: Record<Rol, [string, string][]> = {
  cliente: [
    ['/pedidos', 'Mis pedidos y recibos'],
    ['/comparar', 'Comparar cotizaciones'],
  ],
  especialista: [
    ['/especialista/qr', 'Mi QR de presentación'],
    ['/especialista/servicios/nuevo', 'Publicar un servicio'],
    ['/especialista/horas', 'Registrar horas'],
    ['/especialista/avance', 'Subir avance'],
  ],
};
const legales: [string, string][] = [
  ['/privacidad', 'Privacidad'],
  ['/terminos', 'Términos'],
];

function Lista({ filas }: { filas: [string, string][] }) {
  return (
    <Card className="mt-4 divide-y divide-line">
      {filas.map(([href, texto]) => (
        <Link key={href} href={href} className="flex min-h-[52px] items-center justify-between gap-3 px-4 text-label-lg text-ink active:bg-ink/5">
          {texto}
          <ChevronRight className="h-5 w-5 text-ink-faint" aria-hidden />
        </Link>
      ))}
    </Card>
  );
}

export default function Perfil() {
  const router = useRouter();
  const cobro = useCobroApp();
  const [rol, setRol] = useState<Rol>('cliente');
  useEffect(() => setRol(leerRol() ?? 'cliente'), []);

  const nombre = rol === 'cliente' ? 'Cliente de ejemplo' : especialistaEjemplo.nombre_negocio;
  const otro: Rol = rol === 'cliente' ? 'especialista' : 'cliente';

  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-8 pt-5">
      <div className="flex items-center gap-4">
        <Avatar nombre={nombre} />
        <div className="min-w-0">
          <h1 className="font-display text-headline-sm text-ink">{nombre}</h1>
          <p className="text-body-sm text-ink-soft">
            {rol === 'cliente' ? 'Del Valle, Ciudad de México' : `${especialistaEjemplo.titular} · Herrería`}
          </p>
        </div>
      </div>

      <Lista filas={enlaces[rol]} />

      <button
        type="button"
        onClick={() => {
          guardarRol(otro);
          router.push(inicioDe(otro));
        }}
        className="mt-4 flex min-h-[52px] w-full items-center gap-3 rounded-2xl border border-line px-4 text-label-lg text-cobalt active:bg-cobalt-50"
      >
        <Repeat className="h-5 w-5" aria-hidden />
        {otro === 'especialista' ? 'Cambiar a especialista' : 'Cambiar a cliente'}
      </button>

      <h2 className="mt-7 text-label-md text-ink-soft">Ajustes</h2>
      <Card className="mt-2 p-4">
        <p className="mb-1 text-body-sm text-ink-soft">Cobros reales con Pey. Apagado, todo es simulación.</p>
        <InterruptorReal cobro={cobro} />
      </Card>

      <Lista filas={legales} />
      <p className="mt-5 text-center text-body-sm text-ink-soft">Datos de demostración</p>
    </main>
  );
}
