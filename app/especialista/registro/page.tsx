'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { ArcoMark, Button, Card, SelectField, TextArea, TextField, cn } from '@/components/ui';
import { oficiosDisponibles } from '@/mocks/especialista';

const pasos = ['Tu oficio', 'Tu experiencia', 'Cómo cobras'];

interface Datos {
  nombre_negocio: string;
  oficio: string;
  colonias: string;
  radio_km: string;
  anios: string;
  preparacion: string;
  titular: string;
  clabe: string;
}
type Errores = Partial<Record<keyof Datos, string>>;

function validar(paso: number, d: Datos): Errores {
  const e: Errores = {};
  if (paso === 0) {
    if (!d.nombre_negocio.trim()) e.nombre_negocio = 'Escribe cómo se llama tu taller o negocio.';
    if (!d.oficio) e.oficio = 'Elige tu oficio.';
    if (!d.colonias.trim()) e.colonias = 'Escribe al menos una colonia donde trabajas.';
    const r = Number(d.radio_km);
    if (!r || r < 1 || r > 50) e.radio_km = 'Pon un número de 1 a 50 kilómetros.';
  }
  if (paso === 1) {
    const a = Number(d.anios);
    if (d.anios === '' || a < 0 || a > 60) e.anios = 'Pon los años de oficio, de 0 a 60.';
    if (d.preparacion.trim().length < 10) e.preparacion = 'Cuéntanos en una frase cómo aprendiste el oficio.';
  }
  if (paso === 2) {
    if (!d.titular.trim()) e.titular = 'Escribe el nombre de quien recibe los pagos.';
    if (!/^\d{18}$/.test(d.clabe.replace(/\s/g, ''))) e.clabe = 'La CLABE tiene 18 números.';
  }
  return e;
}

/** Registro del especialista en tres pasos. En esta versión no se guarda nada. */
export default function RegistroEspecialistaPage() {
  const [paso, setPaso] = useState(0);
  const [errores, setErrores] = useState<Errores>({});
  const [listo, setListo] = useState(false);
  const [d, setD] = useState<Datos>({
    nombre_negocio: '',
    oficio: '',
    colonias: '',
    radio_km: '10',
    anios: '',
    preparacion: '',
    titular: '',
    clabe: '',
  });
  const campo = (k: keyof Datos) => ({
    value: d[k],
    error: errores[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setD((x) => ({ ...x, [k]: e.target.value })),
  });

  const siguiente = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validar(paso, d);
    setErrores(err);
    if (Object.keys(err).length) return;
    if (paso < pasos.length - 1) setPaso(paso + 1);
    else setListo(true);
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex h-16 max-w-2xl items-center px-5 sm:px-8">
        <Link href="/" aria-label="Tramo, ir al inicio">
          <ArcoMark className="h-8 w-8" />
        </Link>
      </header>
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-4 sm:px-8">
        {listo ? (
          <Card className="p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto h-10 w-10 text-estado-pagado" strokeWidth={1.75} aria-hidden />
            <h1 className="mt-4 font-display text-headline-lg text-ink">Listo, {d.nombre_negocio}</h1>
            <p className="mx-auto mt-2 max-w-[44ch] text-body-md text-ink-soft">
              Tu perfil quedó armado. Falta publicar tu primer servicio para que te encuentren. Esta es una versión de
              demostración: no se guardó ningún dato.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button href="/especialista/servicios/nuevo">Publicar mi primer servicio</Button>
              <Button href="/especialista/panel" variante="secundario">
                Ir a mi panel
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Crea tu perfil</h1>
            <p className="mt-2 text-body-lg text-ink-soft">Son tres pasos y te toma unos minutos.</p>

            <ol className="mt-6 flex gap-2" aria-label="Pasos">
              {pasos.map((p, i) => (
                <li key={p} className="flex-1" aria-current={i === paso ? 'step' : undefined}>
                  <div className={cn('h-1.5 rounded-full', i <= paso ? 'bg-cobalt' : 'bg-line-strong')} />
                  <p className={cn('mt-2 text-label-md', i === paso ? 'text-ink' : 'text-ink-soft')}>
                    {i + 1}. {p}
                  </p>
                </li>
              ))}
            </ol>

            <form onSubmit={siguiente} noValidate className="mt-8 grid gap-5">
              {paso === 0 && (
                <>
                  <TextField etiqueta="Nombre de tu taller o negocio" placeholder="Herrería Quiroz" {...campo('nombre_negocio')} />
                  <SelectField etiqueta="Oficio" {...campo('oficio')}>
                    <option value="">Elige uno</option>
                    {oficiosDisponibles.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </SelectField>
                  <TextField
                    etiqueta="Colonias donde trabajas"
                    ayuda="Sepáralas con comas."
                    placeholder="Del Valle, Narvarte, Coyoacán"
                    {...campo('colonias')}
                  />
                  <TextField etiqueta="Hasta cuántos kilómetros te mueves" type="number" inputMode="numeric" {...campo('radio_km')} />
                </>
              )}
              {paso === 1 && (
                <>
                  <TextField etiqueta="Años de oficio" type="number" inputMode="numeric" {...campo('anios')} />
                  <TextArea
                    etiqueta="Tu preparación"
                    ayuda="Cursos, talleres donde aprendiste, certificados. Se muestra en tu perfil."
                    rows={4}
                    {...campo('preparacion')}
                  />
                </>
              )}
              {paso === 2 && (
                <>
                  <p className="rounded-xl bg-cobalt-50 p-4 text-body-md text-cobalt-700">
                    Tramo no guarda tu dinero: cada pago con CoDi llega directo a tu cuenta y sin comisión.
                  </p>
                  <TextField etiqueta="Nombre de quien recibe los pagos" {...campo('titular')} />
                  <TextField
                    etiqueta="CLABE de tu cuenta"
                    ayuda="18 números. En esta demostración no se envía ni se guarda."
                    inputMode="numeric"
                    autoComplete="off"
                    {...campo('clabe')}
                  />
                </>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                {paso > 0 ? (
                  <Button variante="fantasma" onClick={() => setPaso(paso - 1)}>
                    Atrás
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" tamano="lg">
                  {paso < pasos.length - 1 ? 'Continuar' : 'Crear mi perfil'}
                </Button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
