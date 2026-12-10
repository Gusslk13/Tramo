'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';

/** Vive mientras la app esté abierta (se borra al recargar). Solo lo escribe el navegador. */
const memoria = new Map<string, unknown>();

/** Como useState, pero lo pagado o escrito no se pierde al cambiar de pantalla. */
export function useEstadoSesion<T>(clave: string, inicial: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [valor, setValor] = useState<T>(() => (memoria.has(clave) ? (memoria.get(clave) as T) : inicial()));
  const cambiar: Dispatch<SetStateAction<T>> = (v) =>
    setValor((actual) => {
      const nuevo = typeof v === 'function' ? (v as (a: T) => T)(actual) : v;
      memoria.set(clave, nuevo);
      return nuevo;
    });
  return [valor, cambiar];
}
