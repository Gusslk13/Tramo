import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { crearCobroQr, generarNumRef, formatearConcepto } from '@/lib/pey';
import { exigirPinSiEsReal } from '@/lib/cobroSeguro';
import { limitar } from '@/lib/limite';
import QRCode from 'qrcode';

export async function POST(req: NextRequest) {
  const rechazo = limitar(req, 'cobro', 5) ?? exigirPinSiEsReal(req);
  if (rechazo) return rechazo;
  try {
    const supabase = getServiceSupabase();
    const body = await req.json();
    const { etapaId, proyectoId } = body;

    if (!etapaId || !proyectoId) {
      return NextResponse.json({ error: 'Faltan parámetros requeridos' }, { status: 400 });
    }

    // 1. Consultar etapa
    const { data: etapa, error: etapaErr } = await supabase
      .from('etapas')
      .select('*, proyecto:proyectos(*)')
      .eq('id', etapaId)
      .single();

    if (etapaErr || !etapa || etapa.proyecto_id !== proyectoId) {
      return NextResponse.json({ error: 'Etapa no encontrada' }, { status: 404 });
    }

    if (etapa.estado === 'pagada') {
      return NextResponse.json({ error: 'Esta etapa ya ha sido pagada previamente' }, { status: 400 });
    }

    const numRef = generarNumRef();
    const concepto = formatearConcepto(`Etapa ${etapa.numero}: ${etapa.nombre}`);

    // 2. Crear QR en Pey API
    const peyResponse = await crearCobroQr({
      amount: Number(etapa.monto),
      concept: concepto,
      expiration: 600, // 10 minutos
      numRef,
      generateImage: false, // Como recomienda Pey docs: generar client-side o con qrcode para mayor velocidad
      metadata: {
        projectId: proyectoId,
        stageId: etapaId,
      },
    });

    // 3. Generar imagen DataURL del QR a partir del qrString devuelto por Banxico / Pey
    let qrImageDataUrl = '';
    if (peyResponse.qrString) {
      qrImageDataUrl = await QRCode.toDataURL(peyResponse.qrString, {
        margin: 1,
        width: 320,
        color: {
          dark: '#14213D',
          light: '#FFFFFF',
        },
      });
    }

    // 4. Guardar en base de datos
    await supabase.from('pagos_codi').insert({
      etapa_id: etapaId,
      proyecto_id: proyectoId,
      tipo: 'QR',
      // Un QR aún no tiene transacción; el webhook y la consulta la llenan al pagarse.
      pey_transaction_id: null,
      pey_resource_id: peyResponse.id,
      num_ref: numRef,
      monto: Number(etapa.monto),
      concepto,
      qr_string: peyResponse.qrString,
      qr_image: qrImageDataUrl,
      estado: 'PENDING',
      expiracion_segundos: 600,
      raw_data: peyResponse,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...peyResponse,
        qrImage: qrImageDataUrl,
      },
    });
  } catch (error: any) {
    console.error('Error en /api/pagos/codi-qr:', error);
    return NextResponse.json({ error: error.message || 'Error al generar código QR CoDi' }, { status: 500 });
  }
}
