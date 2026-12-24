-- ============================================================
-- 順暢大師 Well Poop — Supabase 雲端儲檔資料表 + RLS 權限腳本
-- 使用方法：複製全部內容貼去 Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

create table if not exists public.well_poop_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 開啟 Row Level Security（每位玩家只可以讀寫刪除自己嘅儲檔）
alter table public.well_poop_saves enable row level security;

-- 確保 authenticated 角色有讀寫該表嘅基本權限（實際每列仍由下方 RLS 嚴格限制）
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.well_poop_saves to authenticated;

drop policy if exists "Users can view own save" on public.well_poop_saves;
create policy "Users can view own save"
  on public.well_poop_saves
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own save" on public.well_poop_saves;
create policy "Users can insert own save"
  on public.well_poop_saves
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own save" on public.well_poop_saves;
create policy "Users can update own save"
  on public.well_poop_saves
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own save" on public.well_poop_saves;
create policy "Users can delete own save"
  on public.well_poop_saves
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 自動更新 updated_at 時間戳
create or replace function public.touch_well_poop_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_well_poop_saves_updated_at on public.well_poop_saves;
create trigger trg_well_poop_saves_updated_at
  before update on public.well_poop_saves
  for each row
  execute function public.touch_well_poop_updated_at();

-- ============================================================
-- 2. 分享短連結 ＋ 動態戰績預覽圖資料表（well_poop_shares）
-- 支援 https://well-poop.sley.workers.dev/c/<6位短碼>
-- 及專屬場景＋分數 OG 預覽圖 /og/<6位短碼>.jpg
-- ============================================================

create table if not exists public.well_poop_shares (
  code text primary key check (code ~ '^[a-z0-9]{6,12}$'),
  kind text not null check (kind in ('challenge', 'story', 'collection', 'title')),
  payload jsonb not null check (pg_column_size(payload) <= 4096),
  og_image_b64 text check (og_image_b64 is null or char_length(og_image_b64) <= 180000),
  has_image boolean generated always as (og_image_b64 is not null) stored,
  created_at timestamptz not null default now()
);

alter table public.well_poop_shares enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on table public.well_poop_shares to anon, authenticated;

drop policy if exists "Anyone can read shared links" on public.well_poop_shares;
create policy "Anyone can read shared links"
  on public.well_poop_shares
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can create shared links" on public.well_poop_shares;
create policy "Anyone can create shared links"
  on public.well_poop_shares
  for insert
  to anon, authenticated
  with check (true);


-- ============================================================
-- 3. 每星期廁所小問卷投票表（well_poop_poll_votes）
-- 每星期一條問題（星期五 00:00 HKT 轉新題），每個 profile 只可以投一票。
-- voter_key：登入玩家用 user id 嘅 SHA-256 雜湊（唔存原始 id），
-- 未登入玩家用裝置隨機 UUID。題庫同星期計算喺前端 poll.js。
-- ============================================================

create table if not exists public.well_poop_poll_votes (
  week_id text not null check (week_id ~ '^\d{4}-\d{2}-\d{2}$'),
  voter_key text not null check (char_length(voter_key) between 8 and 80),
  choice smallint not null check (choice between 0 and 7),
  created_at timestamptz not null default now(),
  primary key (week_id, voter_key)
);

alter table public.well_poop_poll_votes enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on table public.well_poop_poll_votes to anon, authenticated;

drop policy if exists "Anyone can read poll votes" on public.well_poop_poll_votes;
create policy "Anyone can read poll votes"
  on public.well_poop_poll_votes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can vote once per week" on public.well_poop_poll_votes;
create policy "Anyone can vote once per week"
  on public.well_poop_poll_votes
  for insert
  to anon, authenticated
  with check (true);

-- ============================================================
-- 4. 匿名玩法統計表（well_poop_stats_events）
-- 記錄 session_start / round_start / round_complete 計數事件，
-- 用嚟睇每日玩家數、局數、各章完成率。device_key 同問卷共用
-- （登入玩家用 user id 雜湊、未登入用裝置隨機 UUID），唔存身份。
-- ============================================================

create table if not exists public.well_poop_stats_events (
  id bigint generated always as identity primary key,
  day date not null,
  device_key text not null check (char_length(device_key) between 8 and 80),
  event_type text not null check (event_type in ('session_start', 'round_start', 'round_complete', 'share_click')),
  mode text check (mode is null or mode in ('daily', 'random', 'campaign', 'custom', 'challenge')),
  chapter smallint check (chapter is null or chapter >= 1),
  score integer check (score is null or score between -10000 and 100000),
  rank text check (rank is null or rank in ('F', 'D', 'C', 'B', 'A', 'S', 'S+')),
  splash_hits smallint check (splash_hits is null or splash_hits between 0 and 99),
  language text check (language is null or language in ('zh-HK', 'ja', 'en')), -- UI language at event time; null for events before 2026-12-14
  created_at timestamptz not null default now()
);

create index if not exists idx_well_poop_stats_day on public.well_poop_stats_events (day);
create index if not exists idx_well_poop_stats_type_day on public.well_poop_stats_events (event_type, day);

alter table public.well_poop_stats_events enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on table public.well_poop_stats_events to anon, authenticated;

drop policy if exists "Anyone can read stats events" on public.well_poop_stats_events;
create policy "Anyone can read stats events"
  on public.well_poop_stats_events
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can log stats events" on public.well_poop_stats_events;
create policy "Anyone can log stats events"
  on public.well_poop_stats_events
  for insert
  to anon, authenticated
  with check (true);

-- ─────────────────────────────────────────────────────────────
-- 4b. Stats retention: keep only the last 90 days (Kwan, 2026-12-11)
-- Player saves (well_poop_saves) are NEVER auto-deleted; this job
-- only touches well_poop_stats_events.
-- ─────────────────────────────────────────────────────────────
create extension if not exists pg_cron;

select cron.schedule(
  'well-poop-stats-cleanup',
  '0 19 * * *',  -- 19:00 UTC = 03:00 HKT daily
  $$delete from public.well_poop_stats_events
    where day < (current_date - interval '90 days')::date$$
);

-- ─────────────────────────────────────────────────────────────
-- 4c. Daily stats summaries (Kwan, 2026-12-11): raw events are
-- kept 14 days; each finished day is compressed into one summary
-- row kept forever, so long-term trends survive on the free tier.
-- Player saves are never touched by any of this.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.well_poop_stats_daily (
  day date primary key,
  devices int not null default 0,
  starts int not null default 0,
  completes int not null default 0,
  avg_score int,
  pass_count int not null default 0,
  modes jsonb not null default '{}'::jsonb,
  chapters jsonb not null default '{}'::jsonb,
  ranks jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.well_poop_stats_daily enable row level security;

grant select on table public.well_poop_stats_daily to anon, authenticated;

drop policy if exists "Anyone can read daily stats" on public.well_poop_stats_daily;
create policy "Anyone can read daily stats"
  on public.well_poop_stats_daily
  for select
  to anon, authenticated
  using (true);

-- Aggregate every finished HKT day into the summary table (idempotent).
select cron.schedule(
  'well-poop-stats-daily-aggregate',
  '0 19 * * *',  -- 19:00 UTC = 03:00 HKT
  $$insert into public.well_poop_stats_daily
      (day, devices, starts, completes, avg_score, pass_count, modes, chapters, ranks, updated_at)
    select
      e.day,
      count(distinct e.device_key),
      count(*) filter (where e.event_type = 'round_start'),
      count(*) filter (where e.event_type = 'round_complete'),
      round(avg(e.score) filter (where e.event_type = 'round_complete'))::int,
      count(*) filter (where e.event_type = 'round_complete' and e.score >= 1350),
      coalesce((select jsonb_object_agg(m.mode, m.c) from
        (select mode, count(*) c from public.well_poop_stats_events
         where day = e.day and event_type = 'round_start' and mode is not null
         group by mode) m), '{}'::jsonb),
      coalesce((select jsonb_object_agg(ch.chapter::text, ch.c) from
        (select chapter, count(*) c from public.well_poop_stats_events
         where day = e.day and event_type = 'round_start' and chapter is not null
         group by chapter) ch), '{}'::jsonb),
      coalesce((select jsonb_object_agg(r.rank, r.c) from
        (select rank, count(*) c from public.well_poop_stats_events
         where day = e.day and event_type = 'round_complete' and rank is not null
         group by rank) r), '{}'::jsonb),
      now()
    from public.well_poop_stats_events e
    where e.day < (now() at time zone 'Asia/Hong_Kong')::date
    group by e.day
    on conflict (day) do update set
      devices = excluded.devices,
      starts = excluded.starts,
      completes = excluded.completes,
      avg_score = excluded.avg_score,
      pass_count = excluded.pass_count,
      modes = excluded.modes,
      chapters = excluded.chapters,
      ranks = excluded.ranks,
      updated_at = now()$$
);

-- Replace the 90-day cleanup with a 14-day raw retention cleanup.
select cron.unschedule('well-poop-stats-cleanup');

select cron.schedule(
  'well-poop-stats-cleanup-14d',
  '10 19 * * *',  -- 19:10 UTC = 03:10 HKT, after aggregation
  $$delete from public.well_poop_stats_events
    where day < ((now() at time zone 'Asia/Hong_Kong')::date - interval '14 days')::date$$
);

-- ─────────────────────────────────────────────────────────────
-- 5. Share-link retention (Kwan, 2026-12-11): each share row stores
-- a ~150KB OG preview image, so /c/ short links expire after
-- 30 days. The offline /p/ links keep working forever. Player
-- saves are never touched.
-- ─────────────────────────────────────────────────────────────
select cron.schedule(
  'well-poop-shares-cleanup-30d',
  '20 19 * * *',  -- 19:20 UTC = 03:20 HKT daily
  $$delete from public.well_poop_shares
    where created_at < now() - interval '30 days'$$
);

-- ─────────────────────────────────────────────────────────────
-- 6. Share payload hardening (security fix, 2026-12-11):
-- anonymous inserts may only carry the exact fields the game
-- itself writes. Any unexpected key (e.g. a crafted badgeLabel
-- for stored XSS via /c/ links) is rejected at the database,
-- and the OG image size is capped. Run once in SQL Editor.
-- ─────────────────────────────────────────────────────────────
create or replace function public.well_poop_shares_validate()
returns trigger
language plpgsql
as $$
declare
  allowed_keys text[] := array[
    'stoolId','toiletId','waterDepth','targetGrams','parTime','timeLimit',
    'score','rank','elapsed','volPct','splashHits','ripCount','badgeId',
    'challengerName','dateKey',
    'by','totalScore','completedCount','overallRank','count','total','titleId'
  ];
  k text;
begin
  if new.kind not in ('challenge','story','collection','title') then
    raise exception 'invalid share kind';
  end if;
  if new.payload is null or jsonb_typeof(new.payload) <> 'object' then
    raise exception 'payload must be a JSON object';
  end if;
  for k in select jsonb_object_keys(new.payload) loop
    if not (k = any (allowed_keys)) then
      raise exception 'unexpected payload key: %', k;
    end if;
  end loop;
  if length(coalesce(new.payload->>'challengerName','')) > 24
     or length(coalesce(new.payload->>'by','')) > 24
     or length(coalesce(new.payload->>'badgeId','')) > 32
     or length(coalesce(new.payload->>'titleId','')) > 32 then
    raise exception 'payload text field too long';
  end if;
  if new.og_image_b64 is not null and length(new.og_image_b64) > 400000 then
    raise exception 'og image too large';
  end if;
  return new;
end;
$$;

drop trigger if exists well_poop_shares_validate_trg on public.well_poop_shares;
create trigger well_poop_shares_validate_trg
  before insert or update on public.well_poop_shares
  for each row execute function public.well_poop_shares_validate();

-- ─────────────────────────────────────────────────────────────
-- 7. Daily challenge leaderboard (Kwan, 2026-12-11): top 10 by
-- score per HKT day, showing only display name + score. One row
-- per player per day; only the best score is kept. Run once in
-- SQL Editor.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.well_poop_daily_leaderboard (
  day date not null,
  player_key text not null check (char_length(player_key) between 3 and 80),
  name text not null check (char_length(name) between 1 and 12),
  score integer not null check (score between -2000 and 5000),
  rank text not null check (rank in ('S+','S','A','B','C','D','F')),
  breakdown jsonb check (breakdown is null or (jsonb_typeof(breakdown) = 'object' and pg_column_size(breakdown) <= 4096)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (day, player_key)
);
alter table public.well_poop_daily_leaderboard
  add column if not exists breakdown jsonb check (breakdown is null or (jsonb_typeof(breakdown) = 'object' and pg_column_size(breakdown) <= 4096));
create index if not exists well_poop_daily_lb_day_score_idx
  on public.well_poop_daily_leaderboard (day, score desc);

grant select, insert, update on public.well_poop_daily_leaderboard to anon;
grant select, insert, update on public.well_poop_daily_leaderboard to authenticated;

alter table public.well_poop_daily_leaderboard enable row level security;
drop policy if exists "anon read leaderboard" on public.well_poop_daily_leaderboard;
create policy "anon read leaderboard" on public.well_poop_daily_leaderboard
  for select to anon using (true);
drop policy if exists "anon insert leaderboard" on public.well_poop_daily_leaderboard;
create policy "anon insert leaderboard" on public.well_poop_daily_leaderboard
  for insert to anon with check (true);
drop policy if exists "anon update leaderboard" on public.well_poop_daily_leaderboard;
create policy "anon update leaderboard" on public.well_poop_daily_leaderboard
  for update to anon using (true) with check (true);

-- Only today / yesterday (HKT) may be written; keep the best score & breakdown per day.
create or replace function public.well_poop_daily_lb_guard()
returns trigger
language plpgsql
as $$
declare
  hkt_today date := (now() at time zone 'Asia/Hong_Kong')::date;
begin
  if new.day < hkt_today - 1 or new.day > hkt_today then
    raise exception 'leaderboard day out of range';
  end if;
  new.name := left(trim(new.name), 12);
  if tg_op = 'UPDATE' then
    if new.score < old.score then
      new.score := old.score;
      new.rank := old.rank;
      new.breakdown := old.breakdown;
    elsif new.score = old.score then
      new.score := old.score;
      new.rank := old.rank;
      if old.breakdown is not null or new.breakdown is null then
        new.breakdown := old.breakdown;
      end if;
    end if;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists well_poop_daily_lb_guard_trg on public.well_poop_daily_leaderboard;
create trigger well_poop_daily_lb_guard_trg
  before insert or update on public.well_poop_daily_leaderboard
  for each row execute function public.well_poop_daily_lb_guard();

-- ============================================================================
-- 8. Story Mode Chapter High-Score Leaderboard (每章高分排行榜 Top 10)
--    One row per (chapter, player_key); keeps highest total_score + stage_scores.
-- ============================================================================
create table if not exists public.well_poop_chapter_leaderboard (
  chapter integer not null check (chapter >= 1 and chapter <= 99),
  player_key text not null check (char_length(player_key) between 3 and 80),
  name text not null check (char_length(name) between 1 and 12),
  total_score integer not null check (total_score between 0 and 100000),
  completed_count integer not null default 0 check (completed_count between 0 and 50),
  rank text not null default 'C' check (rank in ('S+','S','A','B','C','D','F')),
  stage_scores jsonb check (stage_scores is null or (jsonb_typeof(stage_scores) = 'object' and pg_column_size(stage_scores) <= 4096)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (chapter, player_key)
);
create index if not exists well_poop_chapter_lb_ch_score_idx
  on public.well_poop_chapter_leaderboard (chapter, total_score desc, created_at asc);

grant select, insert, update on public.well_poop_chapter_leaderboard to anon;
grant select, insert, update on public.well_poop_chapter_leaderboard to authenticated;

alter table public.well_poop_chapter_leaderboard enable row level security;
drop policy if exists "anon read chapter leaderboard" on public.well_poop_chapter_leaderboard;
create policy "anon read chapter leaderboard" on public.well_poop_chapter_leaderboard
  for select to anon, authenticated using (true);
drop policy if exists "anon insert chapter leaderboard" on public.well_poop_chapter_leaderboard;
create policy "anon insert chapter leaderboard" on public.well_poop_chapter_leaderboard
  for insert to anon, authenticated with check (true);
drop policy if exists "anon update chapter leaderboard" on public.well_poop_chapter_leaderboard;
create policy "anon update chapter leaderboard" on public.well_poop_chapter_leaderboard
  for update to anon, authenticated using (true) with check (true);

create or replace function public.well_poop_chapter_lb_guard()
returns trigger
language plpgsql
as $$
begin
  new.name := left(trim(new.name), 12);
  if tg_op = 'UPDATE' then
    if new.total_score < old.total_score then
      new.total_score := old.total_score;
      new.completed_count := old.completed_count;
      new.rank := old.rank;
      new.stage_scores := old.stage_scores;
    elsif new.total_score = old.total_score then
      new.total_score := old.total_score;
      new.completed_count := greatest(old.completed_count, new.completed_count);
      new.rank := old.rank;
      if old.stage_scores is not null or new.stage_scores is null then
        new.stage_scores := old.stage_scores;
      end if;
    end if;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists well_poop_chapter_lb_guard_trg on public.well_poop_chapter_leaderboard;
create trigger well_poop_chapter_lb_guard_trg
  before insert or update on public.well_poop_chapter_leaderboard
  for each row execute function public.well_poop_chapter_lb_guard();

