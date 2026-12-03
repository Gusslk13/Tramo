-- Tramo · cerrar la escritura con la llave pública.
--
-- Antes: con la llave anon (viaja al navegador) se podía insertar y actualizar etapas,
-- pagos_codi, proyectos y demás, y leer pedidos con nombres, teléfonos y la CLABE.
-- Después:
--   · anon y authenticated solo LEEN el catálogo público (perfiles, portafolio,
--     servicios, paquetes y reseñas). No escriben en ninguna tabla.
--   · Pedidos, etapas, avances, línea de tiempo y pagos solo los toca el servidor con
--     SUPABASE_SERVICE_ROLE_KEY. Las vistas por token se arman en el servidor, porque
--     una política "leer" no puede exigir que quien lee conozca el token.
--
-- Antes de correrlo: la versión de la app que usa la llave de servicio ya debe estar
-- publicada y el hosting debe tener SUPABASE_SERVICE_ROLE_KEY.
-- Cómo correrlo: Supabase > SQL Editor > pega todo el archivo > Run.
-- Borra TODAS las políticas de estas tablas (también las que se hayan creado a mano).
-- Es seguro correrlo dos veces. Va en una transacción: si algo falla, no cambia nada.

begin;

do $$
declare
  t text;
  p record;
  catalogo text[] := array['profesionistas','portafolio','servicios','paquetes','resenas'];
  privadas text[] := array['especialistas','proyectos','etapas','avances','linea_tiempo','pagos_codi',
                           'conversaciones','mensajes','solicitudes','trabajos_por_hora',
                           'registros_horas','materiales'];
begin
  foreach t in array catalogo || privadas loop
    continue when to_regclass('public.' || t) is null;

    execute format('alter table public.%I enable row level security', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;

    -- Segundo candado: sin permiso sobre la tabla, además de sin política.
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
    execute format('grant all on table public.%I to service_role', t);

    if t = any (catalogo) then
      execute format('grant select on table public.%I to anon, authenticated', t);
      execute format('create policy %I on public.%I for select to anon, authenticated using (true)',
                     'lectura_publica_' || t, t);
    end if;
  end loop;
end $$;

commit;

-- Resultado: deben salir solo cinco filas "lectura_publica_…" con cmd = SELECT.
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
