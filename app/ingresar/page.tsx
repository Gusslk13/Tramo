'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { ArcoMark, Button, Card, DemoTag, TextField } from '@/components/ui';

type Rol = 'cliente' | 'especialista';

/**
 * Pantalla de ingreso. Todavía no hay cuentas: valida el formulario y manda
 * a la pantalla de ejemplo del rol elegido, sin guardar ni enviar nada.
 */
export default function IngresarPage() {
  const [rol, setRol] = useState<Rol>('cliente');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [errores, setErrores] = useState<{ correo?: string; clave?: string }>({});
  const [listo, setListo] = useState(false);

  const entrar = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errores = {};
    if (!/^\S+@\S+\.\S+$/.test(correo)) err.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    if (clave.length < 8) err.clave = 'La contraseña tiene al menos 8 caracteres.';
    setErrores(err);
    if (Object.keys(err).length === 0) setListo(true);
  };

  const destino = rol === 'cliente' ? '/pedidos' : '/especialista/panel';

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-5 py-10">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="Tramo, ir al inicio" className="mb-6 inline-flex items-center gap-2 font-display text-headline-sm font-extrabold text-cobalt">
          <ArcoMark className="h-8 w-8" />
          Tramo
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-headline-lg text-ink">Ingresar</h1>
            <DemoTag />
          </div>

          {listo ? (
            <div role="status" className="mt-6 grid gap-4">
              <p className="rounded-xl bg-estado-pagado-bg p-4 text-body-md text-estado-pagado">
                Todavía no hay cuentas reales: esta pantalla es de demostración y no guardó tu correo ni tu contraseña.
              </p>
              <Button href={destino} bloque>
                Ver el ejemplo de {rol === 'cliente' ? 'mis pedidos' : 'mi panel'}
              </Button>
              <Button variante="fantasma" bloque onClick={() => setListo(false)}>
                Volver
              </Button>
            </div>
          ) : (
            <form onSubmit={entrar} noValidate className="mt-6 grid gap-5">
              <fieldset className="border-0 p-0">
                <legend className="mb-2 text-label-lg text-ink">Entro como</legend>
                <div className="grid grid-cols-2 gap-2 rounded-full border border-line bg-canvas p-1">
                  {(['cliente', 'especialista'] as const).map((r) => (
                    <label key={r} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="rol"
                        value={r}
                        checked={rol === r}
                        onChange={() => setRol(r)}
                        className="peer sr-only"
                      />
                      <span className="grid min-h-[44px] place-items-center rounded-full text-label-lg text-ink-soft peer-checked:bg-cobalt peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt">
                        {r === 'cliente' ? 'Cliente' : 'Especialista'}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <TextField
                etiqueta="Correo"
                type="email"
                autoComplete="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                error={errores.correo}
              />
              <div className="relative">
                <TextField
                  etiqueta="Contraseña"
                  type={ver ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  error={errores.clave}
                  className="pr-14"
                />
                <button
                  type="button"
                  onClick={() => setVer((v) => !v)}
                  aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={ver}
                  className="absolute right-1 top-[30px] grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5"
                >
                  {ver ? <EyeOff className="h-5 w-5" strokeWidth={1.75} aria-hidden /> : <Eye className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                </button>
              </div>

              <Button type="submit" tamano="lg" bloque>
                Ingresar
              </Button>
            </form>
          )}
        </Card>

        <p className="mt-5 text-center text-body-md text-ink-soft">
          ¿Ofreces un oficio?{' '}
          <Link href="/especialista/registro" className="text-cobalt underline underline-offset-2">
            Crea tu perfil
          </Link>
        </p>
        <p className="mt-3 text-center text-body-sm text-ink-soft">
          Al ingresar aceptas los{' '}
          <Link href="/terminos" className="underline underline-offset-2">
            términos
          </Link>{' '}
          y el{' '}
          <Link href="/privacidad" className="underline underline-offset-2">
            aviso de privacidad
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
