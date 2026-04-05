-- Trip Planner MVP - Supabase Schema
-- Run this in Supabase Dashboard > SQL Editor

-- ============================================================
-- TABLES
-- ============================================================

create table if not exists public.trips (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users on delete cascade,
  destination   text not null,
  budget        numeric not null default 5000,
  days          integer not null default 7,
  start_date    date,
  end_date      date,
  num_travelers integer not null default 2,
  traveler_type text not null default 'couple',
  age_range     text not null default '25-35',
  interests     text[] default '{}',
  is_public     boolean not null default true,
  trip_data     jsonb,
  created_at    timestamptz not null default now()
);

create table if not exists public.itinerary_days (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid references public.trips on delete cascade,
  day_number  integer not null,
  plan_json   jsonb
);

create table if not exists public.saved_flights (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid references public.trips on delete cascade,
  flight_data jsonb
);

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists trips_user_id_idx on public.trips(user_id);
create index if not exists trips_is_public_idx on public.trips(is_public);
create index if not exists itinerary_days_trip_id_idx on public.itinerary_days(trip_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.trips enable row level security;
alter table public.itinerary_days enable row level security;
alter table public.saved_flights enable row level security;

-- trips: owner can do anything
create policy "Users can manage their own trips"
  on public.trips
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- trips: anyone can read public trips
create policy "Anyone can read public trips"
  on public.trips
  for select
  using (is_public = true);

-- itinerary_days: owner via trip
create policy "Users can manage their trip days"
  on public.itinerary_days
  for all
  using (
    exists (
      select 1 from public.trips
      where trips.id = itinerary_days.trip_id
        and trips.user_id = auth.uid()
    )
  );

-- itinerary_days: readable if trip is public
create policy "Anyone can read public trip days"
  on public.itinerary_days
  for select
  using (
    exists (
      select 1 from public.trips
      where trips.id = itinerary_days.trip_id
        and trips.is_public = true
    )
  );

-- saved_flights: same pattern
create policy "Users can manage their saved flights"
  on public.saved_flights
  for all
  using (
    exists (
      select 1 from public.trips
      where trips.id = saved_flights.trip_id
        and trips.user_id = auth.uid()
    )
  );

create policy "Anyone can read public trip flights"
  on public.saved_flights
  for select
  using (
    exists (
      select 1 from public.trips
      where trips.id = saved_flights.trip_id
        and trips.is_public = true
    )
  );
