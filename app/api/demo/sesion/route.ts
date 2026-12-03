import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_SESION, crearSesion, DURACION_S, revisarPin } from '@/lib/sesionDemo';

/** Cambia el DEMO_PIN por una cookie firmada que el navegador no puede leer ni alterar. */
export async function POST(req: NextRequest) {
  const datos = await req.formData().catch(() => null);
  const pedido = String(datos?.get('destino') || '');
  // Solo rutas propias: nada de redirigir a otro sitio.
  const destino = /^\/(?![/\\])[\w\-./?=&%]*$/.test(pedido) ? pedido : '/especialista/panel';

  const resultado = await revisarPin(req.headers, String(datos?.get('pin') || ''));
  const url = new URL(destino, req.url);
  if (resultado !== 'ok') url.searchParams.set('pin-incorrecto', '1');

  const respuesta = NextResponse.redirect(url, 303);
  if (resultado === 'ok') {
    respuesta.cookies.set(COOKIE_SESION, await crearSesion(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: (req.headers.get('x-forwarded-proto') || req.nextUrl.protocol).startsWith('https'),
      path: '/',
      maxAge: DURACION_S,
    });
  }
  return respuesta;
}
