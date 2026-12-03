/**
 * Acceso de especialista mientras no hay cuentas: DEMO_PIN por encabezado
 * (x-demo-pin) o una cookie firmada que se obtiene con ese PIN.
 * Usa Web Crypto para servir igual en middleware y en las rutas.
 */
import { cuenta, ipDe, olvidar, sumar } from './limite';

export const COOKIE_SESION = 'tramo_demo';
export const DURACION_S = 8 * 60 * 60;
export const MINIMO_PIN = 6;
const VENTANA_FALLOS = 10 * 60_000;
const MAX_FALLOS = 5;

const pin = () => process.env.DEMO_PIN || '';
export const pinConfigurado = () => pin().length >= MINIMO_PIN;

async function firmar(texto: string): Promise<string> {
  const codificar = new TextEncoder();
  const llave = await crypto.subtle.importKey('raw', codificar.encode(pin()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const firma = await crypto.subtle.sign('HMAC', llave, codificar.encode(texto));
  return Array.from(new Uint8Array(firma), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compara sin que el tiempo de respuesta delate cuántos caracteres coinciden. */
const iguales = (a: string, b: string) => {
  let distinto = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) distinto |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length || 0);
  return distinto === 0;
};

export type Acceso = 'ok' | 'falta' | 'incorrecto' | 'bloqueado' | 'sin-configurar';

/** Revisa un PIN escrito, contando los intentos fallidos. */
export async function revisarPin(headers: Headers, recibido: string): Promise<Acceso> {
  if (!pinConfigurado()) return 'sin-configurar';
  const clave = `pin:${ipDe(headers)}`;
  if (cuenta(clave, VENTANA_FALLOS) >= MAX_FALLOS) return 'bloqueado';
  if (!recibido) return 'falta';
  if (iguales(await firmar(`pin:${recibido}`), await firmar(`pin:${pin()}`))) {
    olvidar(clave);
    return 'ok';
  }
  sumar(clave, VENTANA_FALLOS);
  return 'incorrecto';
}

export async function crearSesion(): Promise<string> {
  const vence = Math.floor(Date.now() / 1000) + DURACION_S;
  return `${vence}.${await firmar(`sesion:${vence}`)}`;
}

async function sesionValida(valor: string | undefined): Promise<boolean> {
  if (!valor || !pinConfigurado()) return false;
  const [vence, firma] = valor.split('.');
  if (!firma || !(Number(vence) > Date.now() / 1000)) return false;
  return iguales(firma, await firmar(`sesion:${vence}`));
}

export async function acceso(headers: Headers, cookie: string | undefined): Promise<Acceso> {
  if (await sesionValida(cookie)) return 'ok';
  return revisarPin(headers, headers.get('x-demo-pin') || '');
}

export const MENSAJE_ACCESO: Record<Exclude<Acceso, 'ok'>, string> = {
  falta: 'Esta zona del especialista pide el PIN del demo.',
  incorrecto: 'PIN incorrecto.',
  bloqueado: 'Demasiados intentos. Espera 10 minutos.',
  'sin-configurar': `Falta configurar DEMO_PIN (mínimo ${MINIMO_PIN} caracteres) en el servidor.`,
};
