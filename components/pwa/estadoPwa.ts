'use client';

import { useSyncExternalStore } from 'react';

/** Evento que Chrome/Edge disparan cuando la app se puede instalar. */
export interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CLAVE_RECHAZO = 'tramo-instalar-rechazado';
const DIAS_SIN_MOLESTAR = 7;

let aviso: EventoInstalar | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

if (typeof window !== 'undefined') {
  // Se escucha desde que carga el módulo: el evento puede llegar antes que el botón.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    aviso = e as EventoInstalar;
    avisar();
  });
  window.addEventListener('appinstalled', () => {
    aviso = null;
    avisar();
  });
}

export function estaInstalada() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** iPhone o iPad con Safari: ahí no existe beforeinstallprompt. */
export function esIosSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

export function rechazadoHacePoco() {
  try {
    const t = Number(localStorage.getItem(CLAVE_RECHAZO) || 0);
    return Date.now() - t < DIAS_SIN_MOLESTAR * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export function recordarRechazo() {
  try {
    localStorage.setItem(CLAVE_RECHAZO, String(Date.now()));
  } catch {}
  avisar();
}

/** Abre la ventana nativa de instalación. true si la aceptaron. */
export async function instalar() {
  if (!aviso) return false;
  const e = aviso;
  aviso = null;
  await e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'dismissed') recordarRechazo();
  avisar();
  return outcome === 'accepted';
}

type Estado = 'nada' | 'nativo' | 'ios';
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
const leer = (): Estado => {
  if (estaInstalada() || rechazadoHacePoco()) return 'nada';
  if (aviso) return 'nativo';
  return esIosSafari() ? 'ios' : 'nada';
};

/** Qué ofrecer: el aviso nativo, los pasos de iPhone o nada. */
export const useInstalacion = () => useSyncExternalStore(suscribir, leer, () => 'nada' as Estado);
