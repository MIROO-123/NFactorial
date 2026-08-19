create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  constraint playlist_name_length check (char_length(name) between 1 and 60)
);

create table if not exists public.playlist_tracks (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id text not null,
  track jsonb not null,
  created_at timestamptz not null default now(),
  unique (playlist_id, track_id)
);

create table if not exists public.listening_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id text not null,
  track jsonb not null,
  played_at timestamptz not null default now(),
  unique (user_id, track_id)
);

alter table public.playlists enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.listening_history enable row level security;

create policy "manage own playlists" on public.playlists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "manage own playlist tracks" on public.playlist_tracks
  for all
  using (
    auth.uid() = user_id
    and exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid())
  );

create policy "manage own listening history" on public.listening_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists playlists_user_created_idx
  on public.playlists (user_id, created_at desc);

create index if not exists playlist_tracks_playlist_created_idx
  on public.playlist_tracks (playlist_id, created_at desc);

create index if not exists listening_history_user_played_idx
  on public.listening_history (user_id, played_at desc);
