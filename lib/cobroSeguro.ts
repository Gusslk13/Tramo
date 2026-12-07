/**
 * Candado de los cobros reales. Solo servidor.
 *
 * Mientras no haya cuentas de usuario, toda ruta que pueda mandar un cobro real
 * pide el PIN guardado en DEMO_PIN. Sin DEMO_PIN no se manda ningún cobro.
 */
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { infoErrorPago } from './erroresPago';
import { PAGOS_MODO } from '@/lib/pey';

/** Solo con PAGOS_MODO=simulado, o sin definir en local. Cualquier otro valor cuenta como producción. */
export const enSimulacion = () => PAGOS_MODO === 'simulado';
/** Verdadero solo si un cobro llegaría de verdad a Pey. */
export const cobroRealPosible = () => !enSimulacion() && Boolean(process.env.PEY_API_KEY);

const MINIMO_PIN = 6;
const VENTANA_MS = 10 * 60_000;
const MAX_FALLOS = 5;
// En memoria: frena intentos seguidos en una misma instancia del servidor.
const fallos = new Map<string, { n: number; desde: number }>();

const huella = (s: string) => createHash('sha256').update(s).digest();

/** null si el PIN es correcto; si no, la respuesta de rechazo. */
export function rechazarSinPin(req: NextRequest): NextResponse | null {
  const pin = process.env.DEMO_PIN || '';
  if (pin.length < MINIMO_PIN) {
    return NextResponse.json(
      { error: `Falta configurar DEMO_PIN (mínimo ${MINIMO_PIN} caracteres) en el servidor.`, pin: true },
      { status: 503 },
    );
  }

  const quien = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const previo = fallos.get(quien);
  const vigente = previo && Date.now() - previo.desde < VENTANA_MS ? previo : undefined;
  if (vigente && vigente.n >= MAX_FALLOS) {
    return NextResponse.json({ error: 'Demasiados intentos. Espera 10 minutos.', pin: true }, { status: 429 });
  }

  const recibido = req.headers.get('x-demo-pin') || '';
  if (timingSafeEqual(huella(recibido), huella(pin))) {
    fallos.delete(quien);
    return null;
  }
  // Una petición sin PIN no cuenta como intento: es la forma de preguntar si hace falta.
  if (recibido) fallos.set(quien, { n: (vigente?.n ?? 0) + 1, desde: vigente?.desde ?? Date.now() });
  return NextResponse.json({ error: recibido ? 'PIN incorrecto.' : 'Este cobro real necesita PIN.', pin: true }, { status: 401 });
}

/**
 * Para las rutas de cobro: en simulación pasan; en producción piden PIN. Sin llave de
 * Pey se rechaza, porque la librería inventaría un cobro simulado.
 */
export function exigirPinSiEsReal(req: NextRequest) {
  if (enSimulacion()) return null;
  if (!process.env.PEY_API_KEY) {
    console.error('[pagos] Falta PEY_API_KEY con PAGOS_MODO=pey.');
    const info = infoErrorPago('no-disponible');
    return NextResponse.json({ error: info.mensaje, ...info }, { status: 503 });
  }
  return rechazarSinPin(req);
}

/**
 * Sello del servidor sobre un pago confirmado por webhook. La base permite escribir
 * con la llave pública, así que un registro sin sello válido no cuenta como pago.
 */
export const selloWebhook = (id: string) =>
  createHmac('sha256', process.env.PEY_WEBHOOK_SECRET || process.env.DEMO_PIN || '')
    .update(`demo:${id}`)
    .digest('hex');

export const ORIGEN_DEMO = 'tramo-demo';
export const MONTO_PRUEBA = 1;
