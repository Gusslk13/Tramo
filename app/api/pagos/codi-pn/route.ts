import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { crearCobroPushNotification, generarNumRef, formatearConcepto } from '@/lib/pey';
import { exigirPinSiEsReal } from '@/lib/cobroSeguro';
import { limitar } from '@/lib/limite';

export async function POST(req: NextRequest) {
  const rechazo = limitar(req, 'cobro', 5) ?? exigirPinSiEsReal(req);
  if (rechazo) return rechazo;
  try {
    const supabase = getServiceSupabase();
    const body = await req.json();
    const { etapaId, proyectoId, phoneNumber } = body;

    if (!etapaId || !proyectoId || !phoneNumber) {
      return NextResponse.json({ error: 'Faltan parámetros requeridos' }, { status: 400 });
    }

    // 1. Validar formato de teléfono a 10 dígitos
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: 'El número de teléfono debe ser de 10 dígitos' }, { status: 400 });
    }

    // 2. Consultar etapa y proyecto
    const { data: etapa, error: etapaErr } = await supabase
      .from('etapas')
      .select('*, proyecto:proyectos(*)')
      .eq('id', etapaId)
      .single();

    if (etapaErr || !etapa || etapa.proyecto_id !== proyectoId) {
      return NextResponse.json({ error: 'Etapa no encontrada' }, { status: 404 });
    }

    // Regla de cobro: evitar cobros duplicados si la etapa ya está pagada
    if (etapa.estado === 'pagada') {
      return NextResponse.json({ error: 'Esta etapa ya ha sido pagada previamente' }, { status: 400 });
    }

    const numRef = generarNumRef();
    const concepto = formatearConcepto(`Etapa ${etapa.numero}: ${etapa.nombre}`);

    // 3. Llamar a Pey API
    const peyResponse = await crearCobroPushNotification({
      amount: Number(etapa.monto),
      phoneNumber: cleanPhone,
      concept: concepto,
      expiration: 360, // 6 minutos mínimo
      numRef,
      metadata: {
        projectId: proyectoId,
        stageId: etapaId,
        tipo: 'etapa',
      },
    });

    // 4. Registrar en base de datos
    await supabase.from('pagos_codi').insert({
      etapa_id: etapaId,
      proyecto_id: proyectoId,
      tipo: 'PN',
      pey_transaction_id: peyResponse.transactionId || peyResponse.id,
      pey_resource_id: peyResponse.codiId ?? peyResponse.id ?? null,
      num_ref: numRef,
      monto: Number(etapa.monto),
      concepto,
      estado: 'PENDING',
      expiracion_segundos: 360,
      raw_data: peyResponse,
    });

    return NextResponse.json({
      success: true,
      data: peyResponse,
      mensaje: `Notificación CoDi enviada a tu celular ${cleanPhone}. Abre tu app bancaria para autorizar.`,
    });
  } catch (error: any) {
    console.error('Error en /api/pagos/codi-pn:', error);
    return NextResponse.json({ error: error.message || 'Error al generar cobro CoDi Push' }, { status: 500 });
  }
}
