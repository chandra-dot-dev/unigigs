-- ============================================================
-- UniGigs Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable the pgcrypto extension for UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null check (role in ('student', 'client')),
  university  text,
  bio         text,
  skills      text[],
  avatar_url  text,
  website     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- ============================================================
-- GIGS
-- ============================================================
create table if not exists public.gigs (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.profiles(id) on delete cascade,
  title           text not null,
  description     text not null,
  category        text not null check (category in (
                    'web_dev','design','writing','video',
                    'marketing','data','tutoring','other'
                  )),
  budget          numeric(10,2) not null check (budget > 0),
  deadline        date,
  status          text not null default 'open' check (status in (
                    'open','in_progress','completed','cancelled'
                  )),
  skills_required text[],
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- RLS
alter table public.gigs enable row level security;

create policy "Gigs are viewable by everyone"
  on public.gigs for select using (true);

create policy "Clients can insert gigs"
  on public.gigs for insert with check (auth.uid() = client_id);

create policy "Clients can update their own gigs"
  on public.gigs for update using (auth.uid() = client_id);

create policy "Clients can delete their own gigs"
  on public.gigs for delete using (auth.uid() = client_id);

-- ============================================================
-- APPLICATIONS
-- ============================================================
create table if not exists public.applications (
  id           uuid primary key default gen_random_uuid(),
  gig_id       uuid not null references public.gigs(id) on delete cascade,
  student_id   uuid not null references public.profiles(id) on delete cascade,
  cover_letter text not null,
  status       text not null default 'pending' check (status in ('pending','accepted','rejected')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (gig_id, student_id)
);

-- RLS
alter table public.applications enable row level security;

create policy "Students can view their own applications"
  on public.applications for select
  using (auth.uid() = student_id);

create policy "Gig owners can view applications for their gigs"
  on public.applications for select
  using (
    exists (
      select 1 from public.gigs
      where gigs.id = applications.gig_id
        and gigs.client_id = auth.uid()
    )
  );

create policy "Students can insert applications"
  on public.applications for insert
  with check (auth.uid() = student_id);

create policy "Gig owners can update application status"
  on public.applications for update
  using (
    exists (
      select 1 from public.gigs
      where gigs.id = applications.gig_id
        and gigs.client_id = auth.uid()
    )
  );

-- ============================================================
-- MESSAGES
-- ============================================================
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  sender_id   uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content     text not null,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);

-- RLS
alter table public.messages enable row level security;

create policy "Users can view their own messages"
  on public.messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can send messages"
  on public.messages for insert
  with check (auth.uid() = sender_id);

create policy "Receivers can mark messages as read"
  on public.messages for update
  using (auth.uid() = receiver_id);

-- ============================================================
-- REVIEWS
-- ============================================================
create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  reviewer_id  uuid not null references public.profiles(id) on delete cascade,
  reviewee_id  uuid not null references public.profiles(id) on delete cascade,
  gig_id       uuid not null references public.gigs(id) on delete cascade,
  rating       smallint not null check (rating between 1 and 5),
  comment      text,
  created_at   timestamptz not null default now(),
  unique (reviewer_id, gig_id)
);

-- RLS
alter table public.reviews enable row level security;

create policy "Reviews are viewable by everyone"
  on public.reviews for select using (true);

create policy "Users can insert their own reviews"
  on public.reviews for insert with check (auth.uid() = reviewer_id);

-- ============================================================
-- Enable Realtime for messages
-- ============================================================
alter publication supabase_realtime add table public.messages;

-- ============================================================
-- Trigger: auto-update updated_at on row change
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger gigs_updated_at
  before update on public.gigs
  for each row execute function public.set_updated_at();

create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();
