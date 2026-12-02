'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock3 } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import { Button, Card, DemoTag, SelectField, TextArea, TextField } from '@/components/ui';
import { trabajosPorHora } from '@/mocks/especialista';
import { mxn, plural } from '@/lib/format';

interface Registro {
  id: number;
  trabajoId: string;
  fecha: string;
  horas: number;
  nota: string;
}

/** Registro de horas para trabajos que se cobran por hora. El total lo aprueba el cliente antes de pagar. */
export default function HorasPage() {
  const hoy = new Date().toISOString().slice(0, 10);
  const [trabajoId, setTrabajoId] = useState(trabajosPorHora[0].id);
  const [fecha, setFecha] = useState(hoy);
  const [horas, setHoras] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<{ fecha?: string; horas?: string; nota?: string }>({});
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [enviado, setEnviado] = useState(false);

  const trabajo = trabajosPorHora.find((t) => t.id === trabajoId)!;
  const delTrabajo = registros.filter((r) => r.trabajoId === trabajoId);
  const totalHoras = delTrabajo.reduce((s, r) => s + r.horas, 0);

  const agregar = (e: React.FormEvent) => {
    e.preventDefault();
    const h = Number(horas);
    const err: typeof errores = {};
    if (!fecha || fecha > hoy) err.fecha = 'Elige un día de hoy o anterior.';
    if (!h || h <= 0 || h > 16) err.horas = 'Pon las horas trabajadas, entre 0.5 y 16.';
    if (nota.trim().length < 5) err.nota = 'Anota qué hiciste en esas horas.';
    setErrores(err);
    if (Object.keys(err).length) return;
    setRegistros((rs) => [...rs, { id: rs.length + 1, trabajoId, fecha, horas: h, nota: nota.trim() }]);
    setHoras('');
    setNota('');
    setEnviado(false);
  };

  return (
    <div className="min-h-screen bg-canvas">
      <EspecialistaHeader />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <Link href="/especialista/panel" className="inline-flex min-h-[44px] items-center text-label-md text-ink-soft hover:text-cobalt">
          ← Panel
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Registrar horas</h1>
          <DemoTag />
        </div>
        <p className="mt-2 max-w-[60ch] text-body-lg text-ink-soft">
          Anota las horas de cada visita. El cliente ve el detalle y aprueba el total antes de pagar con CoDi.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <form onSubmit={agregar} noValidate className="grid content-start gap-5">
            <SelectField etiqueta="Trabajo" value={trabajoId} onChange={(e) => setTrabajoId(e.target.value)}>
              {trabajosPorHora.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.titulo}
                </option>
              ))}
            </SelectField>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField etiqueta="Día" type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} error={errores.fecha} />
              <TextField
                etiqueta="Horas trabajadas"
                type="number"
                inputMode="decimal"
                step="0.5"
                value={horas}
                onChange={(e) => setHoras(e.target.value)}
                error={errores.horas}
              />
            </div>
            <TextArea etiqueta="Qué hiciste" rows={3} value={nota} onChange={(e) => setNota(e.target.value)} error={errores.nota} />
            <div>
              <Button type="submit" icono={<Clock3 className="h-4 w-4" />}>
                Agregar al registro
              </Button>
            </div>
          </form>

          <Card className="h-fit p-6" aria-labelledby="resumen-horas">
            <h2 id="resumen-horas" className="font-display text-title-lg text-ink">
              {trabajo.titulo}
            </h2>
            <p className="text-body-sm text-ink-soft">
              Tarifa: <span className="num">{mxn(trabajo.tarifa)}</span> por hora
            </p>

            {delTrabajo.length === 0 ? (
              <p className="mt-4 text-body-md text-ink-soft">Todavía no registras horas en este trabajo.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {delTrabajo.map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="num text-label-md text-ink">
                        {new Date(`${r.fecha}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                      </p>
                      <p className="text-body-sm text-ink-soft">{r.nota}</p>
                    </div>
                    <span className="num flex-none font-semibold text-ink">{plural(r.horas, 'hora', 'horas')}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex items-end justify-between">
              <span className="text-body-md text-ink-soft">
                Total · <span className="num">{plural(totalHoras, 'hora', 'horas')}</span>
              </span>
              <span className="num font-display text-headline-md text-ink">{mxn(totalHoras * trabajo.tarifa)}</span>
            </div>

            {enviado ? (
              <p role="status" className="mt-4 rounded-xl bg-estado-pagado-bg p-4 text-body-md text-estado-pagado">
                Enviado al cliente para que lo apruebe. Demostración: no se mandó nada.
              </p>
            ) : (
              <Button className="mt-4" bloque disabled={delTrabajo.length === 0} onClick={() => setEnviado(true)}>
                Enviar al cliente para aprobar
              </Button>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
