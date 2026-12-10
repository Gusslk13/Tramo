import Link from 'next/link';
import { BellRing, ChevronRight, MessageSquareText } from 'lucide-react';
import { Card } from '@/components/ui';
import { especialistaEjemplo as e, historialCobros, solicitudesNuevas } from '@/mocks/especialista';
import { mxn, mxnExacto } from '@/lib/format';

export default function InicioEspecialista() {
  const ultimo = historialCobros[0];
  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-8 pt-5">
      <h1 className="font-display text-headline-lg text-ink">Buenas, {e.nombre_negocio}</h1>

      <Link href="/app/especialista/cobros" className="mt-4 block rounded-2xl bg-acento p-4 text-white">
        <p className="flex items-center gap-2 text-label-lg">
          <BellRing className="h-5 w-5" aria-hidden />
          Cayó tu pago
        </p>
        <p className="num mt-1 font-display text-display-lg-mobile">{mxnExacto(ultimo.monto)}</p>
        <p className="text-body-sm">
          {ultimo.concepto} · {ultimo.etapa}
        </p>
      </Link>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-acento-50 p-4">
          <dt className="text-label-sm text-ink-soft">Cobrado este mes</dt>
          <dd className="num font-display text-headline-sm text-acento">{mxn(e.cobrado_mes)}</dd>
        </div>
        <div className="rounded-2xl bg-cobalt-50 p-4">
          <dt className="text-label-sm text-ink-soft">Por cobrar</dt>
          <dd className="num font-display text-headline-sm text-cobalt">{mxn(e.por_cobrar)}</dd>
        </div>
      </dl>

      <Link href="/app/especialista/pedidos" className="mt-3 flex min-h-[56px] items-center justify-between rounded-2xl border border-line px-4 text-label-lg text-ink active:bg-ink/5">
        <span>
          Pedidos activos: <span className="num">{e.trabajos_activos}</span>
        </span>
        <ChevronRight className="h-5 w-5 text-ink-faint" aria-hidden />
      </Link>

      <h2 className="mt-7 font-display text-title-lg text-ink">Solicitudes nuevas</h2>
      <ul className="mt-3 grid gap-3">
        {solicitudesNuevas.map((s) => (
          <li key={s.id}>
            <Link href="/especialista/oferta" className="block rounded-2xl">
              <Card interactiva className="flex items-start gap-3 p-4">
                <MessageSquareText className="mt-0.5 h-5 w-5 flex-none text-cobalt" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-label-lg text-ink">{s.resumen}</span>
                  <span className="block text-body-sm text-ink-soft">
                    {s.colonia} · {s.hace} · Toca para cotizar
                  </span>
                </span>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
