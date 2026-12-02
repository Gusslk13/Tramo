'use client';

import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { Button, Card, SelectField, TextArea, TextField } from '@/components/ui';
import { mxn } from '@/lib/format';
import { supabase } from '@/lib/supabase';

const esUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

const horarios = ['9:00 a 11:00', '11:00 a 13:00', '13:00 a 15:00', '16:00 a 18:00'];

export function FormularioVisita({ pro, proId, slug, precio }: { pro: string; proId: string; slug: string; precio: number }) {
  const [fecha, setFecha] = useState('');
  const [horario, setHorario] = useState(horarios[0]);
  const [colonia, setColonia] = useState('');
  const [detalle, setDetalle] = useState('');
  const [errores, setErrores] = useState<{ fecha?: string; colonia?: string }>({});
  const [enviado, setEnviado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [falla, setFalla] = useState('');

  const hoy = new Date().toISOString().slice(0, 10);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevos: typeof errores = {};
    if (!fecha) nuevos.fecha = 'Elige el día de la visita.';
    else if (fecha < hoy) nuevos.fecha = 'Elige un día de hoy en adelante.';
    if (!colonia.trim()) nuevos.colonia = 'Escribe tu colonia para confirmar que llega a tu zona.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;
    setFalla('');
    // Perfiles de ejemplo (sin base de datos) solo simulan el envío.
    if (esUuid(proId)) {
      setGuardando(true);
      const { error } = await supabase.from('solicitudes').insert({
        profesionista_id: proId,
        tipo: 'visita',
        colonia: colonia.trim(),
        resumen: `Visita el ${fecha}, de ${horario}, en ${colonia.trim()}`,
        detalle: { fecha, horario, detalle: detalle.trim() },
      });
      setGuardando(false);
      if (error) {
        setFalla('No pudimos enviar tu solicitud. Intenta de nuevo en un momento.');
        return;
      }
    }
    setEnviado(true);
  };

  if (enviado) {
    return (
      <Card className="mt-8 p-6" role="status">
        <CalendarCheck className="h-8 w-8 text-estado-pagado" strokeWidth={1.75} aria-hidden />
        <h2 className="mt-3 font-display text-headline-sm text-ink">Visita solicitada</h2>
        <p className="mt-2 text-body-md text-ink-soft">
          {pro} recibió tu solicitud para el {fecha}, de {horario}, en {colonia}. Te confirma por el chat; la visita de{' '}
          {mxn(precio)} se paga con CoDi hasta que la confirme.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button href={`/profesionistas/${slug}`} variante="secundario">
            Volver al perfil
          </Button>
          <Button href="/explorar" variante="fantasma">
            Seguir explorando
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="mt-8 grid gap-5">
      <TextField
        etiqueta="Día de la visita"
        type="date"
        min={hoy}
        value={fecha}
        onChange={(e) => setFecha(e.target.value)}
        error={errores.fecha}
      />
      <SelectField etiqueta="Horario" value={horario} onChange={(e) => setHorario(e.target.value)}>
        {horarios.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </SelectField>
      <TextField
        etiqueta="Colonia"
        placeholder="Del Valle, Narvarte…"
        value={colonia}
        onChange={(e) => setColonia(e.target.value)}
        error={errores.colonia}
      />
      <TextArea
        etiqueta="¿Qué hay que revisar? (opcional)"
        value={detalle}
        onChange={(e) => setDetalle(e.target.value)}
        rows={3}
      />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5">
        <div>
          <p className="text-body-sm text-ink-soft">Visita de diagnóstico</p>
          <p className="num font-display text-headline-md text-ink">{mxn(precio)}</p>
        </div>
        {falla && (
          <p role="alert" className="text-body-md text-estado-revision">
            {falla}
          </p>
        )}
        <Button type="submit" tamano="lg" disabled={guardando}>
          {guardando ? 'Enviando…' : 'Solicitar visita'}
        </Button>
      </div>
    </form>
  );
}
