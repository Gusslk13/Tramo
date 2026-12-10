'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import { Button, Card, DemoTag, OfferCard, TextArea, TextField } from '@/components/ui';
import type { OfertaPersonalizada } from '@/lib/types';
import { mxn } from '@/lib/format';

interface EtapaForm {
  nombre: string;
  monto: string;
}

/** Armar una oferta por etapas para mandarla por el chat. El envío es de demostración. */
export default function OfertaPage() {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [dias, setDias] = useState('');
  const [etapas, setEtapas] = useState<EtapaForm[]>([
    { nombre: 'Anticipo', monto: '' },
    { nombre: 'Fabricación', monto: '' },
    { nombre: 'Instalación', monto: '' },
  ]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviada, setEnviada] = useState(false);

  const total = etapas.reduce((s, e) => s + (Number(e.monto) || 0), 0);

  const vista: OfertaPersonalizada = {
    id: 'vista',
    titulo: titulo || 'Título de la oferta',
    descripcion: descripcion || 'Aquí se verá lo que incluye.',
    monto_total: total,
    modalidad: 'por_etapas',
    etapas: etapas.map((e, i) => ({ nombre: e.nombre || `Etapa ${i + 1}`, monto: Number(e.monto) || 0 })),
    dias_entrega: Number(dias) || 0,
    estado: 'enviada',
  };

  const cambiar = (i: number, k: keyof EtapaForm, v: string) =>
    setEtapas((es) => es.map((e, j) => (j === i ? { ...e, [k]: v } : e)));

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!titulo.trim()) e.titulo = 'Ponle un título, por ejemplo “Portón corredizo 3.5 m”.';
    if (descripcion.trim().length < 10) e.descripcion = 'Cuenta qué incluye la oferta.';
    if (!(Number(dias) > 0)) e.dias = 'Pon los días de entrega.';
    etapas.forEach((et, i) => {
      if (!et.nombre.trim()) e[`nombre${i}`] = 'Ponle nombre a la etapa.';
      if (!(Number(et.monto) > 0)) e[`monto${i}`] = 'Pon un monto mayor a cero.';
    });
    setErrores(e);
    if (Object.keys(e).length === 0) setEnviada(true);
  };

  if (enviada) {
    return (
      <div className="min-h-dvh bg-canvas">
        <EspecialistaHeader />
        <main className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
          <Card className="p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto h-10 w-10 text-estado-pagado" strokeWidth={1.75} aria-hidden />
            <h1 className="mt-4 font-display text-headline-lg text-ink">Oferta lista</h1>
            <p className="mx-auto mt-2 max-w-[46ch] text-body-md text-ink-soft">
              “{titulo}” por {mxn(total)} en {etapas.length} etapas. Esta es una versión de demostración: no se mandó por el chat.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button href="/especialista/panel">Volver al panel</Button>
              <Button variante="secundario" onClick={() => setEnviada(false)}>
                Seguir editando
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <EspecialistaHeader />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <Link href="/especialista/panel" className="solo-navegador inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
          ← Panel
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Oferta personalizada</h1>
          <DemoTag />
        </div>
        <p className="mt-2 max-w-[60ch] text-body-lg text-ink-soft">
          Para trabajos a la medida. Divide el precio en etapas: el cliente paga cada una con CoDi cuando aprueba el avance.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={enviar} noValidate className="grid min-w-0 content-start gap-6">
            <TextField etiqueta="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} error={errores.titulo} />
            <TextArea etiqueta="Qué incluye" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} error={errores.descripcion} />
            <TextField
              etiqueta="Días de entrega"
              type="number"
              inputMode="numeric"
              value={dias}
              onChange={(e) => setDias(e.target.value)}
              error={errores.dias}
            />

            <fieldset className="grid gap-4 border-0 p-0">
              <legend className="font-display text-title-lg text-ink">Etapas de pago</legend>
              {etapas.map((et, i) => (
                <div key={i} className="grid grid-cols-[1fr_132px_auto] items-start gap-3">
                  <TextField etiqueta={`Etapa ${i + 1}`} value={et.nombre} onChange={(e) => cambiar(i, 'nombre', e.target.value)} error={errores[`nombre${i}`]} />
                  <TextField
                    etiqueta="Monto"
                    prefijo="$"
                    type="number"
                    inputMode="numeric"
                    value={et.monto}
                    onChange={(e) => cambiar(i, 'monto', e.target.value)}
                    error={errores[`monto${i}`]}
                  />
                  <button
                    type="button"
                    disabled={etapas.length <= 2}
                    onClick={() => setEtapas((es) => es.filter((_, j) => j !== i))}
                    aria-label={`Quitar etapa ${i + 1}`}
                    className="mt-[30px] grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5 disabled:opacity-40"
                  >
                    <Trash2 className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </button>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {etapas.length < 5 ? (
                  <Button variante="secundario" tamano="sm" icono={<Plus className="h-4 w-4" />} onClick={() => setEtapas((es) => [...es, { nombre: '', monto: '' }])}>
                    Agregar etapa
                  </Button>
                ) : (
                  <span />
                )}
                <p className="text-label-lg text-ink">
                  Total: <span className="num">{mxn(total)}</span>
                </p>
              </div>
            </fieldset>

            <div className="flex justify-end">
              <Button type="submit" tamano="lg">
                Enviar oferta
              </Button>
            </div>
          </form>

          <aside className="hidden lg:block" aria-label="Vista previa">
            <div className="sticky top-24">
              <p className="mb-3 text-label-md text-ink-soft">Así la verá el cliente</p>
              <OfferCard oferta={vista} />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
