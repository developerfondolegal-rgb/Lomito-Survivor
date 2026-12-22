-- =====================================================================
--  Lomito Survivor · v0.75 · Progreso en la nube
--  Cómo aplicarla: Supabase → SQL Editor → New query → pegar todo → Run.
--  Se puede correr de nuevo sin romper nada (no borra datos).
--
--  Crea la tabla progresos: una fila por cuenta con sus huesitos, tesoros,
--  mejoras, noches, logros y desafío del día (src/nube.js).
--  Cada persona solo puede leer y cambiar su propia fila.
--  Sin esta tabla el juego funciona igual y guarda solo en el navegador.
-- =====================================================================

create table if not exists public.progresos (
  jugador_id  uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- Límite de tamaño: el progreso completo pesa menos de 4 KB
  datos       jsonb not null check (jsonb_typeof(datos) = 'object') check (octet_length(datos::text) <= 32768),
  -- Sube de a 1 con cada guardado. Así se nota si otro equipo guardó antes y no se pisa lo suyo
  revision    integer not null default 1 check (revision > 0),
  actualizado timestamptz not null default now()
);

-- La fecha la pone el servidor
create or replace function public.progresos_antes_de_guardar()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado := now();
  return new;
end;
$$;

drop trigger if exists progresos_fecha on public.progresos;
create trigger progresos_fecha
  before insert or update on public.progresos
  for each row execute function public.progresos_antes_de_guardar();

-- ---------------- Seguridad (RLS) ----------------
alter table public.progresos enable row level security;

revoke all on public.progresos from anon, authenticated;
grant select on public.progresos to authenticated;
grant insert (jugador_id, datos, revision) on public.progresos to authenticated;
grant update (datos, revision) on public.progresos to authenticated;

drop policy if exists "progresos: leer el propio" on public.progresos;
create policy "progresos: leer el propio" on public.progresos
  for select to authenticated using ((select auth.uid()) = jugador_id);

drop policy if exists "progresos: crear el propio" on public.progresos;
create policy "progresos: crear el propio" on public.progresos
  for insert to authenticated with check ((select auth.uid()) = jugador_id);

drop policy if exists "progresos: cambiar el propio" on public.progresos;
create policy "progresos: cambiar el propio" on public.progresos
  for update to authenticated
  using ((select auth.uid()) = jugador_id) with check ((select auth.uid()) = jugador_id);

-- Que la API vea la tabla nueva enseguida
notify pgrst, 'reload schema';
