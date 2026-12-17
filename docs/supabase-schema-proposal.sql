-- Lammah: preliminary schema for a dedicated PostgreSQL environment.
-- Deployment status: proposed; synthetic data only.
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

-- Extended workflow design: server-mediated guest and communications records.
alter table public.opportunities add column if not exists guest_access boolean not null default false;
alter table public.member_profiles add column if not exists renewal_date date;
alter table public.member_profiles add column if not exists leaderboard_opt_in boolean not null default false;

create table if not exists public.guest_registrations (
 id uuid primary key default gen_random_uuid(),
 opportunity_id uuid not null references public.opportunities(id),
 guest_user_id uuid not null references auth.users(id),
 display_name text not null,
 attendance_verified_at timestamptz,
 created_at timestamptz not null default now(),
 unique(opportunity_id,guest_user_id)
);
create table if not exists public.guest_feedback (
 registration_id uuid primary key references public.guest_registrations(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),
 feedback text,
 membership_interest boolean not null default false,
 updated_at timestamptz not null default now()
);
create table if not exists public.guest_contact_preferences (
 registration_id uuid primary key references public.guest_registrations(id) on delete cascade,
 channel text not null check(channel in ('email','phone')),
 contact_value text not null,
 consent_granted_at timestamptz not null,
 consent_withdrawn_at timestamptz,
 purpose text not null default 'membership_and_opportunities'
);
create table if not exists public.social_posts (
 id uuid primary key default gen_random_uuid(),
 opportunity_id uuid not null references public.opportunities(id),
 content text not null check(length(content) between 1 and 3000),
 status text not null default 'draft' check(status in ('draft','scheduled','publishing','published','cancelled','failed')),
 scheduled_at timestamptz,
 approved_by uuid references auth.users(id),
 approved_at timestamptz,
 external_post_id text unique,
 published_at timestamptz,
 updated_at timestamptz not null default now(),
 check(status not in ('scheduled','publishing','published') or (scheduled_at is not null and approved_at is not null and approved_by is not null)),
 check(status <> 'published' or (external_post_id is not null and published_at is not null))
);
create table if not exists public.sticky_notes (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.member_profiles(user_id) on delete cascade,
 type text not null check(type in ('liked','suggest','issue')),
 topic text not null,
 content text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.point_transactions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.member_profiles(user_id),
 rule_key text not null,
 activity_ref text not null,
 points integer not null check(points >= 0),
 created_at timestamptz not null default now(),
 unique(user_id,rule_key,activity_ref)
);
create table if not exists public.initiative_proposals (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text not null,
 topic text not null,
 status text not null default 'new' check(status in ('new','under_review','approved','rejected')),
 created_at timestamptz not null default now(),
 published_opportunity_id uuid references public.opportunities(id)
);
alter table public.guest_registrations enable row level security;
alter table public.guest_feedback enable row level security;
alter table public.guest_contact_preferences enable row level security;
alter table public.social_posts enable row level security;
alter table public.sticky_notes enable row level security;
alter table public.point_transactions enable row level security;
alter table public.initiative_proposals enable row level security;
-- Sensitive workflow tables are inaccessible to browser roles pending implementation
-- of authenticated server commands, verified attendance, consent and administrator approval.
revoke all on public.guest_registrations,public.guest_feedback,public.guest_contact_preferences,public.social_posts,public.initiative_proposals from anon,authenticated;
revoke all on public.point_transactions,public.sticky_notes from anon,authenticated;
grant select on public.point_transactions to authenticated;
grant select,insert on public.sticky_notes to authenticated;
create policy "Read own points" on public.point_transactions for select to authenticated using ((select auth.uid())=user_id);
create policy "Read own notes" on public.sticky_notes for select to authenticated using ((select auth.uid())=user_id);
create policy "Submit own notes" on public.sticky_notes for insert to authenticated with check ((select auth.uid())=user_id);
