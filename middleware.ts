import { NextRequest, NextResponse } from 'next/server';
import { acceso, COOKIE_SESION, MENSAJE_ACCESO } from '@/lib/sesionDemo';

/** Las pantallas con datos de clientes responden 401 sin PIN o sesión de demo. */
export const config = {
  matcher: ['/especialista/panel/:path*', '/especialista/pedido/:path*', '/cotizaciones/nueva/:path*'],
};

const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function middleware(req: NextRequest) {
  const resultado = await acceso(req.headers, req.cookies.get(COOKIE_SESION)?.value);
  if (resultado === 'ok') return NextResponse.next();

  const destino = new URL(req.nextUrl);
  const fallo = destino.searchParams.has('pin-incorrecto');
  destino.searchParams.delete('pin-incorrecto');
  destino.searchParams.delete('_rsc');

  const aviso = fallo ? MENSAJE_ACCESO.incorrecto : resultado === 'falta' ? '' : MENSAJE_ACCESO[resultado];
  const html = `<!doctype html><html lang="es-MX"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>PIN del especialista · Tramo</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#0B0E1A;font:16px/1.5 system-ui,sans-serif;padding:20px}
form{width:100%;max-width:360px;display:grid;gap:12px}
h1{margin:0;font-size:26px;line-height:1.15}
input,button{min-height:52px;border-radius:12px;font-size:16px;box-sizing:border-box;width:100%}
input{border:1px solid #A9ABB5;padding:0 14px}
button{border:0;background:#1D3BC1;color:#fff;font-weight:700}
a{color:#1D3BC1}
</style></head><body>
<form method="post" action="/api/demo/sesion">
<h1>Zona del especialista</h1>
<p>${MENSAJE_ACCESO.falta}</p>
${aviso ? `<p role="alert"><strong>${escapar(aviso)}</strong></p>` : ''}
<input type="hidden" name="destino" value="${escapar(destino.pathname + destino.search)}">
<label for="pin">PIN del demo</label>
<input id="pin" name="pin" type="password" autocomplete="off" required>
<button type="submit">Entrar</button>
<p><a href="/demo">Ver el demo sin PIN</a></p>
</form></body></html>`;

  return new NextResponse(html, {
    status: 401,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
