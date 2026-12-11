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
  event_type text not null check (event_type in ('session_start', 'round_start', 'round_complete')),
  mode text check (mode is null or mode in ('daily', 'random', 'campaign', 'custom', 'challenge')),
  chapter smallint check (chapter is null or chapter between 1 and 10),
  score integer check (score is null or score between -10000 and 100000),
  rank text check (rank is null or rank in ('F', 'D', 'C', 'B', 'A', 'S', 'S+')),
  splash_hits smallint check (splash_hits is null or splash_hits between 0 and 99),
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
