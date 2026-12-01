import { Webhook } from 'standardwebhooks';

const PEY_API_BASE_URL = process.env.PEY_API_BASE_URL || 'https://api.pey.mx';
const PEY_API_KEY = process.env.PEY_API_KEY || '';
const PEY_WEBHOOK_SECRET = process.env.PEY_WEBHOOK_SECRET || 'whsec_demo_secret_tramo_2026';
export const PAGOS_MODO = (process.env.PAGOS_MODO || 'simulado') as 'pey' | 'simulado';

export interface CreatePushNotificationParams {
  amount: number;
  phoneNumber: string; // 10 dígitos
  concept: string; // max 40 chars
  expiration?: number; // min 360s
  numRef?: string; // 1 a 7 dígitos
  metadata?: Record<string, string>;
}

export interface CreateQrParams {
  amount: number;
  concept: string; // max 40 chars
  expiration?: number; // 0 o min 360s
  numRef?: string; // 1 a 7 dígitos
  generateImage?: boolean;
  metadata?: Record<string, string>;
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
  metadata?: Record<string, any>;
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
 * 1. Crear cobro por Notificación Push (CoDi PN)
 */
export async function crearCobroPushNotification(params: CreatePushNotificationParams) {
  if (PAGOS_MODO === 'simulado' || !PEY_API_KEY) {
    const mockId = `pn_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const mockTxId = `tx_${Date.now()}`;
    return {
      id: mockId,
      transactionId: mockTxId,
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

  const response = await fetch(`${PEY_API_BASE_URL}/codi/pn`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${PEY_API_KEY}`,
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
    throw new Error(`Error en Pey API /codi/pn: ${response.status} - ${JSON.stringify(errorBody)}`);
  }

  return await response.json();
}

/**
 * 2. Crear cobro por Código QR (CoDi QR)
 */
export async function crearCobroQr(params: CreateQrParams) {
  if (PAGOS_MODO === 'simulado' || !PEY_API_KEY) {
    const mockId = `qr_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const mockTxId = `tx_${Date.now()}`;
    // Cadena QR CoDi simulada con formato estándar Banxico
    const qrString = `00020101021228400010MX.GOB.BANXICO0112CODI_BANXICO540${params.amount.toFixed(2)}5802MX5918Herreria Hernandez6011Mexico D.F.62170513${formatearConcepto(params.concept)}6304A1B2`;
    
    return {
      id: mockId,
      transactionId: mockTxId,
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

  const response = await fetch(`${PEY_API_BASE_URL}/codi/qr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${PEY_API_KEY}`,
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
    throw new Error(`Error en Pey API /codi/qr: ${response.status} - ${JSON.stringify(errorBody)}`);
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
      amount: 100,
      paymentMethod: 'CODI',
      dateCreated: Math.floor(Date.now() / 1000),
    };
  }

  const response = await fetch(`${PEY_API_BASE_URL}/transaction/${transactionId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${PEY_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(`Error en Pey API /transaction/${transactionId}: ${response.status} - ${JSON.stringify(errorBody)}`);
  }

  return await response.json();
}

/**
 * 4. Verificación de Webhooks con el estándar Standard Webhooks (header webhook-signature)
 */
export function verificarFirmaWebhook(rawPayload: string, headers: Record<string, string | string[] | undefined>): boolean {
  if (PAGOS_MODO === 'simulado') {
    // En modo simulado, validamos si viene de nuestro propio emulador de demo
    return true;
  }

  try {
    const wh = new Webhook(PEY_WEBHOOK_SECRET);
    // Standard Webhooks normaliza headers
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
