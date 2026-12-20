-- Well Poop: daily first-place replay storage (shared across players)
-- Applied for the release of the first-place daily replay to beta and production.
--
-- Design (safer than open anon insert/update/delete):
-- - Clients may only SELECT replay rows (public read for next-day poop poop news).
-- - No INSERT / UPDATE / DELETE / TRUNCATE for anon or authenticated.
-- - Writes go only through SECURITY DEFINER RPC well_poop_submit_daily_replay,
--   which enforces: day is today or yesterday (HKT); the score must equal the
--   current top score on that day's leaderboard (competition place 1, ties
--   included); one row per HKT day; replace only when the new score is strictly
--   higher (equal keeps the older replay); rows older than yesterday are pruned.
-- - No player key or nickname is stored.

create table if not exists public.well_poop_daily_replays (
  day date primary key,
  score integer not null check (score between -2000 and 5000),
  rank text not null default 'F' check (rank in ('S+','S','A','B','C','D','F')),
  duration_ms integer not null default 0 check (duration_ms between 0 and 3600000),
  payload jsonb not null check (pg_column_size(payload) <= 262144),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.well_poop_daily_replays enable row level security;

revoke all on public.well_poop_daily_replays from anon, authenticated, public;
grant select on public.well_poop_daily_replays to anon, authenticated;

drop policy if exists "anon read daily replays" on public.well_poop_daily_replays;
create policy "anon read daily replays" on public.well_poop_daily_replays
  for select to anon, authenticated using (true);

create or replace function public.well_poop_submit_daily_replay(
  p_day date,
  p_score integer,
  p_rank text,
  p_duration_ms integer,
  p_payload jsonb
) returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  hkt_today date := (now() at time zone 'Asia/Hong_Kong')::date;
  top_score integer;
  clean jsonb;
  k text;
  allowed text[] := array['v','day','score','rank','breakdown','meta','samples','events','durationMs','savedAt'];
  old_score integer;
begin
  if p_day is null or p_day < hkt_today - 1 or p_day > hkt_today then
    return 'day_out_of_range';
  end if;
  if p_score is null or p_score < -2000 or p_score > 5000 then
    return 'bad_score';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    return 'bad_payload';
  end if;
  if jsonb_typeof(p_payload->'samples') <> 'array'
     or jsonb_array_length(p_payload->'samples') < 1
     or jsonb_array_length(p_payload->'samples') > 20000 then
    return 'bad_samples';
  end if;
  if coalesce(p_payload->'meta'->>'demo', 'false') = 'true' then
    return 'demo_rejected';
  end if;
  if pg_column_size(p_payload) > 262144 then
    return 'payload_too_large';
  end if;

  -- Must be a current first-place score (ties for first share the top score).
  select max(score) into top_score
    from public.well_poop_daily_leaderboard
   where day = p_day;
  if top_score is null or p_score <> top_score then
    return 'not_first';
  end if;

  -- Keep only known keys (drops any name / player fields a client might add).
  clean := '{}'::jsonb;
  for k in select jsonb_object_keys(p_payload) loop
    if k = any (allowed) then
      clean := clean || jsonb_build_object(k, p_payload->k);
    end if;
  end loop;
  if jsonb_typeof(clean->'meta') = 'object' then
    clean := jsonb_set(clean, '{meta}', (clean->'meta') - array['name','playerName','player_key','playerKey']);
  end if;
  clean := clean || jsonb_build_object('day', to_char(p_day, 'YYYY-MM-DD'), 'score', p_score);

  -- Keep only today and yesterday.
  delete from public.well_poop_daily_replays where day < hkt_today - 1;

  insert into public.well_poop_daily_replays as r (day, score, rank, duration_ms, payload)
  values (
    p_day,
    p_score,
    case when p_rank in ('S+','S','A','B','C','D','F') then p_rank else 'F' end,
    greatest(0, least(3600000, coalesce(p_duration_ms, 0))),
    clean
  )
  on conflict (day) do update
    set score = excluded.score,
        rank = excluded.rank,
        duration_ms = excluded.duration_ms,
        payload = excluded.payload,
        updated_at = now()
    where r.score < excluded.score;

  select score into old_score from public.well_poop_daily_replays where day = p_day;
  if old_score = p_score and exists (
    select 1 from public.well_poop_daily_replays where day = p_day and payload = clean
  ) then
    return 'stored';
  end if;
  return 'kept_existing';
end;
$$;

revoke all on function public.well_poop_submit_daily_replay(date, integer, text, integer, jsonb) from public;
grant execute on function public.well_poop_submit_daily_replay(date, integer, text, integer, jsonb) to anon, authenticated;
