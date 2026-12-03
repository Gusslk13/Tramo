import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import {
  PAGOS_MODO,
  crearCobroPushNotification,
  crearCobroQr,
  generarNumRef,
  formatearConcepto,
} from '@/lib/pey';
import { exigirPinSiEsReal } from '@/lib/cobroSeguro';
import { limitar } from '@/lib/limite';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    pagosModo: PAGOS_MODO,
    hasPeyApiKey: Boolean(process.env.PEY_API_KEY),
    hasPeyWebhookSecret: Boolean(process.env.PEY_WEBHOOK_SECRET),
    peyBaseUrl: process.env.PEY_API_BASE_URL || 'https://api.pey.mx',
  });
}

export async function POST(req: NextRequest) {
  const rechazo = limitar(req, 'cobro', 5) ?? exigirPinSiEsReal(req);
  if (rechazo) return rechazo;
  try {
    const body = await req.json();
    const { tipo, phoneNumber, amount = 0.01, concept = 'Prueba Tramo $0.01' } = body;

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: 'Monto inválido' }, { status: 400 });
    }

    const numRef = generarNumRef();
    const cleanConcept = formatearConcepto(concept);

    if (tipo === 'PN') {
      const cleanPhone = String(phoneNumber || '').replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        return NextResponse.json(
          { error: 'Ingresa un número celular de 10 dígitos' },
          { status: 400 }
        );
      }

      const peyRes = await crearCobroPushNotification({
        amount: numericAmount,
        phoneNumber: cleanPhone,
        concept: cleanConcept,
        expiration: 360,
        numRef,
        metadata: {
          devTest: true,
          source: 'tramo-dev-pagos',
        },
      });

      return NextResponse.json({
        success: true,
        tipo: 'PN',
        pagosModo: PAGOS_MODO,
        data: peyRes,
      });
    }

    if (tipo === 'QR') {
      const peyRes = await crearCobroQr({
        amount: numericAmount,
        concept: cleanConcept,
        expiration: 600,
        numRef,
        generateImage: false,
        metadata: {
          devTest: true,
          source: 'tramo-dev-pagos',
        },
      });

      let qrImage = '';
      if (peyRes.qrString) {
        qrImage = await QRCode.toDataURL(peyRes.qrString, {
          margin: 1,
          width: 300,
          color: { dark: '#14213D', light: '#FFFFFF' },
        });
      }

      return NextResponse.json({
        success: true,
        tipo: 'QR',
        pagosModo: PAGOS_MODO,
        data: {
          ...peyRes,
          qrImage,
        },
      });
    }

    return NextResponse.json({ error: 'tipo debe ser PN o QR' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error en prueba de pago';
    console.error('Error en /api/dev/pagos:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
