/** Lee las variables como las ve Next en desarrollo: .env.development.local pisa a .env.local. */
import { existsSync, readFileSync } from 'node:fs';

export function leerEnv() {
  const env = {};
  for (const nombre of ['.env.local', '.env.development.local']) {
    const ruta = new URL(`../${nombre}`, import.meta.url);
    if (!existsSync(ruta)) continue;
    for (const l of readFileSync(ruta, 'utf8').split(/\r?\n/)) {
      if (!/^[A-Z_]+=/.test(l)) continue;
      env[l.slice(0, l.indexOf('='))] = l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
  return { ...env, ...process.env };
}
