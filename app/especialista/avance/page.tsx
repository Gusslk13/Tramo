'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Camera, CheckCircle2, X } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import { Button, Card, DemoTag, TextArea, TextField } from '@/components/ui';
import { mxn } from '@/lib/format';

const MAX_FOTOS = 6;
const MAX_MB = 10;

/** La siguiente etapa por entregar. Solo se puede subir avance de la que sigue, nunca de una posterior. */
const etapa = { numero: 3, nombre: 'Colocación', trabajo: 'Barandal de escalera', monto: 2500 };

interface Foto {
  id: number;
  url: string;
  nombre: string;
}

/**
 * Subir el avance de una etapa: fotos (se previsualizan en tu dispositivo),
 * notas y, si compraste material, el ticket. El envío es de demostración.
 */
export default function AvancePage() {
  const entrada = useRef<HTMLInputElement>(null);
  const siguienteId = useRef(1);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [notas, setNotas] = useState('');
  const [concepto, setConcepto] = useState('');
  const [monto, setMonto] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviado, setEnviado] = useState(false);

  // Libera las vistas previas solo al salir de la pantalla (no en cada cambio de la lista).
  const fotosRef = useRef<Foto[]>([]);
  fotosRef.current = fotos;
  useEffect(() => () => fotosRef.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  const elegir = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = '';
    const validos = archivos.filter((a) => a.type.startsWith('image/') && a.size <= MAX_MB * 1024 * 1024);
    const descartadas = archivos.length - validos.length;
    const cupo = MAX_FOTOS - fotos.length;
    setFotos((fs) => [
      ...fs,
      ...validos.slice(0, cupo).map((a) => ({ id: siguienteId.current++, url: URL.createObjectURL(a), nombre: a.name })),
    ]);
    setErrores((er) => ({
      ...er,
      fotos:
        descartadas > 0
          ? `Solo se aceptan imágenes de hasta ${MAX_MB} MB. Se omitieron ${descartadas}.`
          : validos.length > cupo
            ? `Máximo ${MAX_FOTOS} fotos.`
            : '',
    }));
  };

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (fotos.length === 0) e.fotos = 'Agrega al menos una foto del avance.';
    if (notas.trim().length < 10) e.notas = 'Cuéntale al cliente qué hiciste en esta etapa.';
    if (monto && !concepto.trim()) e.concepto = 'Escribe qué material compraste.';
    if (concepto.trim() && !(Number(monto) > 0)) e.monto = 'Pon el monto del ticket.';
    setErrores(e);
    if (Object.keys(e).length === 0) setEnviado(true);
  };

  if (enviado) {
    return (
      <div className="min-h-dvh bg-canvas">
        <EspecialistaHeader />
        <main className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
          <Card className="p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto h-10 w-10 text-estado-pagado" strokeWidth={1.75} aria-hidden />
            <h1 className="mt-4 font-display text-headline-lg text-ink">Avance listo para enviar</h1>
            <p className="mx-auto mt-2 max-w-[46ch] text-body-md text-ink-soft">
              {fotos.length === 1 ? '1 foto' : `${fotos.length} fotos`} de la Etapa {etapa.numero}. Cuando el cliente la apruebe,
              recibes {mxn(etapa.monto)} con CoDi. Esta es una versión de demostración: no se subió nada.
            </p>
            <div className="mt-6">
              <Button href="/especialista/panel">Volver al panel</Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <EspecialistaHeader />
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-8 sm:px-8">
        <Link href="/especialista/panel" className="solo-navegador inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
          ← Panel
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Subir avance</h1>
          <DemoTag />
        </div>
        <p className="mt-2 text-body-lg text-ink-soft">
          Etapa {etapa.numero}: {etapa.nombre} · {etapa.trabajo} · <span className="num">{mxn(etapa.monto)}</span>
        </p>

        <form onSubmit={enviar} noValidate className="mt-8 grid gap-6">
          <fieldset className="border-0 p-0">
            <legend className="text-label-lg text-ink">Fotos del avance</legend>
            <p className="mt-1 text-body-sm text-ink-soft">
              Hasta {MAX_FOTOS} fotos. Se ven en tu teléfono antes de enviarlas.
            </p>
            <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {fotos.map((f) => (
                <li key={f.id} className="relative aspect-square overflow-hidden rounded-xl border border-line bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.url} alt={`Foto del avance: ${f.nombre}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(f.url);
                      setFotos((fs) => fs.filter((x) => x.id !== f.id));
                    }}
                    aria-label={`Quitar ${f.nombre}`}
                    className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-full bg-ink/70 text-white hover:bg-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden />
                  </button>
                </li>
              ))}
              {fotos.length < MAX_FOTOS && (
                <li>
                  <button
                    type="button"
                    onClick={() => entrada.current?.click()}
                    className="grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed border-line-strong bg-paper text-ink-soft hover:border-cobalt hover:text-cobalt"
                  >
                    <span className="grid place-items-center gap-1 text-label-md">
                      <Camera className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                      Agregar
                    </span>
                  </button>
                </li>
              )}
            </ul>
            <input
              ref={entrada}
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              onChange={elegir}
              className="sr-only"
              tabIndex={-1}
              aria-label="Elegir fotos del avance"
            />
            {errores.fotos && (
              <p role="alert" className="mt-2 text-body-sm text-estado-cancelado">
                {errores.fotos}
              </p>
            )}
          </fieldset>

          <TextArea
            etiqueta="Qué hiciste en esta etapa"
            rows={4}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            error={errores.notas}
          />

          <fieldset className="grid gap-4 border-0 p-0">
            <legend className="text-label-lg text-ink">Ticket de material (opcional)</legend>
            <p className="text-body-sm text-ink-soft">Si compraste material para esta etapa, anótalo para que el cliente lo vea.</p>
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <TextField etiqueta="Qué compraste" value={concepto} onChange={(e) => setConcepto(e.target.value)} error={errores.concepto} />
              <TextField etiqueta="Monto" prefijo="$" type="number" inputMode="numeric" value={monto} onChange={(e) => setMonto(e.target.value)} error={errores.monto} />
            </div>
          </fieldset>

          <div className="flex justify-end">
            <Button type="submit" tamano="lg">
              Enviar al cliente
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
