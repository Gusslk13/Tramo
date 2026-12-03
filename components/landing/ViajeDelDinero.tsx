import { Bell, Landmark, Smartphone } from 'lucide-react';

const paradas = [
  { Icono: Smartphone, titulo: 'El cliente paga', texto: 'Escanea un código o acepta el cobro en la app de su banco.' },
  { Icono: Landmark, titulo: 'El banco mueve el dinero', texto: 'Va de la cuenta del cliente a la del especialista con CoDi, del Banco de México.' },
  { Icono: Bell, titulo: 'Pey avisa a Tramo', texto: 'El pago se marca como hecho solo cuando el banco lo confirma.' },
];

/** El camino del dinero, con un punto que viaja entre las tres paradas. */
export function ViajeDelDinero() {
  return (
    <ol className="relative grid gap-5 md:grid-cols-3">
      <span aria-hidden className="absolute left-[16%] right-[16%] top-12 hidden h-1 rounded-full bg-white/20 md:block">
        <span className="viaje-punto absolute -top-1.5 h-4 w-4 rounded-full bg-acento-300" />
      </span>
      {paradas.map(({ Icono, titulo, texto }) => (
        <li key={titulo} className="relative text-center">
          <span className="relative mx-auto grid h-24 w-24 place-items-center rounded-3xl bg-white text-cobalt">
            <Icono className="h-11 w-11" strokeWidth={1.5} aria-hidden />
          </span>
          <h3 className="mt-5 font-display text-[22px] font-bold text-white">{titulo}</h3>
          <p className="mx-auto mt-2 max-w-[30ch] text-body-lg text-white/80">{texto}</p>
        </li>
      ))}
    </ol>
  );
}
