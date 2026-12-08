'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import { BottomNav } from '@/components/BottomNav';

function SubirAvanceContent({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const router = useRouter();
  const searchParams = useSearchParams();
  const etapaId = searchParams.get('etapaId');

  const [proyecto, setProyecto] = useState<any>(null);
  const [etapa, setEtapa] = useState<any>(null);
  const [notas, setNotas] = useState('');
  const [fotos, setFotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  ]);
  const [nuevaFotoUrl, setNuevaFotoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch(`/api/cotizaciones`)
      .then((res) => res.json())
      .then((data) => {
        const p = data.proyectos?.find((x: any) => x.id === id);
        if (p) {
          setProyecto(p);
          const e = p.etapas?.find((x: any) => x.id === etapaId) || p.etapas?.find((x: any) => x.estado !== 'pagada');
          setEtapa(e);
        }
      });
  }, [id, etapaId]);

  const handleAddFoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (nuevaFotoUrl.trim()) {
      setFotos([...fotos, nuevaFotoUrl.trim()]);
      setNuevaFotoUrl('');
    }
  };

  const handleRemoveFoto = (index: number) => {
    setFotos(fotos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notas.trim()) {
      setErrorMsg('Por favor describe el avance realizado.');
      return;
    }

    // Las etapas se entregan en orden: solo la primera sin pagar, y no si ya está en revisión.
    const actual = proyecto?.etapas
      ?.slice()
      .sort((a: any, b: any) => a.numero - b.numero)
      .find((x: any) => x.estado !== 'pagada');
    if (!actual || actual.id !== etapa?.id) {
      setErrorMsg(`Primero debe pagarse la Etapa ${actual?.numero ?? ''}.`.replace(' .', '.'));
      return;
    }
    if (actual.estado === 'en_revision') {
      setErrorMsg(`Esperando que el cliente revise la Etapa ${actual.numero}.`);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/avances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          etapaId: etapa.id,
          token: proyecto.token_publico,
          notas,
          fotos,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al enviar avance');

      // Regresar al pedido
      router.push(`/especialista/pedido/${id}`);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col relative pb-32">
      <HeaderBarragan
        tag="Entrega de avance"
        title="Subir fotos del trabajo"
        backHref={`/especialista/pedido/${id}`}
        subtitle={`Para: ${proyecto?.titulo || 'Chamba activa'} · ${etapa ? `Etapa ${etapa.numero}: ${etapa.nombre}` : ''}`}
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
          {/* Tarjeta de la etapa */}
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between shadow-sm">
            <div>
              <span className="font-label text-label-xs text-primary font-bold uppercase">
                Etapa {etapa?.numero} a entregar
              </span>
              <h2 className="font-title text-title-md text-on-surface">
                {etapa?.nombre || 'Fabricación en taller'}
              </h2>
            </div>
            <div className="text-right">
              <span className="font-headline text-headline-sm text-secondary tabular-nums">
                ${Number(etapa?.monto || 0).toLocaleString('es-MX')}
              </span>
              <span className="text-[11px] text-on-surface-variant block">Por cobrar</span>
            </div>
          </section>

          {/* Galería de fotos */}
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
            <div>
              <h3 className="font-headline text-headline-sm text-secondary">
                Fotos de evidencia ({fotos.length})
              </h3>
              <p className="text-body-md text-on-surface-variant text-xs mt-0.5">
                Tu cliente verá estas fotos para confirmar que se entregó lo acordado antes de pagar.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              {fotos.map((url, idx) => (
                <div key={idx} className="relative rounded-lg overflow-hidden border border-outline-variant group aspect-video bg-black/5">
                  <img
                    src={url}
                    alt={`Evidencia ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveFoto(idx)}
                    className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-error text-white rounded-full transition-colors"
                    title="Eliminar foto"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Agregar foto por URL o predefinida */}
            <div className="flex gap-gutter-xs pt-1">
              <input
                type="url"
                placeholder="Pegar URL de foto o tomar del carrete…"
                value={nuevaFotoUrl}
                onChange={(e) => setNuevaFotoUrl(e.target.value)}
                className="flex-1 px-gutter-sm py-1.5 rounded-md border border-outline text-body-md text-on-surface text-xs bg-surface"
              />
              <button
                type="button"
                onClick={handleAddFoto}
                className="px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-xs font-bold"
              >
                + Agregar
              </button>
            </div>
          </section>

          {/* Notas de entrega */}
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs shadow-sm">
            <label className="font-headline text-headline-sm text-secondary">
              Notas y detalles de la entrega *
            </label>
            <p className="text-[12px] text-on-surface-variant">
              Explica qué materiales utilizaste o qué avances se completaron.
            </p>
            <textarea
              rows={3}
              required
              placeholder="Ej. Terminamos el armado del marco principal, colocación de bisagras de uso rudo y soldadura con microalambre. Listo para revisión antes de pintura."
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline text-body-md text-on-surface focus:outline-primary bg-surface mt-1"
            />
          </section>

          {errorMsg && (
            <div className="p-gutter-sm bg-error-container text-on-error-container rounded-md font-label text-label-sm">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[52px] rounded-full bg-primary text-on-primary font-label text-label-lg shadow-md hover:opacity-95 active:scale-98 transition flex items-center justify-center gap-gutter-sm"
          >
            {loading ? (
              <span>Enviando avance al cliente…</span>
            ) : (
              <>
                <span className="material-symbols-outlined">send</span>
                <span>Enviar avance para aprobación del cliente</span>
              </>
            )}
          </button>
        </form>
      </main>

      <BottomNav />
    </div>
  );
}

export default function SubirAvancePage() {
  const { id } = useParams<{ id: string }>();
  const props = { params: { id } };
  return (
    <Suspense fallback={<div className="p-8 text-center font-label text-on-surface-variant">Cargando subida de avance…</div>}>
      <SubirAvanceContent {...props} />
    </Suspense>
  );
}
