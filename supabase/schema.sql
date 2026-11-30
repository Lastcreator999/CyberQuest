-- ═══════════════════════════════════════════════════════════════════════
--  CyberQuest · Esquema de Supabase (PostgreSQL)  — OPCIONAL
--  Cómo usarlo: Supabase > SQL Editor > New query > pega TODO este archivo > Run.
--  Habilita: cuentas, respaldo de progreso, ranking global y duelos en línea.
-- ═══════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto with schema extensions;

-- ───────────────────────────── Tablas ─────────────────────────────

create table if not exists public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  alias      text not null unique check (alias ~ '^[A-Za-z0-9_]{3,20}$'),
  rol        text not null default 'jugador' check (rol in ('jugador', 'docente')),
  xp_total   integer not null default 0,
  rango      integer not null default 1000,
  victorias  integer not null default 0,
  derrotas   integer not null default 0,
  creado     timestamptz not null default now()
);

-- Avatar pixel-art del jugador (se agregó en la versión 1.1; seguro de volver a ejecutar)
alter table public.perfiles add column if not exists avatar jsonb;

create table if not exists public.progreso_mision (
  jugador_id    uuid not null references public.perfiles (id) on delete cascade,
  mision_id     text not null,
  estrellas     integer not null default 0 check (estrellas between 0 and 3),
  intentos      integer not null default 0,
  pistas_usadas integer not null default 0,
  xp            integer not null default 0 check (xp between 0 and 250),
  actualizado   timestamptz not null default now(),
  primary key (jugador_id, mision_id)
);

create table if not exists public.evaluaciones (
  id         bigint generated always as identity primary key,
  jugador_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  tipo       text not null check (tipo in ('pre', 'post')),
  puntaje    integer not null check (puntaje between 0 and 100),
  fecha      timestamptz not null default now()
);

-- Retos de la Arena: SOLO se guarda el hash de la flag. Ningún cliente puede leer esta tabla.
create table if not exists public.retos_ctf (
  id        text primary key,
  flag_hash text not null
);

create table if not exists public.cola (
  jugador_id uuid primary key references public.perfiles (id) on delete cascade,
  creado     timestamptz not null default now()
);

create table if not exists public.duelos (
  id         uuid primary key default gen_random_uuid(),
  jugador_a  uuid not null references public.perfiles (id) on delete cascade,
  jugador_b  uuid not null references public.perfiles (id) on delete cascade,
  retos      text[] not null,
  inicio     timestamptz not null,
  estado     text not null default 'en_curso' check (estado in ('en_curso', 'finalizado')),
  puntos_a   integer not null default 0,
  puntos_b   integer not null default 0,
  resueltos  text[] not null default '{}',
  intentos   jsonb not null default '{}'::jsonb,
  ganador    uuid,
  creado     timestamptz not null default now()
);

-- ───────────────────────────── Seguridad a nivel de fila (RLS) ─────────────────────────────

alter table public.perfiles        enable row level security;
alter table public.progreso_mision enable row level security;
alter table public.evaluaciones    enable row level security;
alter table public.retos_ctf       enable row level security;
alter table public.cola            enable row level security;
alter table public.duelos          enable row level security;

drop policy if exists "perfiles visibles para usuarios" on public.perfiles;
create policy "perfiles visibles para usuarios" on public.perfiles
  for select to authenticated using (true);

drop policy if exists "cada jugador ve su progreso" on public.progreso_mision;
create policy "cada jugador ve su progreso" on public.progreso_mision
  for select to authenticated using (auth.uid() = jugador_id);

drop policy if exists "cada jugador ve sus evaluaciones" on public.evaluaciones;
create policy "cada jugador ve sus evaluaciones" on public.evaluaciones
  for select to authenticated using (auth.uid() = jugador_id);

drop policy if exists "cada jugador registra sus evaluaciones" on public.evaluaciones;
create policy "cada jugador registra sus evaluaciones" on public.evaluaciones
  for insert to authenticated with check (auth.uid() = jugador_id);

drop policy if exists "participantes ven su duelo" on public.duelos;
create policy "participantes ven su duelo" on public.duelos
  for select to authenticated using (auth.uid() in (jugador_a, jugador_b));
-- retos_ctf y cola NO tienen políticas: solo las funciones de abajo pueden usarlas.
-- Ninguna tabla tiene políticas de UPDATE: los puntos y el rango solo cambian desde el servidor.

-- ───────────────────────────── Perfil automático al registrarse ─────────────────────────────

create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id, alias)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'alias', 'agente_' || substr(replace(new.id::text, '-', ''), 1, 8)));
  return new;
end;
$$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- ───────────────────────────── Funciones (RPC) ─────────────────────────────

create or replace function public.alias_disponible(p_alias text)
returns boolean language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.perfiles where lower(alias) = lower(p_alias));
$$;

create or replace function public.hora_servidor()
returns timestamptz language sql stable as $$ select now(); $$;

-- Sube el progreso conservando siempre el mejor resultado y recalcula la XP total.
create or replace function public.sincronizar_progreso(p_items jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Inicia sesión'; end if;

  insert into public.progreso_mision (jugador_id, mision_id, estrellas, intentos, pistas_usadas, xp, actualizado)
  select v_uid,
         x ->> 'mision_id',
         least(greatest(coalesce((x ->> 'estrellas')::int, 0), 0), 3),
         greatest(coalesce((x ->> 'intentos')::int, 0), 0),
         greatest(coalesce((x ->> 'pistas')::int, 0), 0),
         least(greatest(coalesce((x ->> 'xp')::int, 0), 0), 250),
         now()
  from jsonb_array_elements(p_items) as x
  where x ->> 'mision_id' ~ '^[1-5]\.[1-3]$'
  on conflict (jugador_id, mision_id) do update set
    estrellas     = greatest(progreso_mision.estrellas, excluded.estrellas),
    xp            = greatest(progreso_mision.xp, excluded.xp),
    intentos      = greatest(progreso_mision.intentos, excluded.intentos),
    pistas_usadas = least(progreso_mision.pistas_usadas, excluded.pistas_usadas),
    actualizado   = now();

  update public.perfiles p
     set xp_total = coalesce((select sum(xp) from public.progreso_mision where jugador_id = v_uid), 0)
                    + p.victorias * 50 + p.derrotas * 10
   where p.id = v_uid;
end;
$$;

-- Emparejamiento: devuelve el id del duelo, o null si te quedas esperando en la cola.
create or replace function public.buscar_duelo()
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid   uuid := auth.uid();
  v_rival uuid;
  v_id    uuid;
  v_retos text[];
begin
  if v_uid is null then raise exception 'Inicia sesión'; end if;

  -- ¿Ya tengo un duelo activo?
  select id into v_id from public.duelos
   where estado = 'en_curso' and v_uid in (jugador_a, jugador_b)
     and inicio + interval '330 seconds' > now()
   order by creado desc limit 1;
  if v_id is not null then
    delete from public.cola where jugador_id = v_uid;
    return v_id;
  end if;

  delete from public.cola where creado < now() - interval '90 seconds';

  select jugador_id into v_rival from public.cola
   where jugador_id <> v_uid
   order by creado
   limit 1
   for update skip locked;

  if v_rival is null then
    insert into public.cola (jugador_id) values (v_uid)
    on conflict (jugador_id) do nothing;
    return null;
  end if;

  delete from public.cola where jugador_id in (v_uid, v_rival);
  select array_agg(id) into v_retos from (select id from public.retos_ctf order by random() limit 3) t;
  insert into public.duelos (jugador_a, jugador_b, retos, inicio)
  values (v_rival, v_uid, v_retos, now() + interval '5 seconds')
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.cancelar_busqueda()
returns void language sql security definer set search_path = public as $$
  delete from public.cola where jugador_id = auth.uid();
$$;

-- Devuelve el duelo con los alias de ambos jugadores (solo a sus participantes).
create or replace function public.obtener_duelo(p_duelo uuid)
returns json language sql security definer set search_path = public stable as $$
  select json_build_object(
    'id', d.id, 'jugador_a', d.jugador_a, 'jugador_b', d.jugador_b, 'retos', d.retos,
    'inicio', d.inicio, 'estado', d.estado, 'puntos_a', d.puntos_a, 'puntos_b', d.puntos_b,
    'resueltos', d.resueltos, 'ganador', d.ganador,
    'alias_a', (select alias from public.perfiles where id = d.jugador_a),
    'alias_b', (select alias from public.perfiles where id = d.jugador_b),
    'avatar_a', (select avatar from public.perfiles where id = d.jugador_a),
    'avatar_b', (select avatar from public.perfiles where id = d.jugador_b))
  from public.duelos d
  where d.id = p_duelo and auth.uid() in (d.jugador_a, d.jugador_b);
$$;

-- Valida una flag en el servidor (compara hashes) y suma puntos.
create or replace function public.enviar_flag(p_duelo uuid, p_flag text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare
  d          public.duelos;
  v_uid      uuid := auth.uid();
  v_lado     text;
  v_seg      numeric;
  v_ronda    int;
  v_clave    text;
  v_intentos int;
  v_hash     text;
  v_puntos   int;
begin
  select * into d from public.duelos where id = p_duelo for update;
  if not found or v_uid is null or v_uid not in (d.jugador_a, d.jugador_b) then
    raise exception 'Duelo no válido';
  end if;
  if d.estado <> 'en_curso' then
    return json_build_object('ok', false, 'correcto', false, 'mensaje', 'El duelo ya terminó');
  end if;

  v_lado := case when v_uid = d.jugador_a then 'a' else 'b' end;
  v_seg  := extract(epoch from (now() - d.inicio));
  if v_seg < 0 then
    return json_build_object('ok', false, 'correcto', false, 'mensaje', 'El duelo aún no empieza');
  end if;
  v_ronda := floor(v_seg / 100)::int + 1;
  if v_ronda > 3 then
    return json_build_object('ok', false, 'correcto', false, 'mensaje', 'Se acabó el tiempo');
  end if;

  v_clave := v_lado || v_ronda;
  if v_clave = any (d.resueltos) then
    return json_build_object('ok', false, 'correcto', false, 'mensaje', 'Ya resolviste esta ronda');
  end if;

  v_intentos := coalesce((d.intentos ->> v_clave)::int, 0);
  if v_intentos >= 5 then
    return json_build_object('ok', false, 'correcto', false, 'mensaje', 'Sin intentos en esta ronda', 'intentos_restantes', 0);
  end if;
  update public.duelos set intentos = jsonb_set(intentos, array[v_clave], to_jsonb(v_intentos + 1)) where id = p_duelo;

  select flag_hash into v_hash from public.retos_ctf where id = d.retos[v_ronda];
  if encode(digest(trim(p_flag), 'sha256'), 'hex') is distinct from v_hash then
    return json_build_object('ok', true, 'correcto', false, 'mensaje', 'Flag incorrecta', 'intentos_restantes', 4 - v_intentos);
  end if;

  v_puntos := 100 + floor(50 * (100 - (v_seg - (v_ronda - 1) * 100)) / 100)::int;
  if v_lado = 'a' then
    update public.duelos set puntos_a = puntos_a + v_puntos, resueltos = array_append(resueltos, v_clave) where id = p_duelo;
  else
    update public.duelos set puntos_b = puntos_b + v_puntos, resueltos = array_append(resueltos, v_clave) where id = p_duelo;
  end if;
  return json_build_object('ok', true, 'correcto', true, 'puntos', v_puntos, 'ronda', v_ronda);
end;
$$;

-- Cierra el duelo (cuando termina el tiempo o ambos resolvieron todo) y actualiza rangos.
create or replace function public.finalizar_duelo(p_duelo uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  d       public.duelos;
  v_uid   uuid := auth.uid();
  v_gana  uuid;
  v_pierde uuid;
begin
  select * into d from public.duelos where id = p_duelo for update;
  if not found or v_uid is null or v_uid not in (d.jugador_a, d.jugador_b) then
    raise exception 'Duelo no válido';
  end if;

  if d.estado = 'en_curso'
     and (now() >= d.inicio + interval '300 seconds' or coalesce(array_length(d.resueltos, 1), 0) >= 6) then
    if d.puntos_a > d.puntos_b then
      v_gana := d.jugador_a; v_pierde := d.jugador_b;
    elsif d.puntos_b > d.puntos_a then
      v_gana := d.jugador_b; v_pierde := d.jugador_a;
    end if;

    update public.duelos set estado = 'finalizado', ganador = v_gana where id = p_duelo;
    if v_gana is not null then
      update public.perfiles set rango = rango + 25, victorias = victorias + 1, xp_total = xp_total + 50 where id = v_gana;
      update public.perfiles set rango = greatest(0, rango - 20), derrotas = derrotas + 1, xp_total = xp_total + 10 where id = v_pierde;
    end if;
  end if;

  return public.obtener_duelo(p_duelo);
end;
$$;

-- Guarda el avatar del jugador (solo números pequeños: índices de opciones).
create or replace function public.actualizar_mi_avatar(p_avatar jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  if jsonb_typeof(p_avatar) <> 'object' or pg_column_size(p_avatar) > 600 then
    raise exception 'Avatar no válido';
  end if;
  update public.perfiles set avatar = p_avatar where id = auth.uid();
end;
$$;

-- Permite al usuario borrar su cuenta y todos sus datos (derecho de cancelación).
create or replace function public.borrar_mi_cuenta()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Permisos de ejecución
revoke execute on function public.crear_perfil() from public, anon, authenticated;
grant execute on function public.alias_disponible(text) to anon, authenticated;
grant execute on function public.hora_servidor() to authenticated;
grant execute on function public.sincronizar_progreso(jsonb) to authenticated;
grant execute on function public.buscar_duelo() to authenticated;
grant execute on function public.cancelar_busqueda() to authenticated;
grant execute on function public.obtener_duelo(uuid) to authenticated;
grant execute on function public.enviar_flag(uuid, text) to authenticated;
grant execute on function public.finalizar_duelo(uuid) to authenticated;
grant execute on function public.borrar_mi_cuenta() to authenticated;
grant execute on function public.actualizar_mi_avatar(jsonb) to authenticated;

-- ───────────────────────────── Tiempo real ─────────────────────────────
-- Envía a los jugadores los cambios de su duelo (marcador) al instante.
do $$
begin
  alter publication supabase_realtime add table public.duelos;
exception when duplicate_object then null;
end $$;

-- ───────────────────────────── Retos de la Arena (solo hashes) ─────────────────────────────
-- Deben coincidir con src/content/retosCtf.ts
insert into public.retos_ctf (id, flag_hash) values
  ('ctf-logs',      encode(extensions.digest('FLAG{l0gs_h4bl4n}', 'sha256'), 'hex')),
  ('ctf-robots',    encode(extensions.digest('FLAG{r0b0ts_n0_3s_s3cr3t0}', 'sha256'), 'hex')),
  ('ctf-config',    encode(extensions.digest('FLAG{env_publico}', 'sha256'), 'hex')),
  ('ctf-puertos',   encode(extensions.digest('FLAG{puerto_8081}', 'sha256'), 'hex')),
  ('ctf-doble',     encode(extensions.digest('FLAG{d0bl3_b64}', 'sha256'), 'hex')),
  ('ctf-phish',     encode(extensions.digest('FLAG{revisa_el_enlace}', 'sha256'), 'hex')),
  ('ctf-historial', encode(extensions.digest('FLAG{h1st0r14l}', 'sha256'), 'hex')),
  ('ctf-usuarios',  encode(extensions.digest('FLAG{cuenta_de_prueba}', 'sha256'), 'hex'))
on conflict (id) do update set flag_hash = excluded.flag_hash;
