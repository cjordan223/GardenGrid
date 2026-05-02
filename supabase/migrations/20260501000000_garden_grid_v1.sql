create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.gardens (
  id uuid primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null,
  zoom_level integer not null,
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.beds (
  id uuid primary key,
  garden_id uuid not null references public.gardens (id) on delete cascade,
  x integer not null,
  y integer not null,
  w integer not null,
  h integer not null,
  title text not null default '',
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_crops (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  plants_per_sq integer not null,
  days_to_maturity integer not null,
  harvest_window_days integer not null,
  watering_interval_days integer not null,
  fertilizing_interval_days integer not null,
  lifecycle text not null check (lifecycle in ('annual', 'perennial')),
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plantings (
  id uuid primary key,
  bed_id uuid not null references public.beds (id) on delete cascade,
  sx integer not null,
  sy integer not null,
  source_crop_id uuid references public.user_crops (id) on delete set null,
  crop_name text not null,
  plants_per_sq integer not null,
  plant_date date not null,
  days_to_harvest integer not null,
  harvest_duration integer not null,
  yield_per_plant numeric not null default 0,
  note text not null default '',
  sequence_index integer not null,
  parent_planting_id uuid references public.plantings (id) on delete set null
);

create table if not exists public.log_entries (
  id uuid primary key,
  planting_id uuid not null references public.plantings (id) on delete cascade,
  kind text not null check (kind in ('planted', 'harvested', 'watered', 'fertilized', 'note')),
  occurred_on date not null,
  note text not null default ''
);

create index if not exists beds_garden_id_idx on public.beds (garden_id);
create index if not exists user_crops_user_id_idx on public.user_crops (user_id);
create index if not exists plantings_bed_id_idx on public.plantings (bed_id);
create index if not exists log_entries_planting_id_idx on public.log_entries (planting_id);

alter table public.profiles enable row level security;
alter table public.gardens enable row level security;
alter table public.beds enable row level security;
alter table public.user_crops enable row level security;
alter table public.plantings enable row level security;
alter table public.log_entries enable row level security;

create policy "profiles_select_own" on public.profiles
for select to authenticated
using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "gardens_rw_own" on public.gardens
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "beds_rw_own_garden" on public.beds
for all to authenticated
using (
  exists (
    select 1
    from public.gardens
    where gardens.id = beds.garden_id
      and gardens.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.gardens
    where gardens.id = beds.garden_id
      and gardens.user_id = (select auth.uid())
  )
);

create policy "user_crops_rw_own" on public.user_crops
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "plantings_rw_own_garden" on public.plantings
for all to authenticated
using (
  exists (
    select 1
    from public.beds
    join public.gardens on gardens.id = beds.garden_id
    where beds.id = plantings.bed_id
      and gardens.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.beds
    join public.gardens on gardens.id = beds.garden_id
    where beds.id = plantings.bed_id
      and gardens.user_id = (select auth.uid())
  )
);

create policy "log_entries_rw_own_garden" on public.log_entries
for all to authenticated
using (
  exists (
    select 1
    from public.plantings
    join public.beds on beds.id = plantings.bed_id
    join public.gardens on gardens.id = beds.garden_id
    where plantings.id = log_entries.planting_id
      and gardens.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.plantings
    join public.beds on beds.id = plantings.bed_id
    join public.gardens on gardens.id = beds.garden_id
    where plantings.id = log_entries.planting_id
      and gardens.user_id = (select auth.uid())
  )
);
