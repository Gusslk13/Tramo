-- Tramo · esquema BASE (solo si creas tu propio proyecto de Supabase).
-- Reconstruido a partir de cómo el código usa las tablas; no es el archivo original de la otra persona.
-- Corre este archivo PRIMERO y después 20261202_marketplace.sql.
-- Si usas el proyecto compartido, NO lo corras: esas tablas ya existen.
-- Es seguro correrlo dos veces.

create extension if not exists pgcrypto;

create table if not exists especialistas (
  id uuid primary key default gen_random_uuid(),
  nombre_negocio text not null,
  nombre_titular text not null,
  telefono text,
  oficio text,
  clabe text,
  created_at timestamptz not null default now()
);

create table if not exists proyectos (
  id uuid primary key default gen_random_uuid(),
  token_publico text not null unique,
  especialista_id uuid references especialistas(id) on delete set null,
  titulo text not null,
  descripcion text,
  cliente_nombre text,
  cliente_telefono text,
  monto_total numeric(10,2) not null default 0,
  estado text not null default 'enviada',
  fecha_aceptacion timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists etapas (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references proyectos(id) on delete cascade,
  numero integer not null,
  nombre text not null,
  monto numeric(10,2) not null,
  dias_entrega integer,
  estado text not null default 'pendiente',
  fecha_pago timestamptz,
  created_at timestamptz not null default now(),
  unique (proyecto_id, numero)
);

create table if not exists avances (
  id uuid primary key default gen_random_uuid(),
  etapa_id uuid not null references etapas(id) on delete cascade,
  proyecto_id uuid not null references proyectos(id) on delete cascade,
  notas text,
  fotos text[] not null default '{}',
  estado text not null default 'pendiente',
  motivo_cambios text,
  fecha_aprobacion timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists linea_tiempo (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references proyectos(id) on delete cascade,
  etapa_id uuid references etapas(id) on delete set null,
  tipo_evento text not null,
  titulo text not null,
  descripcion text,
  autor text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists pagos_codi (
  id uuid primary key default gen_random_uuid(),
  etapa_id uuid references etapas(id) on delete set null,
  proyecto_id uuid references proyectos(id) on delete set null,
  tipo text not null,                 -- 'QR' | 'PN'
  pey_transaction_id text,
  pey_resource_id text,
  num_ref text,
  monto numeric(10,2) not null,
  concepto text,
  qr_string text,
  qr_image text,
  estado text not null default 'PENDING',   -- PENDING | PAID
  expiracion_segundos integer,
  fecha_pago timestamptz,
  raw_data jsonb,
  created_at timestamptz not null default now()
);
create index if not exists pagos_codi_etapa_idx on pagos_codi (etapa_id, estado);

-- Permisos: sin cuentas todavía. El servidor usa la llave service_role en los pagos.
-- Con la llave anon (la que usa el navegador) dejamos lectura y alta; revisar al agregar inicio de sesión.
alter table especialistas enable row level security;
alter table proyectos enable row level security;
alter table etapas enable row level security;
alter table avances enable row level security;
alter table linea_tiempo enable row level security;
alter table pagos_codi enable row level security;

do $$
declare t text;
begin
  foreach t in array array['especialistas','proyectos','etapas','avances','linea_tiempo','pagos_codi']
  loop
    execute format('drop policy if exists "base_select_%1$s" on %1$s', t);
    execute format('create policy "base_select_%1$s" on %1$s for select using (true)', t);
    execute format('drop policy if exists "base_insert_%1$s" on %1$s', t);
    execute format('create policy "base_insert_%1$s" on %1$s for insert with check (true)', t);
    execute format('drop policy if exists "base_update_%1$s" on %1$s', t);
    execute format('create policy "base_update_%1$s" on %1$s for update using (true)', t);
  end loop;
end $$;

-- Datos de ejemplo (los mismos ids que usa el marketplace)
insert into especialistas (id, nombre_negocio, nombre_titular, telefono, oficio)
values ('00000000-0000-0000-0000-000000000001','Herrería Hernández','Juan Hernández','5500000000','Herrero')
on conflict (id) do nothing;

insert into proyectos (id, token_publico, especialista_id, titulo, descripcion, cliente_nombre, monto_total, estado)
values ('11111111-1111-1111-1111-111111111111','porton-mendez','00000000-0000-0000-0000-000000000001',
  'Portón de herrería','Portón corredizo con riel, instalado.','Familia Méndez',9940,'aceptada')
on conflict (id) do nothing;

insert into etapas (proyecto_id, numero, nombre, monto, dias_entrega, estado)
select '11111111-1111-1111-1111-111111111111', v.n, v.nombre, v.monto, v.dias, v.estado
from (values
  (1,'Anticipo y compra de material',4000,3,'pagada'),
  (2,'Fabricación',3940,7,'en_chamba'),
  (3,'Instalación',2000,2,'pendiente')
) as v(n,nombre,monto,dias,estado)
on conflict (proyecto_id, numero) do nothing;
