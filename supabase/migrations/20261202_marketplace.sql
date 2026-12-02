-- Tramo · marketplace: perfiles públicos, servicios, reseñas, chat, solicitudes,
-- horas y materiales. Solo AGREGA tablas: no modifica proyectos, etapas, avances,
-- linea_tiempo, pagos_codi ni especialistas (salvo corregir un texto de ejemplo al final).
--
-- Cómo correrlo: Supabase > SQL Editor > pega todo este archivo > Run.
-- Es seguro correrlo dos veces (usa IF NOT EXISTS y ON CONFLICT).
--
-- Seguridad: la app todavía no tiene inicio de sesión, así que las políticas
-- dejan LEER lo público y ESCRIBIR solo solicitudes, mensajes, horas y materiales.
-- Cuando haya cuentas, estas políticas deben cambiar a "solo el dueño".

create extension if not exists pgcrypto;

-- ───────────────────────── Perfiles públicos ─────────────────────────
create table if not exists profesionistas (
  id uuid primary key default gen_random_uuid(),
  especialista_id uuid references especialistas(id) on delete set null,
  slug text not null unique,
  nombre_negocio text not null,
  titular text not null,
  oficio text not null,
  especialidad text not null,
  descripcion text not null,
  zona text[] not null default '{}',
  radio_km integer not null default 10,
  distancia_km numeric(4,1),
  disponible_ahora boolean not null default false,
  responde_en_min integer not null default 60,
  trabajos_pagados_codi integer not null default 0,
  anios_oficio integer not null default 0,
  garantia_meses integer,
  garantia_cubre text,
  preparacion text[] not null default '{}',
  precio_desde numeric(10,2) not null default 0,
  es_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists portafolio (
  id uuid primary key default gen_random_uuid(),
  profesionista_id uuid not null references profesionistas(id) on delete cascade,
  titulo text not null,
  tono text check (tono in ('cobalto','acento','cantera','claro')),
  foto_url text,
  orden integer not null default 0
);

create table if not exists servicios (
  id uuid primary key default gen_random_uuid(),
  profesionista_id uuid not null references profesionistas(id) on delete cascade,
  titulo text not null,
  oficio text not null,
  descripcion text not null,
  modalidad text not null check (modalidad in ('visita','hora','dia','precio_fijo','por_etapas')),
  desde numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists paquetes (
  id uuid primary key default gen_random_uuid(),
  servicio_id uuid not null references servicios(id) on delete cascade,
  nombre text not null,
  precio numeric(10,2) not null check (precio > 0),
  descripcion text not null default '',
  incluye text[] not null default '{}',
  -- [{"nombre":"Anticipo","porcentaje":40}, ...]; debe sumar 100 cuando existe
  etapas jsonb,
  recomendado boolean not null default false,
  orden integer not null default 0
);

-- Reseñas: una real solo existe si viene de un proyecto (pagado con CoDi).
create table if not exists resenas (
  id uuid primary key default gen_random_uuid(),
  profesionista_id uuid not null references profesionistas(id) on delete cascade,
  proyecto_id uuid references proyectos(id) on delete set null,
  autor text not null,
  colonia text not null,
  calificacion integer not null check (calificacion between 1 and 5),
  texto text not null,
  pagado_con_codi boolean not null default false,
  es_demo boolean not null default false,
  created_at timestamptz not null default now(),
  constraint resena_real_con_proyecto check (es_demo or proyecto_id is not null)
);

-- ───────────────────────── Chat y solicitudes ─────────────────────────
create table if not exists conversaciones (
  id uuid primary key default gen_random_uuid(),
  token_publico text not null unique,
  profesionista_id uuid not null references profesionistas(id) on delete cascade,
  cliente_nombre text,
  created_at timestamptz not null default now()
);

create table if not exists mensajes (
  id uuid primary key default gen_random_uuid(),
  conversacion_id uuid not null references conversaciones(id) on delete cascade,
  autor text not null check (autor in ('cliente','especialista','sistema')),
  texto text,
  -- oferta personalizada: {titulo, descripcion, monto_total, etapas:[{nombre,monto}], dias_entrega, estado}
  oferta jsonb,
  created_at timestamptz not null default now(),
  constraint mensaje_con_contenido check (texto is not null or oferta is not null)
);
create index if not exists mensajes_conv_idx on mensajes (conversacion_id, created_at);

create table if not exists solicitudes (
  id uuid primary key default gen_random_uuid(),
  profesionista_id uuid not null references profesionistas(id) on delete cascade,
  tipo text not null check (tipo in ('visita','paquete')),
  cliente_nombre text,
  colonia text,
  resumen text not null,
  detalle jsonb not null default '{}',
  estado text not null default 'nueva' check (estado in ('nueva','atendida')),
  created_at timestamptz not null default now()
);

-- ───────────────────────── Horas y materiales ─────────────────────────
create table if not exists trabajos_por_hora (
  id uuid primary key default gen_random_uuid(),
  especialista_id uuid not null references especialistas(id) on delete cascade,
  titulo text not null,
  tarifa numeric(10,2) not null check (tarifa > 0)
);

create table if not exists registros_horas (
  id uuid primary key default gen_random_uuid(),
  trabajo_id uuid not null references trabajos_por_hora(id) on delete cascade,
  fecha date not null,
  horas numeric(4,1) not null check (horas > 0 and horas <= 16),
  nota text not null,
  created_at timestamptz not null default now()
);

create table if not exists materiales (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references proyectos(id) on delete cascade,
  etapa_id uuid references etapas(id) on delete set null,
  concepto text not null,
  monto numeric(10,2) not null check (monto > 0),
  fecha_ticket date not null default current_date,
  foto_url text,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Permisos (sin cuentas aún) ─────────────────────────
alter table profesionistas enable row level security;
alter table portafolio enable row level security;
alter table servicios enable row level security;
alter table paquetes enable row level security;
alter table resenas enable row level security;
alter table conversaciones enable row level security;
alter table mensajes enable row level security;
alter table solicitudes enable row level security;
alter table trabajos_por_hora enable row level security;
alter table registros_horas enable row level security;
alter table materiales enable row level security;

do $$
declare t text;
begin
  foreach t in array array['profesionistas','portafolio','servicios','paquetes','resenas',
                           'conversaciones','mensajes','solicitudes','trabajos_por_hora',
                           'registros_horas','materiales']
  loop
    execute format('drop policy if exists "lectura_%1$s" on %1$s', t);
    execute format('create policy "lectura_%1$s" on %1$s for select using (true)', t);
  end loop;
  foreach t in array array['conversaciones','mensajes','solicitudes','registros_horas','materiales',
                           'servicios','paquetes']
  loop
    execute format('drop policy if exists "alta_%1$s" on %1$s', t);
    execute format('create policy "alta_%1$s" on %1$s for insert with check (true)', t);
  end loop;
end $$;

-- ───────────────────────── Datos de ejemplo (es_demo = true) ─────────────────────────
insert into profesionistas (id, slug, nombre_negocio, titular, oficio, especialidad, descripcion, zona, radio_km, distancia_km,
  disponible_ahora, responde_en_min, trabajos_pagados_codi, anios_oficio, garantia_meses, garantia_cubre, preparacion, precio_desde, es_demo)
values
 ('a0000000-0000-0000-0000-000000000001','herreria-quiroz','Herrería Quiroz','Ramiro Quiroz','Herrero','Portones, rejas y estructuras',
  'Fabrica en su taller de Coyoacán e instala en tu casa, con fotos de cada avance y el ticket del material.',
  '{Coyoacán,"Del Valle",Narvarte,Portales}',12,2.4,true,20,38,14,6,'soldadura y chapa',
  '{"Soldadura MIG y electrodo, 14 años de taller","Curso de seguridad en trabajo en alturas","Taller propio con herramienta de corte y plegado"}',350,true),
 ('a0000000-0000-0000-0000-000000000002','electricidad-ramos','Electricidad Ramos','Lucía Ramos','Electricista','Instalaciones y fallas en casa',
  'Revisa tu instalación, cambia centros de carga y deja un plano del cableado.',
  '{Narvarte,"Roma Sur",Doctores}',8,4.1,true,10,52,9,3,'mano de obra',
  '{"Técnica en electricidad residencial","Curso de normas de instalación"}',300,true),
 ('a0000000-0000-0000-0000-000000000003','plomeria-del-valle','Plomería Del Valle','Héctor Salinas','Plomero','Fugas, calentadores y tinacos',
  'Atiende urgencias el mismo día y explica la falla antes de cobrar.',
  '{"Del Valle",Nápoles,Narvarte}',10,5.8,false,35,17,6,null,null,
  '{"Plomería residencial, 6 años de oficio"}',280,true),
 ('a0000000-0000-0000-0000-000000000004','carpinteria-nava','Carpintería Nava','Isaac Nava','Carpintero','Cocinas integrales y closets',
  'Diseña contigo, fabrica por etapas y te enseña cada avance antes de barnizar.',
  '{Coyoacán,"Santa Úrsula",Pedregal}',15,7.3,false,60,24,18,12,'ensambles y herrajes',
  '{"Ebanistería, 18 años de taller"}',450,true),
 ('a0000000-0000-0000-0000-000000000005','herreria-mendoza','Herrería Mendoza','Hugo Mendoza','Herrero','Portones y puertas metálicas',
  'Taller pequeño en Taxqueña. Precios bajos y entregas más lentas.',
  '{Taxqueña,Coyoacán,Churubusco}',9,3.6,false,45,12,7,null,null,
  '{"Soldadura, 7 años de taller"}',300,true),
 ('a0000000-0000-0000-0000-000000000006','forja-aguilar','Forja Aguilar','Marisol Aguilar','Herrero','Portones con motor y herrería decorativa',
  'Entrega rápido y deja garantía por escrito en estructura y motor.',
  '{"Del Valle",Narvarte,Xoco}',12,6.2,true,15,29,11,12,'estructura y motor',
  '{"Herrería artística, 11 años de oficio","Instalación de motores certificada"}',400,true)
on conflict (slug) do nothing;

insert into portafolio (profesionista_id, titulo, tono, orden)
select p.id, v.titulo, v.tono, v.orden from profesionistas p
join (values
 ('herreria-quiroz','Portón corredizo','cobalto',1),('herreria-quiroz','Reja de ventana','cantera',2),
 ('herreria-quiroz','Barandal de escalera','acento',3),('herreria-quiroz','Pérgola','claro',4),
 ('electricidad-ramos','Centro de carga','claro',1),('electricidad-ramos','Iluminación','cantera',2),('electricidad-ramos','Tablero','cobalto',3),
 ('plomeria-del-valle','Calentador','acento',1),('plomeria-del-valle','Tinaco','claro',2),('plomeria-del-valle','Baño','cantera',3),
 ('carpinteria-nava','Cocina','cantera',1),('carpinteria-nava','Closet','cobalto',2),('carpinteria-nava','Escritorio','acento',3),
 ('herreria-mendoza','Portón abatible','claro',1),('herreria-mendoza','Puerta metálica','cantera',2),('herreria-mendoza','Cancel','cobalto',3),
 ('forja-aguilar','Portón con motor','acento',1),('forja-aguilar','Barandal forjado','cantera',2),('forja-aguilar','Reja decorativa','cobalto',3)
) as v(slug,titulo,tono,orden) on v.slug = p.slug
where not exists (select 1 from portafolio x where x.profesionista_id = p.id);

insert into servicios (id, profesionista_id, titulo, oficio, descripcion, modalidad, desde) values
 ('b0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000001','Portón corredizo','Herrero','Fabricación e instalación a la medida, con rieles y herrajes.','por_etapas',8500),
 ('b0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000001','Visita de diagnóstico','Herrero','Va a tu casa, mide y te manda la cotización por el chat.','visita',350),
 ('b0000000-0000-0000-0000-000000000003','a0000000-0000-0000-0000-000000000001','Reja de ventana','Herrero','Rejas de seguridad con diseño liso o decorativo.','precio_fijo',1800)
on conflict (id) do nothing;

insert into paquetes (servicio_id, nombre, precio, descripcion, incluye, etapas, recomendado, orden)
select v.servicio_id, v.nombre, v.precio, v.descripcion, v.incluye, v.etapas, v.recomendado, v.orden
from (values
 ('b0000000-0000-0000-0000-000000000001'::uuid,'Básico',8500,'Portón liso hasta 3 m, rieles y una mano de primario.',
  '{"Portón liso corredizo hasta 3 m","Rieles y herrajes","Una mano de primario anticorrosivo","Instalación en tu domicilio"}'::text[],
  '[{"nombre":"Anticipo","porcentaje":40},{"nombre":"Fabricación","porcentaje":40},{"nombre":"Instalación","porcentaje":20}]'::jsonb,false,1),
 ('b0000000-0000-0000-0000-000000000001'::uuid,'Estándar',11900,'Portón con motor y control, instalado en tu casa.',
  '{"Todo lo del paquete básico","Motor y control remoto","Alineación y prueba de apertura","Retiro de escombro"}'::text[],
  '[{"nombre":"Anticipo","porcentaje":40},{"nombre":"Fabricación","porcentaje":40},{"nombre":"Instalación","porcentaje":20}]'::jsonb,true,2),
 ('b0000000-0000-0000-0000-000000000001'::uuid,'Completo',15400,'Todo lo del estándar, acabado en esmalte y seguimiento.',
  '{"Todo lo del paquete estándar","Acabado en esmalte, dos manos","Seguimiento a los 30 días","Garantía del profesionista de 6 meses en soldadura y chapa"}'::text[],
  '[{"nombre":"Anticipo","porcentaje":40},{"nombre":"Fabricación","porcentaje":40},{"nombre":"Instalación","porcentaje":20}]'::jsonb,false,3),
 ('b0000000-0000-0000-0000-000000000002'::uuid,'Visita',350,'Medidas y cotización.',
  '{"Visita de hasta 45 min","Medidas y fotos","Cotización por escrito"}'::text[],null::jsonb,false,1),
 ('b0000000-0000-0000-0000-000000000003'::uuid,'Estándar',1800,'Reja de hasta 1.2 × 1.2 m.',
  '{"Fabricación e instalación","Pintura de esmalte"}'::text[],null::jsonb,false,1)
) as v(servicio_id,nombre,precio,descripcion,incluye,etapas,recomendado,orden)
where not exists (select 1 from paquetes);

insert into resenas (profesionista_id, autor, colonia, calificacion, texto, pagado_con_codi, es_demo)
select 'a0000000-0000-0000-0000-000000000001'::uuid, 'Cliente de ejemplo', v.colonia, 5, v.texto, true, true
from (values
 ('Del Valle','Llegó puntual con el material y el portón quedó alineado al primer intento.'),
 ('Narvarte','Mandó fotos de cada avance y los tickets del material antes de cobrar la segunda etapa.')
) as v(colonia,texto)
where not exists (select 1 from resenas where profesionista_id = 'a0000000-0000-0000-0000-000000000001');

insert into trabajos_por_hora (id, especialista_id, titulo, tarifa) values
 ('c0000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','Mantenimiento de portón · Del Valle',250),
 ('c0000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','Soldadura de reja · Narvarte',280)
on conflict (id) do nothing;

insert into materiales (proyecto_id, concepto, monto, fecha_ticket)
select '11111111-1111-1111-1111-111111111111'::uuid, v.c, v.m, v.f::date from (values
 ('Perfil tubular y lámina calibre 14', 3180, '2026-11-28'),
 ('Rieles, ruedas y herrajes', 1240, '2026-11-29')
) as v(c,m,f)
where not exists (select 1 from materiales where proyecto_id = '11111111-1111-1111-1111-111111111111');

-- Texto de ejemplo antiguo: quitar el tratamiento "Maestro".
update especialistas set nombre_titular = 'Juan Hernández' where nombre_titular = 'Maestro Juan Hernández';
