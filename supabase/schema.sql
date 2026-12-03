-- FarmGrid Supabase PostgreSQL Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor

create table if not exists public.profiles (
  role text primary key check (role in ('farmer', 'owner', 'admin')),
  name text not null,
  age integer not null default 35,
  phone text not null default '',
  email text not null default '',
  location text not null default '',
  extra text not null default '',
  avatar text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.equipment (
  id text primary key,
  name text not null,
  category text not null,
  category_label text not null,
  specs text not null default '',
  horsepower text not null default '',
  fuel_or_drive text not null default 'Diesel',
  distance_km numeric not null default 4.0,
  price_per_hour integer not null default 850,
  rating numeric not null default 5.0,
  reviews integer not null default 1,
  owner text not null,
  owner_village text not null default '',
  status text not null default 'Available',
  image text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id text primary key,
  farmer_name text not null,
  equipment_name text not null,
  image text not null default '',
  date_label text not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

create table if not exists public.app_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security with permissive demo policies
-- (Tighten these with auth.uid() when enabling Supabase Auth in production)
alter table public.profiles enable row level security;
alter table public.equipment enable row level security;
alter table public.bookings enable row level security;
alter table public.app_state enable row level security;

drop policy if exists "Allow public read/write profiles" on public.profiles;
create policy "Allow public read/write profiles" on public.profiles
  for all using (true) with check (true);

drop policy if exists "Allow public read/write equipment" on public.equipment;
create policy "Allow public read/write equipment" on public.equipment
  for all using (true) with check (true);

drop policy if exists "Allow public read/write bookings" on public.bookings;
create policy "Allow public read/write bookings" on public.bookings
  for all using (true) with check (true);

drop policy if exists "Allow public read/write app_state" on public.app_state;
create policy "Allow public read/write app_state" on public.app_state
  for all using (true) with check (true);

