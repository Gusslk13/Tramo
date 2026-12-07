import { Webhook } from 'standardwebhooks';
import { ErrorPey, ErrorPeyTiempo } from './erroresPago';

const PEY_API_BASE_URL = process.env.PEY_API_BASE_URL || 'https://api.pey.mx';
const PEY_API_KEY = process.env.PEY_API_KEY || '';
const PEY_WEBHOOK_SECRET = process.env.PEY_WEBHOOK_SECRET || '';

/** Toda llamada a Pey tiene 20 s; si no contesta, es un ErrorPeyTiempo (no un cuelgue). */
async function pedirPey(ruta: string, init: RequestInit) {
  try {
    return await fetch(`${PEY_API_BASE_URL}${ruta}`, { ...init, signal: AbortSignal.timeout(20_000) });
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'TimeoutError' || e.name === 'AbortError')) throw new ErrorPeyTiempo(ruta);
    throw e;
  }
}
// Sin PAGOS_MODO: en local se simula; compilado para producción se exige el cobro real.
export const PAGOS_MODO = (process.env.PAGOS_MODO || (process.env.NODE_ENV === 'production' ? 'pey' : 'simulado')) as 'pey' | 'simulado';

export interface CreatePushNotificationParams {
  amount: number;
  phoneNumber: string; // 10 dígitos
  concept: string; // max 40 chars
  expiration?: number; // min 360s
  numRef?: string; // 1 a 7 dígitos
  metadata?: Record<string, string | number | boolean | null>;
}

export interface CreateQrParams {
  amount: number;
  concept: string; // max 40 chars
  expiration?: number; // 0 o min 360s
  numRef?: string; // 1 a 7 dígitos
  generateImage?: boolean;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface PeyTransactionResponse {
  id: string;
  status: 'PENDING' | 'PAID';
  amount: number;
  paymentMethod: 'CARD' | 'CODI';
  payableType?: string;
  payableId?: string;
  description?: string;
  dateCreated: number;
  datePaid?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Genera una referencia numérica válida para CoDi (1 a 7 dígitos)
 */
export function generarNumRef(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Trunca el concepto al máximo permitido por Banxico / Pey (40 caracteres)
 */
export function formatearConcepto(concepto: string): string {
  return concepto.trim().substring(0, 40);
}

/**
 * 1. Crear cobro por Notificación Push (POST /codi/pn)
 * Respuesta oficial Pey: { transactionId: string, codiId: string }
 */
export async function crearCobroPushNotification(params: CreatePushNotificationParams) {
  if (PAGOS_MODO === 'simulado' || !PEY_API_KEY) {
    const mockTxId = `tx_sim_${Date.now()}`;
    const mockCodiId = `${Date.now()}`.padEnd(20, '0').slice(0, 20);
    return {
      transactionId: mockTxId,
      codiId: mockCodiId,
      amount: params.amount,
      phoneNumber: params.phoneNumber,
      concept: formatearConcepto(params.concept),
      expiration: params.expiration || 360,
      numRef: params.numRef || generarNumRef(),
      status: 'PENDING',
      metadata: params.metadata || {},
      simulado: true,
    };
  }

  const response = await pedirPey(`/codi/pn`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${PEY_API_KEY}`,
    },
    body: JSON.stringify({
      amount: params.amount,
      phoneNumber: params.phoneNumber,
      concept: formatearConcepto(params.concept),
      expiration: params.expiration || 360,
      numRef: params.numRef || generarNumRef(),
      metadata: params.metadata,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ErrorPey(`/codi/pn`, response.status, errorBody);
  }

  return await response.json();
}

/**
 * 2. Crear cobro por Código QR (POST /codi/qr)
 * Respuesta oficial Pey: { id: string, qrString: string, qrImage?: string | null }
 */
export async function crearCobroQr(params: CreateQrParams) {
  if (PAGOS_MODO === 'simulado' || !PEY_API_KEY) {
    const mockId = `QR${Date.now().toString().slice(-8)}`;
    const qrString = `00020101021228400010MX.GOB.BANXICO0112CODI_BANXICO540${params.amount.toFixed(2)}5802MX5918Herreria Hernandez6011Mexico D.F.62170513${formatearConcepto(params.concept)}6304A1B2`;

    return {
      id: mockId,
      amount: params.amount,
      concept: formatearConcepto(params.concept),
      expiration: params.expiration ?? 0,
      numRef: params.numRef || generarNumRef(),
      qrString,
      status: 'PENDING',
      metadata: params.metadata || {},
      simulado: true,
    };
  }

  const response = await pedirPey(`/codi/qr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${PEY_API_KEY}`,
    },
    body: JSON.stringify({
      amount: params.amount,
      concept: formatearConcepto(params.concept),
      expiration: params.expiration ?? 0,
      numRef: params.numRef || generarNumRef(),
      generateImage: params.generateImage ?? false,
      metadata: params.metadata,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ErrorPey(`/codi/qr`, response.status, errorBody);
  }

  return await response.json();
}

/**
 * 3. Consulta de estado de transacción (GET /transaction/{id})
 */
export async function consultarTransaccionPey(transactionId: string): Promise<PeyTransactionResponse> {
  if (PAGOS_MODO === 'simulado' || !PEY_API_KEY) {
    return {
      id: transactionId,
      status: 'PENDING',
      amount: 0.01,
      paymentMethod: 'CODI',
      dateCreated: Math.floor(Date.now() / 1000),
    };
  }

  const response = await pedirPey(`/transaction/${transactionId}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${PEY_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ErrorPey(`/transaction/${transactionId}`, response.status, errorBody);
  }

  return await response.json();
}

/**
 * 3b. Consulta de transacciones de un QR CoDi (GET /transaction/codi/qr/{id})
 */
export async function consultarTransaccionesQrPey(qrId: string): Promise<{ items: PeyTransactionResponse[] }> {
  if (PAGOS_MODO === 'simulado' || !PEY_API_KEY) {
    return { items: [] };
  }

  const response = await pedirPey(`/transaction/codi/qr/${qrId}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${PEY_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ErrorPey(`/transaction/codi/qr/${qrId}`, response.status, errorBody);
  }

  return await response.json();
}

/**
 * 4. Verificación de Webhooks con el estándar Standard Webhooks (header webhook-signature)
 */
export function verificarFirmaWebhook(
  rawPayload: string,
  headers: Record<string, string | string[] | undefined>
): boolean {
  if (PAGOS_MODO === 'simulado') {
    return true;
  }

  if (!PEY_WEBHOOK_SECRET) {
    console.error('PEY_WEBHOOK_SECRET no está configurado en entorno real.');
    return false;
  }

  try {
    const wh = new Webhook(PEY_WEBHOOK_SECRET);
    const normalizedHeaders: Record<string, string> = {};
    for (const [k, v] of Object.entries(headers)) {
      if (typeof v === 'string') {
        normalizedHeaders[k.toLowerCase()] = v;
      } else if (Array.isArray(v) && v.length > 0) {
        normalizedHeaders[k.toLowerCase()] = v[0];
      }
    }

    wh.verify(rawPayload, normalizedHeaders);
    return true;
  } catch (err) {
    console.error('Error al verificar firma de webhook de Pey:', err);
    return false;
  }
}
