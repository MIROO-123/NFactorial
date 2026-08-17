create table if not exists public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  query text not null,
  created_at timestamptz not null default now(),
  constraint search_query_length check (char_length(query) between 1 and 120)
);

alter table public.search_history enable row level security;

create policy "read own search history" on public.search_history
  for select using (auth.uid() = user_id);

create policy "insert own search history" on public.search_history
  for insert with check (auth.uid() = user_id);

create policy "delete own search history" on public.search_history
  for delete using (auth.uid() = user_id);

create index if not exists search_history_user_created_idx
  on public.search_history (user_id, created_at desc);
