-- Varios restaurantes en la misma base, cada app con el suyo.
-- Antes: al entrar se tomaba el PRIMER restaurante del correo (por eso Sala de Despecho mostraba Come Camila).
-- Ahora: cada app manda su "clave" (config.js) y solo ve ese restaurante.
-- Pega TODO en Supabase → SQL Editor → Run. Se puede correr otra vez sin perder datos.

-- ───────── 1. Clave de cada restaurante ─────────
alter table organizaciones add column if not exists clave text;
create unique index if not exists organizaciones_clave on organizaciones(clave);

update organizaciones set clave = 'sala-de-despecho'
 where clave is null and id = (select id from organizaciones where nombre ilike 'sala de despecho%' order by creada limit 1);
update organizaciones set clave = 'come-camila'
 where clave is null and id = (select id from organizaciones where nombre ilike 'come camila%' order by creada limit 1);

-- ───────── 2. Progreso y actividad separados por restaurante ─────────
alter table progreso drop constraint if exists progreso_pkey;
alter table progreso add primary key (user_id, org_id);
alter table actividad drop constraint if exists actividad_pkey;
alter table actividad add primary key (user_id, org_id, dia);

-- ───────── 3. Funciones ─────────
create or replace function es_miembro(org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros m where m.org_id = org and m.user_id = auth.uid() and m.activo)
$$;

-- Al entrar: liga el correo con la cuenta de Google y devuelve el acceso al restaurante de ESTA app.
drop function if exists entrar();
create or replace function entrar(p_clave text)
returns table (org_id uuid, organizacion text, rol text, licencia_hasta date, vigente boolean)
language plpgsql security definer set search_path = public as $$
declare correo_jwt text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null or correo_jwt = '' then return; end if;
  update miembros m
     set user_id = auth.uid(),
         nombre = coalesce(m.nombre, auth.jwt() -> 'user_metadata' ->> 'full_name')
   where m.correo = correo_jwt and m.user_id is null;
  return query
    select m.org_id, o.nombre, m.rol, o.licencia_hasta, (o.licencia_hasta is null or o.licencia_hasta >= current_date)
      from miembros m join organizaciones o on o.id = m.org_id
     where m.user_id = auth.uid() and m.activo and o.clave = p_clave
     limit 1;
end $$;

drop function if exists sumar_actividad(date, int, int);
create or replace function sumar_actividad(p_org uuid, p_dia date, p_segundos int, p_tarjetas int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not es_miembro(p_org) then raise exception 'Sin acceso'; end if;
  if p_dia not between current_date - 7 and current_date + 1 then raise exception 'Fecha fuera de rango'; end if;
  insert into actividad as a (user_id, org_id, dia, segundos, tarjetas)
  values (auth.uid(), p_org, p_dia, greatest(0, least(p_segundos, 3600)), greatest(0, least(p_tarjetas, 500)))
  on conflict (user_id, org_id, dia) do update
    set segundos = least(a.segundos + excluded.segundos, 86400),
        tarjetas = a.tarjetas + excluded.tarjetas;
end $$;

drop function if exists resumen_equipo();
create or replace function resumen_equipo(p_org uuid)
returns table (miembro_id uuid, correo text, nombre text, rol text, activo boolean,
               ultimo_acceso date, dias_7 int, dias_30 int, minutos int, tarjetas int,
               vistas int, dominadas int, total int, num_examenes int, ultimo_examen text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not es_admin(p_org) then raise exception 'Solo el administrador puede ver el equipo'; end if;
  return query
    select m.id, m.correo, m.nombre, m.rol, m.activo,
           act.ultimo, act.d7::int, act.d30::int, (act.seg / 60)::int, act.tar::int,
           coalesce(p.vistas, 0), coalesce(p.dominadas, 0), coalesce(p.total, 0),
           ex.n::int, ex.ultimo
      from miembros m
      left join progreso p on p.user_id = m.user_id and p.org_id = p_org
      left join lateral (
        select max(a.dia) as ultimo,
               count(*) filter (where a.dia > current_date - 7) as d7,
               count(*) filter (where a.dia > current_date - 30) as d30,
               coalesce(sum(a.segundos), 0) as seg,
               coalesce(sum(a.tarjetas), 0) as tar
          from actividad a where a.user_id = m.user_id and a.org_id = p_org) act on true
      left join lateral (
        select count(*) as n, (array_agg(e.aciertos || '/' || e.total order by e.hecho desc))[1] as ultimo
          from examenes e where e.user_id = m.user_id and e.org_id = p_org) ex on true
     where m.org_id = p_org
     order by m.activo desc, m.correo;
end $$;

-- ───────── 4. Reglas: "eres miembro de ESE restaurante" en lugar de "tu primer restaurante" ─────────
drop policy if exists org_ver on organizaciones;
create policy org_ver on organizaciones for select using (es_miembro(id));

drop policy if exists contenido_ver on contenido;
create policy contenido_ver on contenido for select using (es_miembro(org_id) and licencia_vigente(org_id));

drop policy if exists progreso_guardar on progreso;
drop policy if exists progreso_cambiar on progreso;
create policy progreso_guardar on progreso for insert with check (user_id = auth.uid() and es_miembro(org_id));
create policy progreso_cambiar on progreso for update using (user_id = auth.uid()) with check (user_id = auth.uid() and es_miembro(org_id));

drop policy if exists examenes_guardar on examenes;
create policy examenes_guardar on examenes for insert with check (user_id = auth.uid() and es_miembro(org_id));

-- ───────── 5. Revisión: cada restaurante debe tener su clave ─────────
-- Si alguno sale con clave vacía, ponle una a mano:  update organizaciones set clave = 'come-camila' where id = '...';
select nombre, clave, limite_usuarios, licencia_hasta from organizaciones order by creada;
