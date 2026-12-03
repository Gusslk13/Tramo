/**
 * Límite de peticiones por dirección IP. Sin dependencias: sirve en rutas y en middleware.
 *
 * La cuenta vive en la memoria de cada instancia del servidor, así que frena ráfagas,
 * no a un atacante repartido entre instancias o direcciones.
 */
const cubos = new Map<string, { n: number; desde: number }>();

export const ipDe = (headers: Headers) => headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';

const vigente = (clave: string, ventanaMs: number) => {
  const c = cubos.get(clave);
  return c && Date.now() - c.desde < ventanaMs ? c : undefined;
};

export const cuenta = (clave: string, ventanaMs: number) => vigente(clave, ventanaMs)?.n ?? 0;

export function sumar(clave: string, ventanaMs: number): number {
  const previo = vigente(clave, ventanaMs);
  if (cubos.size > 5000) cubos.clear();
  const n = (previo?.n ?? 0) + 1;
  cubos.set(clave, { n, desde: previo?.desde ?? Date.now() });
  return n;
}

export const olvidar = (clave: string) => cubos.delete(clave);

/** null si todavía cabe; si no, la respuesta 429. */
export function limitar(req: { headers: Headers }, grupo: string, porMinuto: number): Response | null {
  if (sumar(`${grupo}:${ipDe(req.headers)}`, 60_000) <= porMinuto) return null;
  return Response.json({ error: 'Demasiadas peticiones. Espera un minuto.' }, { status: 429, headers: { 'Retry-After': '60' } });
}
