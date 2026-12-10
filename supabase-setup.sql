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
