-- =====================================================================
--  Lomito Survivor · Ranking por lugar y ranking del desafío del día
--  Cómo aplicarla: Supabase → SQL Editor → New query → pegar todo → Run.
--  Se puede correr de nuevo sin romper nada (no borra datos). O se aplica
--  entera o no se aplica nada (begin / commit).
--
--  Agrega a partidas:
--   - mapa: dónde se jugó. Vacío (null) = "sin lugar": las partidas de antes
--     y las de versiones viejas del juego. Siguen en el general y por raza.
--   - dia:  si fue el desafío del día, qué día. Esas partidas tienen reglas
--     especiales, así que solo cuentan en ranking_diario.
--  Acepta la raza 'sharpei' y cierra trampas baratas (ver "Límites").
--
--  Vistas (todas: la mejor partida de cada cuenta):
--   - ranking_general: en cualquier lugar      - ranking_top: por raza
--   - ranking_mapas: por lugar                 - ranking_mapas_razas: por lugar y raza
--   - ranking_diario: por día del desafío, lugar y raza
--
--  El juego funciona antes y después de correrla, y las versiones viejas
--  pueden seguir enviando partidas. El puntaje no cambia (calcular_puntaje, 001).
--  Después de esta ya no se corren 001, 002 ni 003: volverían a la lista de
--  razas y a las vistas antiguas.
--
--  Lugar o raza nueva: copiar su bloque de "Límites" en otra migración.
-- =====================================================================

begin;

-- Si justo hay alguien usando la tabla, no se queda esperando para siempre: falla y se corre de nuevo
set local lock_timeout = '10s';

alter table public.partidas add column if not exists mapa text;
alter table public.partidas add column if not exists dia  date;

comment on column public.partidas.mapa is 'Lugar de la partida (id de src/mapas.js). null = sin lugar: partidas anteriores al ranking por lugar';
comment on column public.partidas.dia  is 'Día del desafío (fecha del jugador). null = partida normal';

-- ---------------- Límites ----------------
alter table public.partidas drop constraint if exists partidas_raza_check;
alter table public.partidas add constraint partidas_raza_check
  check (raza in ('quiltro', 'pitbull', 'galgo', 'beagle', 'chowchow', 'grandanes', 'sharpei'));

alter table public.partidas drop constraint if exists partidas_mapa_valido;
alter table public.partidas add constraint partidas_mapa_valido
  check (mapa in ('plaza', 'terminal', 'feria')); -- (null pasa)

-- El desafío del día siempre dice dónde se jugó
alter table public.partidas drop constraint if exists partidas_dia_con_mapa;
alter table public.partidas add constraint partidas_dia_con_mapa
  check (dia is null or mapa is not null);

-- Trampas obvias. "not valid" = solo se revisan las partidas nuevas, no las que ya están.
-- El jefe aparece a los 9 minutos (CONFIG.JEFE.MINUTO), en todas las versiones del juego
alter table public.partidas drop constraint if exists partidas_jefe_a_su_hora;
alter table public.partidas add constraint partidas_jefe_a_su_hora
  check (not jefe_derrotado or segundos_sobrevividos >= 540) not valid;

-- Nadie sube más de 1 nivel cada 3 segundos en promedio (por números de config.js, la mejor noche posible ronda 1 cada 7)
alter table public.partidas drop constraint if exists partidas_nivel_posible;
alter table public.partidas add constraint partidas_nivel_posible
  check (nivel <= 10 + segundos_sobrevividos / 3) not valid;

-- ---------------- Al insertar ----------------
-- Lo mismo de 001 (puntaje y fecha los pone el servidor) más dos revisiones
create or replace function public.partidas_antes_de_insertar()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  ahora timestamp := now() at time zone 'utc';
begin
  new.puntaje := public.calcular_puntaje(new.segundos_sobrevividos, new.nivel, new.enemigos,
                                         new.jefe_derrotado, new.amanecer);
  new.creado := now();

  -- El desafío tiene que ser de hoy en algún lugar del mundo (UTC-12 a UTC+14), con 6 horas
  -- de margen para quien empezó antes de la medianoche. No se llenan días pasados ni futuros.
  if new.dia is not null
     and new.dia not between (ahora - interval '18 hours')::date and (ahora + interval '14 hours')::date then
    raise exception 'El desafío de ese día ya terminó.' using errcode = 'LS001';
  end if;

  -- Un programa no puede llenar la tabla: nadie termina 90 partidas en una hora
  if (select count(*) from public.partidas p
      where p.jugador_id = new.jugador_id and p.creado > now() - interval '1 hour') >= 90 then
    raise exception 'Demasiadas partidas seguidas. Espera un rato.' using errcode = 'LS002';
  end if;
  return new;
end;
$$;

-- Solo la usa el disparador: nadie la llama desde afuera
revoke execute on function public.partidas_antes_de_insertar() from public, anon, authenticated;

-- ---------------- Índices ----------------
-- Uno para cada forma de pedir el ranking: filtro, jugador y su mejor partida primero
create index if not exists partidas_mejor_general on public.partidas (jugador_id, puntaje desc, creado) where dia is null;
create index if not exists partidas_mejor_raza    on public.partidas (raza, jugador_id, puntaje desc, creado) where dia is null;
create index if not exists partidas_mejor_mapa    on public.partidas (mapa, jugador_id, puntaje desc, creado) where dia is null and mapa is not null;
create index if not exists partidas_mejor_dia     on public.partidas (dia, mapa, raza, jugador_id, puntaje desc, creado) where dia is not null;
create index if not exists partidas_recientes     on public.partidas (jugador_id, creado desc); -- límite de partidas por hora

-- ---------------- Permisos ----------------
-- RLS y las reglas de 001 siguen igual: leen todos, cada uno inserta solo las suyas y nadie edita ni borra.
-- Solo se suman las dos columnas nuevas.
grant insert (mapa, dia) on public.partidas to authenticated;

-- ---------------- Vistas ----------------
-- security_invoker: la vista respeta las reglas RLS de quien la consulta
create or replace view public.ranking_top with (security_invoker = true) as
  select distinct on (p.jugador_id, p.raza)
         p.jugador_id, j.apodo, p.raza, p.puntaje, p.segundos_sobrevividos, p.nivel,
         p.enemigos, p.jefe_derrotado, p.amanecer, p.version_juego, p.creado, p.mapa
  from public.partidas p
  join public.jugadores j on j.id = p.jugador_id
  where p.dia is null
  order by p.jugador_id, p.raza, p.puntaje desc, p.creado asc;

create or replace view public.ranking_general with (security_invoker = true) as
  select distinct on (p.jugador_id)
         p.jugador_id, j.apodo, p.raza, p.puntaje, p.segundos_sobrevividos, p.nivel,
         p.enemigos, p.jefe_derrotado, p.amanecer, p.version_juego, p.creado, p.mapa
  from public.partidas p
  join public.jugadores j on j.id = p.jugador_id
  where p.dia is null
  order by p.jugador_id, p.puntaje desc, p.creado asc;

create or replace view public.ranking_mapas with (security_invoker = true) as
  select distinct on (p.jugador_id, p.mapa)
         p.jugador_id, j.apodo, p.raza, p.puntaje, p.segundos_sobrevividos, p.nivel,
         p.enemigos, p.jefe_derrotado, p.amanecer, p.version_juego, p.creado, p.mapa
  from public.partidas p
  join public.jugadores j on j.id = p.jugador_id
  where p.dia is null and p.mapa is not null
  order by p.jugador_id, p.mapa, p.puntaje desc, p.creado asc;

create or replace view public.ranking_mapas_razas with (security_invoker = true) as
  select distinct on (p.jugador_id, p.mapa, p.raza)
         p.jugador_id, j.apodo, p.raza, p.puntaje, p.segundos_sobrevividos, p.nivel,
         p.enemigos, p.jefe_derrotado, p.amanecer, p.version_juego, p.creado, p.mapa
  from public.partidas p
  join public.jugadores j on j.id = p.jugador_id
  where p.dia is null and p.mapa is not null
  order by p.jugador_id, p.mapa, p.raza, p.puntaje desc, p.creado asc;

-- El juego la pide con el perro y el lugar que tocaban ese día: así no aparece quien jugó otra cosa
create or replace view public.ranking_diario with (security_invoker = true) as
  select distinct on (p.jugador_id, p.dia, p.mapa, p.raza)
         p.jugador_id, j.apodo, p.raza, p.puntaje, p.segundos_sobrevividos, p.nivel,
         p.enemigos, p.jefe_derrotado, p.amanecer, p.version_juego, p.creado, p.mapa, p.dia
  from public.partidas p
  join public.jugadores j on j.id = p.jugador_id
  where p.dia is not null
  order by p.jugador_id, p.dia, p.mapa, p.raza, p.puntaje desc, p.creado asc;

revoke all on public.ranking_top, public.ranking_general, public.ranking_mapas,
              public.ranking_mapas_razas, public.ranking_diario from anon, authenticated;
grant select on public.ranking_top, public.ranking_general, public.ranking_mapas,
                public.ranking_mapas_razas, public.ranking_diario to anon, authenticated;

commit;

-- Que la API vea las columnas y vistas nuevas enseguida
notify pgrst, 'reload schema';
