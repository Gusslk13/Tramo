'use client';

import { useCallback, useEffect, useState } from 'react';
import { servicios } from '@/mocks/profesionistas';
import { reciboEjemplo, solicitudEjemplo } from '@/mocks/pedido';
import type { MetodoCodi } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { PackageSelector } from '@/components/ui/PackageSelector';
import { PaySheet, type FasePago } from '@/components/ui/PaySheet';
import { Receipt } from '@/components/ui/Receipt';
import { TextArea, TextField, SelectField } from '@/components/ui/Field';

export function PackageDemo() {
  const [valor, setValor] = useState('estandar');
  return <PackageSelector paquetes={servicios[0].paquetes} valor={valor} onCambio={setValor} />;
}

/** Simula el ciclo del cobro: elegir, esperar, pagado. El backend real manda `fase`. */
export function PayDemo() {
  const [abierta, setAbierta] = useState(false);
  const [fase, setFase] = useState<FasePago>('elegir');
  const [metodo, setMetodo] = useState<MetodoCodi>('push');
  const [recibo, setRecibo] = useState(false);

  useEffect(() => {
    if (fase !== 'esperando') return;
    const t = setTimeout(() => setFase('pagado'), 3500);
    return () => clearTimeout(t);
  }, [fase]);

  const cerrar = useCallback(() => {
    setAbierta(false);
    setFase('elegir');
  }, []);

  return (
    <div className="flex flex-wrap items-start gap-4">
      <Button onClick={() => setAbierta(true)}>Abrir hoja de pago</Button>
      <Button variante="secundario" onClick={() => setRecibo((r) => !r)}>
        {recibo ? 'Ocultar recibo' : 'Ver recibo'}
      </Button>
      <p className="basis-full text-body-sm text-ink-soft">
        La demostración confirma el pago a los 3.5 segundos. En la app real lo confirma el webhook de Pey.
      </p>
      {recibo && <Receipt recibo={reciboEjemplo} />}
      {abierta && (
        <PaySheet
          solicitud={{ ...solicitudEjemplo, metodo }}
          fase={fase}
          onMetodo={setMetodo}
          onGenerar={() => setFase('esperando')}
          onCerrar={cerrar}
          onVerRecibo={() => {
            cerrar();
            setRecibo(true);
          }}
        />
      )}
    </div>
  );
}

export function FieldsDemo() {
  const [monto, setMonto] = useState('');
  const error = monto !== '' && Number(monto) <= 0 ? 'Escribe un monto mayor a cero.' : undefined;
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField etiqueta="Nombre del negocio" placeholder="Herrería Quiroz" autoComplete="organization" ayuda="Así te ven tus clientes." />
      <TextField
        etiqueta="Monto de la etapa"
        prefijo="$"
        inputMode="numeric"
        placeholder="4,000"
        value={monto}
        onChange={(e) => setMonto(e.target.value.replace(/[^\d.-]/g, ''))}
        error={error}
      />
      <SelectField etiqueta="Oficio" defaultValue="">
        <option value="" disabled>
          Elige tu oficio
        </option>
        <option>Herrero</option>
        <option>Carpintero</option>
        <option>Electricista</option>
        <option>Plomero</option>
      </SelectField>
      <TextField etiqueta="CLABE" disabled value="0123 4567 8901 2345 67" readOnly ayuda="Aquí te llegan los pagos." />
      <div className="sm:col-span-2">
        <TextArea etiqueta="Qué incluye el servicio" placeholder="Describe el trabajo, los materiales y lo que no cubre…" />
      </div>
    </div>
  );
}
