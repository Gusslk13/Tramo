'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, Card, PackageSelector, TextArea } from '@/components/ui';
import { mxn } from '@/lib/format';
import type { Servicio } from '@/lib/types';

/** Elige un paquete y manda la solicitud. En esta versión la solicitud es de demostración. */
export function ContratarServicio({
  servicio,
  slug,
  nombreNegocio,
}: {
  servicio: Servicio;
  slug: string;
  nombreNegocio: string;
}) {
  const [paqueteId, setPaqueteId] = useState(servicio.paquetes.find((p) => p.recomendado)?.id ?? servicio.paquetes[0].id);
  const [nota, setNota] = useState('');
  const [enviado, setEnviado] = useState(false);
  const paquete = servicio.paquetes.find((p) => p.id === paqueteId) ?? servicio.paquetes[0];

  if (enviado) {
    return (
      <Card className="mt-8 max-w-xl p-6" role="status">
        <CheckCircle2 className="h-8 w-8 text-estado-pagado" strokeWidth={1.75} aria-hidden />
        <h2 className="mt-3 font-display text-headline-sm text-ink">Solicitud enviada a {nombreNegocio}</h2>
        <p className="mt-2 text-body-md text-ink-soft">
          Pediste el paquete {paquete.nombre} por {mxn(paquete.precio)}. No se cobra nada ahora: primero te confirma por
          el chat y cada etapa se paga hasta que la revises.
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
    <form
      className="mt-8 grid max-w-3xl gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setEnviado(true);
      }}
    >
      <PackageSelector paquetes={servicio.paquetes} valor={paqueteId} onCambio={setPaqueteId} nombre={servicio.id} />
      <TextArea
        etiqueta="Cuéntale lo que necesitas (opcional)"
        ayuda="Medidas, colonia, fotos que vayas a mandar por el chat."
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        rows={3}
      />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5">
        <div>
          <p className="text-body-sm text-ink-soft">Paquete {paquete.nombre}</p>
          <p className="num font-display text-headline-md text-ink">{mxn(paquete.precio)}</p>
        </div>
        <Button type="submit" tamano="lg">
          Solicitar este paquete
        </Button>
      </div>
      <p className="text-body-sm text-ink-soft">
        {paquete.etapas
          ? 'Se paga por etapas con CoDi: cada una hasta que revisas las fotos del avance.'
          : 'Se paga con CoDi, directo a la cuenta del especialista y sin comisión.'}
      </p>
    </form>
  );
}
