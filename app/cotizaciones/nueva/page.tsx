'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeaderBarragan } from '@/components/HeaderBarragan';
import { BottomNav } from '@/components/BottomNav';

interface EtapaInput {
  nombre: string;
  monto: string;
  dias_entrega: string;
}

export default function NuevaCotizacionPage() {
  const router = useRouter();
  const [titulo, setTitulo] = useState('');
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [etapas, setEtapas] = useState<EtapaInput[]>([
    { nombre: 'Anticipo y compra de material', monto: '3000', dias_entrega: '3' },
    { nombre: 'Fabricación y ensamble en taller', monto: '5000', dias_entrega: '7' },
    { nombre: 'Instalación y entrega final', monto: '4000', dias_entrega: '2' },
  ]);

  const [loading, setLoading] = useState(false);
  const [linkGenerado, setLinkGenerado] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const totalCalculado = etapas.reduce((sum, e) => sum + (parseFloat(e.monto) || 0), 0);

  const handleEtapaChange = (index: number, field: keyof EtapaInput, value: string) => {
    const updated = [...etapas];
    updated[index][field] = value;
    setEtapas(updated);
  };

  const handleAddEtapa = () => {
    setEtapas([
      ...etapas,
      { nombre: `Etapa ${etapas.length + 1}`, monto: '1000', dias_entrega: '3' },
    ]);
  };

  const handleRemoveEtapa = (index: number) => {
    if (etapas.length <= 1) return;
    setEtapas(etapas.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!titulo.trim() || !clienteNombre.trim() || !clienteTelefono.trim()) {
      setErrorMsg('Por favor completa todos los campos del cliente y título.');
      return;
    }

    if (totalCalculado <= 0) {
      setErrorMsg('El total de la cotización debe ser mayor a $0.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/cotizaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo,
          cliente_nombre: clienteNombre,
          cliente_telefono: clienteTelefono,
          descripcion,
          etapas: etapas.map((e) => ({
            nombre: e.nombre,
            monto: parseFloat(e.monto) || 0,
            dias_entrega: parseInt(e.dias_entrega) || 3,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar');

      setLinkGenerado(data.linkCliente);
    } catch (err: any) {
      setErrorMsg(err.message || 'Ocurrió un error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col relative pb-32">
      <HeaderBarragan
        tag="Paso 1 de 2"
        title="Crear cotización por etapas"
        backHref="/especialista/panel"
        subtitle="Divide el trabajo en partes claras para que tu cliente pague por cada entrega vía CoDi."
      />

      <main className="flex-1 px-page-margin -mt-4 relative z-20 flex flex-col gap-gutter-lg">
        {/* Modal de Link Generado para WhatsApp */}
        {linkGenerado && (
          <div className="bg-surface-container border-2 border-success rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-lg animate-fadeIn">
            <div className="flex items-center gap-gutter-sm text-success">
              <span className="material-symbols-outlined text-[28px]">check_circle</span>
              <h2 className="font-headline text-headline-sm text-success">
                ¡Cotización lista para enviar!
              </h2>
            </div>

            <p className="font-body text-body-md text-on-surface">
              Comparte este enlace con <strong>{clienteNombre}</strong>. No necesita crear cuenta ni instalar nada; abrirá el resumen y podrá pagar el anticipo directo con CoDi.
            </p>

            <div className="p-gutter-sm bg-surface-container-low rounded-md border border-outline-variant font-mono text-mono-md text-secondary break-all">
              {typeof window !== 'undefined' ? `${window.location.origin}${linkGenerado}` : linkGenerado}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <a
                href={`https://wa.me/52${clienteTelefono.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Buenas ${clienteNombre}, le comparto la cotización formal de ${titulo} dividida en etapas de avance. Puede revisarla y pagar el anticipo directo aquí: ${
                    typeof window !== 'undefined' ? window.location.origin : ''
                  }${linkGenerado}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] rounded-full bg-success text-on-success font-label text-label-lg flex items-center justify-center gap-gutter-sm shadow-md transition-transform active:scale-95"
              >
                <span className="material-symbols-outlined">send</span>
                <span>Enviar por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => router.push(linkGenerado)}
                className="w-full min-h-[44px] rounded-full bg-surface-container border border-outline-variant text-secondary font-label text-label-md flex items-center justify-center gap-gutter-xs"
              >
                <span>Ver cotización como cliente</span>
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              </button>
            </div>
          </div>
        )}

        {!linkGenerado && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
            {/* Datos del cliente y chamba */}
            <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
              <h2 className="font-headline text-headline-sm text-secondary">
                Detalles del trabajo
              </h2>

              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-md text-on-surface">
                  ¿Qué vas a hacer? (Título) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Portón corredizo con chapa de seguridad"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline text-body-md text-on-surface focus:outline-primary bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-md text-on-surface">
                    Nombre del cliente *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Laura Méndez"
                    value={clienteNombre}
                    onChange={(e) => setClienteNombre(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline text-body-md text-on-surface focus:outline-primary bg-surface"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-md text-on-surface">
                    Celular WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10 dígitos"
                    maxLength={10}
                    value={clienteTelefono}
                    onChange={(e) => setClienteTelefono(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline text-body-md text-on-surface focus:outline-primary bg-surface"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-md text-on-surface">
                  Descripción o especificaciones
                </label>
                <textarea
                  rows={2}
                  placeholder="Materiales, calibres, medidas, acabados acordados…"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md border border-outline text-body-md text-on-surface focus:outline-primary bg-surface"
                />
              </div>
            </section>

            {/* Etapas de pago */}
            <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-headline-sm text-secondary">
                    Etapas de cobro
                  </h2>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Cada etapa se cobra tras entregar fotos del avance
                  </span>
                </div>
                <span className="font-label text-label-md font-bold text-success tabular-nums">
                  Total: ${totalCalculado.toLocaleString('es-MX')} MXN
                </span>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {etapas.map((etapa, idx) => (
                  <div
                    key={idx}
                    className="p-gutter-sm bg-surface-container-low rounded-lg border border-outline-variant flex flex-col gap-gutter-xs relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md font-bold text-secondary">
                        Etapa {idx + 1} {idx === 0 ? '(Anticipo)' : ''}
                      </span>
                      {etapas.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveEtapa(idx)}
                          className="text-error hover:opacity-80 p-1"
                          title="Eliminar etapa"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Concepto de la etapa"
                      value={etapa.nombre}
                      onChange={(e) => handleEtapaChange(idx, 'nombre', e.target.value)}
                      className="w-full px-gutter-sm py-gutter-xs rounded-md border border-outline bg-surface text-body-md text-on-surface"
                    />

                    <div className="grid grid-cols-2 gap-gutter-sm mt-1">
                      <div>
                        <label className="text-[11px] font-label text-on-surface-variant">Monto (MXN)</label>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold">$</span>
                          <input
                            type="number"
                            required
                            min="1"
                            step="10"
                            value={etapa.monto}
                            onChange={(e) => handleEtapaChange(idx, 'monto', e.target.value)}
                            className="w-full pl-6 pr-2 py-1.5 rounded-md border border-outline bg-surface font-headline text-headline-sm text-secondary"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-label text-on-surface-variant">Días hábiles</label>
                        <input
                          type="number"
                          min="1"
                          value={etapa.dias_entrega}
                          onChange={(e) => handleEtapaChange(idx, 'dias_entrega', e.target.value)}
                          className="w-full px-2 py-1.5 rounded-md border border-outline bg-surface font-body text-body-md text-on-surface"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddEtapa}
                  className="w-full py-gutter-sm border-2 border-dashed border-outline-variant hover:border-primary text-primary font-label text-label-md rounded-lg flex items-center justify-center gap-gutter-xs transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                  <span>Agregar otra etapa</span>
                </button>
              </div>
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
                <span>Creando cotización…</span>
              ) : (
                <>
                  <span className="material-symbols-outlined">send</span>
                  <span>Generar cotización y link</span>
                </>
              )}
            </button>
          </form>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
