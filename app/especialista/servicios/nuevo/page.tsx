'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { EspecialistaHeader } from '@/components/especialista/EspecialistaHeader';
import {
  Button,
  Card,
  SelectField,
  ServiceCard,
  TextArea,
  TextField,
  etiquetaModalidad,
} from '@/components/ui';
import type { EtapaPaquete, ModalidadCobro, Paquete, Servicio } from '@/lib/types';
import { oficiosDisponibles } from '@/mocks/especialista';
import { mxn } from '@/lib/format';

interface PaqueteForm {
  nombre: string;
  precio: string;
  incluye: string;
}

const modalidades = Object.keys(etiquetaModalidad) as ModalidadCobro[];
const nombresPaquete = ['Básico', 'Estándar', 'Completo'];

/** Crear un servicio con paquetes y, si se cobra por etapas, el reparto del pago. */
export default function NuevoServicioPage() {
  const [titulo, setTitulo] = useState('');
  const [oficio, setOficio] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [modalidad, setModalidad] = useState<ModalidadCobro>('por_etapas');
  const [paquetes, setPaquetes] = useState<PaqueteForm[]>([{ nombre: 'Básico', precio: '', incluye: '' }]);
  const [etapas, setEtapas] = useState<EtapaPaquete[]>([
    { nombre: 'Anticipo', porcentaje: 40 },
    { nombre: 'Fabricación', porcentaje: 40 },
    { nombre: 'Instalación', porcentaje: 20 },
  ]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [publicado, setPublicado] = useState(false);

  const suma = etapas.reduce((s, e) => s + (Number(e.porcentaje) || 0), 0);
  const porEtapas = modalidad === 'por_etapas';

  const vista: Servicio = useMemo(() => {
    const ps: Paquete[] = paquetes.map((p, i) => ({
      id: `p${i}`,
      nombre: p.nombre || `Paquete ${i + 1}`,
      precio: Number(p.precio) || 0,
      descripcion: '',
      incluye: p.incluye.split('\n').map((t) => t.trim()).filter(Boolean),
      etapas: porEtapas ? etapas : undefined,
    }));
    return {
      id: 'vista',
      profesionista_id: 'yo',
      titulo: titulo || 'Título de tu servicio',
      oficio,
      descripcion: descripcion || 'Aquí se verá la descripción que escribas.',
      modalidad,
      desde: Math.min(...ps.map((p) => p.precio).filter((n) => n > 0), Infinity) || 0,
      paquetes: ps,
    };
  }, [titulo, oficio, descripcion, modalidad, paquetes, etapas, porEtapas]);

  const publicar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!titulo.trim()) e.titulo = 'Ponle un título claro, por ejemplo “Portón corredizo”.';
    if (!oficio) e.oficio = 'Elige el oficio.';
    if (descripcion.trim().length < 15) e.descripcion = 'Describe qué incluye el servicio en una o dos frases.';
    paquetes.forEach((p, i) => {
      if (!(Number(p.precio) > 0)) e[`precio${i}`] = 'Pon un precio mayor a cero.';
      if (!p.incluye.trim()) e[`incluye${i}`] = 'Escribe al menos una cosa que incluye.';
    });
    if (porEtapas && suma !== 100) e.etapas = `Los porcentajes deben sumar 100 y ahorita suman ${suma}.`;
    setErrores(e);
    if (Object.keys(e).length === 0) setPublicado(true);
  };

  const cambiarPaquete = (i: number, k: keyof PaqueteForm, v: string) =>
    setPaquetes((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  if (publicado) {
    return (
      <div className="min-h-screen bg-canvas">
        <EspecialistaHeader actual="/especialista/servicios/nuevo" />
        <main className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
          <Card className="p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto h-10 w-10 text-estado-pagado" strokeWidth={1.75} aria-hidden />
            <h1 className="mt-4 font-display text-headline-lg text-ink">Servicio listo</h1>
            <p className="mx-auto mt-2 max-w-[46ch] text-body-md text-ink-soft">
              “{titulo}” quedó con {paquetes.length === 1 ? '1 paquete' : `${paquetes.length} paquetes`}. Esta es una
              versión de demostración: no se publicó nada todavía.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button href="/especialista/panel">Volver al panel</Button>
              <Button variante="secundario" onClick={() => setPublicado(false)}>
                Seguir editando
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <EspecialistaHeader actual="/especialista/servicios/nuevo" />
      <main className="mx-auto max-w-pagina px-5 pb-16 pt-8 sm:px-8">
        <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Publicar un servicio</h1>
        <p className="mt-2 max-w-[60ch] text-body-lg text-ink-soft">
          Arma paquetes con precio fijo para que el cliente sepa qué recibe. Si cobras por etapas, define cuánto se paga en
          cada una.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={publicar} noValidate className="grid min-w-0 gap-6">
            <TextField etiqueta="Título" placeholder="Portón corredizo" value={titulo} onChange={(e) => setTitulo(e.target.value)} error={errores.titulo} />
            <SelectField etiqueta="Oficio" value={oficio} onChange={(e) => setOficio(e.target.value)} error={errores.oficio}>
              <option value="">Elige uno</option>
              {oficiosDisponibles.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </SelectField>
            <TextArea etiqueta="Descripción" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} error={errores.descripcion} />
            <SelectField etiqueta="Cómo cobras" value={modalidad} onChange={(e) => setModalidad(e.target.value as ModalidadCobro)}>
              {modalidades.map((m) => (
                <option key={m} value={m}>
                  {etiquetaModalidad[m]}
                </option>
              ))}
            </SelectField>

            <fieldset className="grid gap-4 border-0 p-0">
              <legend className="font-display text-title-lg text-ink">Paquetes</legend>
              {paquetes.map((p, i) => (
                <Card key={i} className="grid gap-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-label-lg text-ink">Paquete {i + 1}</p>
                    {paquetes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setPaquetes((ps) => ps.filter((_, j) => j !== i))}
                        aria-label={`Quitar paquete ${i + 1}`}
                        className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5"
                      >
                        <Trash2 className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField etiqueta="Nombre" value={p.nombre} onChange={(e) => cambiarPaquete(i, 'nombre', e.target.value)} />
                    <TextField
                      etiqueta="Precio"
                      prefijo="$"
                      type="number"
                      inputMode="numeric"
                      value={p.precio}
                      onChange={(e) => cambiarPaquete(i, 'precio', e.target.value)}
                      error={errores[`precio${i}`]}
                    />
                  </div>
                  <TextArea
                    etiqueta="Qué incluye"
                    ayuda="Una cosa por renglón."
                    rows={3}
                    value={p.incluye}
                    onChange={(e) => cambiarPaquete(i, 'incluye', e.target.value)}
                    error={errores[`incluye${i}`]}
                  />
                </Card>
              ))}
              {paquetes.length < 3 && (
                <Button
                  variante="secundario"
                  icono={<Plus className="h-4 w-4" />}
                  onClick={() => setPaquetes((ps) => [...ps, { nombre: nombresPaquete[ps.length], precio: '', incluye: '' }])}
                >
                  Agregar otro paquete
                </Button>
              )}
            </fieldset>

            {porEtapas && (
              <fieldset className="grid gap-3 border-0 p-0">
                <legend className="font-display text-title-lg text-ink">Cómo se reparte el pago</legend>
                <p className="text-body-sm text-ink-soft">Cada etapa se cobra con CoDi cuando el cliente aprueba el avance.</p>
                {etapas.map((et, i) => (
                  <div key={i} className="grid grid-cols-[1fr_96px_auto] items-end gap-3">
                    <TextField
                      etiqueta={`Etapa ${i + 1}`}
                      value={et.nombre}
                      onChange={(e) => setEtapas((es) => es.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x)))}
                    />
                    <TextField
                      etiqueta="%"
                      type="number"
                      inputMode="numeric"
                      value={String(et.porcentaje)}
                      onChange={(e) =>
                        setEtapas((es) => es.map((x, j) => (j === i ? { ...x, porcentaje: Number(e.target.value) } : x)))
                      }
                    />
                    <button
                      type="button"
                      disabled={etapas.length <= 2}
                      onClick={() => setEtapas((es) => es.filter((_, j) => j !== i))}
                      aria-label={`Quitar etapa ${i + 1}`}
                      className="mb-0.5 grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5 disabled:opacity-40"
                    >
                      <Trash2 className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                    </button>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {etapas.length < 5 ? (
                    <Button
                      variante="secundario"
                      tamano="sm"
                      icono={<Plus className="h-4 w-4" />}
                      onClick={() => setEtapas((es) => [...es, { nombre: '', porcentaje: 0 }])}
                    >
                      Agregar etapa
                    </Button>
                  ) : (
                    <span />
                  )}
                  <p
                    role={errores.etapas ? 'alert' : undefined}
                    className={suma === 100 ? 'text-label-md text-estado-pagado' : 'text-label-md text-estado-cancelado'}
                  >
                    Suman <span className="num">{suma}</span>%{suma === 100 ? '' : ' · deben sumar 100%'}
                  </p>
                </div>
                {errores.etapas && <p className="text-body-sm text-estado-cancelado">{errores.etapas}</p>}
              </fieldset>
            )}

            <div className="flex justify-end">
              <Button type="submit" tamano="lg">
                Publicar servicio
              </Button>
            </div>
          </form>

          {/* Vista previa */}
          <aside className="hidden lg:block" aria-label="Vista previa">
            <div className="sticky top-24">
              <p className="mb-3 text-label-md text-ink-soft">Así lo verá el cliente</p>
              <ServiceCard servicio={vista} />
              {vista.paquetes[0]?.etapas && vista.paquetes[0].precio > 0 && (
                <ul className="mt-4 grid gap-1 text-body-sm text-ink-soft">
                  {vista.paquetes[0].etapas.map((e) => (
                    <li key={e.nombre} className="flex justify-between">
                      <span>{e.nombre || 'Etapa'}</span>
                      <span className="num">{mxn((vista.paquetes[0].precio * e.porcentaje) / 100)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
