/**
 * Digital Asset Links para la app de Android (TWA) en Google Play.
 * La huella SHA-256 se pone en la variable ANDROID_SHA256_FINGERPRINTS (separadas por coma),
 * copiada de Play Console → Integridad de la app → Firma de apps. Mientras no exista,
 * se publica un marcador que no corresponde a ningún certificado.
 */
export const dynamic = 'force-dynamic';

const PAQUETE = 'app.tramo.mx';
const MARCADOR = 'PENDIENTE_HUELLA_SHA256_DE_PLAY_CONSOLE';

export function GET() {
  const huellas = (process.env.ANDROID_SHA256_FINGERPRINTS || '')
    .split(',')
    .map((h) => h.trim().toUpperCase())
    .filter((h) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(h));
  return Response.json(
    [
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: PAQUETE,
          sha256_cert_fingerprints: huellas.length ? huellas : [MARCADOR],
        },
      },
    ],
    { headers: { 'Cache-Control': 'public, max-age=300' } },
  );
}
