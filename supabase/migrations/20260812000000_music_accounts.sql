create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  constraint username_length check (char_length(username) between 2 and 32)
);

create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username));

create table if not exists public.favorite_tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id text not null,
  track jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, track_id)
);

create table if not exists public.recognition_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id text not null,
  track jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.favorite_tracks enable row level security;
alter table public.recognition_history enable row level security;

create policy "read own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "insert own profile" on public.profiles for insert with check (auth.uid() = user_id);
create policy "update own profile" on public.profiles for update using (auth.uid() = user_id);

create policy "read own favorites" on public.favorite_tracks for select using (auth.uid() = user_id);
create policy "insert own favorites" on public.favorite_tracks for insert with check (auth.uid() = user_id);
create policy "delete own favorites" on public.favorite_tracks for delete using (auth.uid() = user_id);

create policy "read own history" on public.recognition_history for select using (auth.uid() = user_id);
create policy "insert own history" on public.recognition_history for insert with check (auth.uid() = user_id);
create policy "delete own history" on public.recognition_history for delete using (auth.uid() = user_id);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id, username)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

