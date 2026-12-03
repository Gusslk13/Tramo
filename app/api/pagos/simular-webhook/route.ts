import { NextRequest, NextResponse } from 'next/server';
import { enSimulacion } from '@/lib/cobroSeguro';

export async function POST(req: NextRequest) {
  // En producción la simulación no existe.
  if (!enSimulacion()) return new NextResponse(null, { status: 404 });

  try {
    const { etapaId, proyectoId, tipo = 'PN', amount = 100 } = await req.json();

    if (!etapaId || !proyectoId) {
      return NextResponse.json({ error: 'etapaId y proyectoId son requeridos' }, { status: 400 });
    }

    // Fabricar evento oficial con el formato exacto de Pey
    const eventType = tipo === 'QR' ? 'codi.qr.payment_received' : 'codi.pn.payment_received';
    const fakePeyWebhook = {
      type: eventType,
      id: `evt_sim_${Date.now()}`,
      created: Math.floor(Date.now() / 1000),
      data: {
        id: `tx_sim_${Date.now()}`,
        status: 'PAID',
        amount: Number(amount),
        currency: 'MXN',
        paymentMethod: 'CODI',
        payableType: tipo === 'QR' ? 'API_CODI_QR' : 'API_CODI_PN',
        description: `Pago CoDi simulado Etapa ${etapaId}`,
        dateCreated: Math.floor(Date.now() / 1000) - 30,
        datePaid: Math.floor(Date.now() / 1000),
        metadata: {
          projectId: proyectoId,
          stageId: etapaId,
        },
      },
    };

    // Llamar internamente al webhook endpoint para garantizar la misma lógica
    const url = new URL('/api/pagos/webhook', req.url);
    const webhookRes = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'webhook-id': `msg_sim_${Date.now()}`,
        'webhook-timestamp': Math.floor(Date.now() / 1000).toString(),
        'webhook-signature': 'v1,simulated_signature_tramo_demo',
      },
      body: JSON.stringify(fakePeyWebhook),
    });

    const result = await webhookRes.json();
    return NextResponse.json({ success: true, webhookResult: result });
  } catch (error: any) {
    console.error('Error en /api/pagos/simular-webhook:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
