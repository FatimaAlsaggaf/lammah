-- Lammah: DRAFT schema for a new independent Supabase project only.
-- DO NOT run on WASLA/WASLA-EU. Not deployed. No real CXA member data.
create extension if not exists pgcrypto;
create table if not exists public.membership_plans (
  slug text primary key,
  name_ar text not null,
  annual_price_sar numeric(12,2) check (annual_price_sar >= 0),
  benefits jsonb not null default '[]'::jsonb,
  source_url text not null,
  reviewed_at date,
  published boolean not null default false
);
create table if not exists public.knowledge_articles (
  id text primary key,
  title text not null,
  answer text not null,
  tags text[] not null default '{}',
  source_title text not null,
  source_url text not null,
  reviewed_at date,
  published boolean not null default false
);
create table if not exists public.member_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  membership_tier text,
  external_member_id text unique,
  membership_status text,
  last_verified_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.member_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member_profiles(user_id) on delete cascade,
  category text not null,
  title text not null,
  description text,
  topics jsonb not null default '[]'::jsonb,
  progress_percent integer not null default 0 check(progress_percent between 0 and 100),
  created_at timestamptz not null default now()
);
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  external_event_id text unique,
  title text not null,
  description text,
  starts_at timestamptz,
  registration_url text,
  is_published boolean not null default false,
  source_url text
);
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member_profiles(user_id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id),
  status text not null default 'requested' check(status in ('requested','confirmed','cancelled')),
  created_at timestamptz not null default now(),
  unique(user_id,opportunity_id)
);
create table if not exists public.renewal_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member_profiles(user_id) on delete cascade,
  satisfaction_score integer check(satisfaction_score between 1 and 5),
  renewal_intent text,
  comment text,
  submitted_at timestamptz not null default now()
);
-- Every exposed table has RLS. Public information is readable only after publication.
alter table public.membership_plans enable row level security;
alter table public.knowledge_articles enable row level security;
alter table public.member_profiles enable row level security;
alter table public.member_goals enable row level security;
alter table public.opportunities enable row level security;
alter table public.registrations enable row level security;
alter table public.renewal_feedback enable row level security;
create policy "Read published membership plans" on public.membership_plans
 for select to anon, authenticated using (published=true);
create policy "Read published knowledge" on public.knowledge_articles
 for select to anon, authenticated using (published=true);
create policy "Read published opportunities" on public.opportunities
 for select to anon, authenticated using (is_published=true);
create policy "Read own member profile" on public.member_profiles
 for select to authenticated using ((select auth.uid())=user_id);
create policy "Read own goals" on public.member_goals
 for select to authenticated using ((select auth.uid())=user_id);
create policy "Insert own goals" on public.member_goals
 for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Update own goals" on public.member_goals
 for update to authenticated using ((select auth.uid())=user_id)
 with check ((select auth.uid())=user_id);
create policy "Delete own goals" on public.member_goals
 for delete to authenticated using ((select auth.uid())=user_id);
create policy "Read own registrations" on public.registrations
 for select to authenticated using ((select auth.uid())=user_id);
create policy "Request own registration" on public.registrations
 for insert to authenticated with check ((select auth.uid())=user_id and status='requested');
create policy "Read own renewal feedback" on public.renewal_feedback
 for select to authenticated using ((select auth.uid())=user_id);
create policy "Submit own renewal feedback" on public.renewal_feedback
 for insert to authenticated with check ((select auth.uid())=user_id);
-- No policies authorize clients to verify attendance, accept payments,
-- update member status, change official knowledge, or administer other members.
-- Implement verified administrative server APIs before those actions.
