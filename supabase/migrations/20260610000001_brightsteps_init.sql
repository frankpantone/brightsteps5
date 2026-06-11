-- BrightSteps initial schema
-- Drops empty tables left over from an earlier prototype, then creates the
-- BrightSteps schema with Row Level Security and explicit Data API grants.

-- ---------------------------------------------------------------------------
-- Clean up earlier prototype tables (verified empty before this migration)
-- ---------------------------------------------------------------------------
drop table if exists
  public.intake_notifications,
  public.intake_audit_log,
  public.preauthorization_requests,
  public.intake_documents,
  public.intake_assessments,
  public.intake_sessions,
  public.intake_forms,
  public.checkins,
  public.journal_entries,
  public.posts,
  public.donations,
  public.saved_resources,
  public.recovery_plans,
  public.chat_messages,
  public.chat_sessions,
  public.safety_flags,
  public.resources,
  public.profiles
cascade;

drop function if exists public.handle_new_user() cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.is_admin(uuid) cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.update_updated_at_column() cascade;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  first_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  zip_code text,
  city text,
  state text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Admin check used by policies. SECURITY DEFINER so it can read profiles
-- without recursing into the profiles RLS policies; it only ever reports on
-- the calling user (auth.uid()), so authenticated execution is safe.
create function public.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create policy "Users can view their own profile, admins all"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or public.is_admin());

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Column-level grants prevent users from escalating their own role.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (email, first_name, zip_code, city, state)
  on table public.profiles to authenticated;

-- Create a profile row whenever a new auth user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, first_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'first_name');
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- intake_forms
-- ---------------------------------------------------------------------------
create table public.intake_forms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  help_type text,
  substance_type text,
  urgency text,
  insurance_type text,
  transportation_need text,
  notes text,
  created_at timestamptz not null default now()
);

create index intake_forms_user_id_idx on public.intake_forms (user_id);

alter table public.intake_forms enable row level security;

create policy "Users can view their own intake forms, admins all"
  on public.intake_forms for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

create policy "Users can create their own intake forms"
  on public.intake_forms for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on table public.intake_forms from anon, authenticated;
grant select, insert on table public.intake_forms to authenticated;

-- ---------------------------------------------------------------------------
-- resources (public catalog, admin-managed)
-- ---------------------------------------------------------------------------
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in
    ('detox', 'inpatient', 'outpatient', 'mat', 'meeting', 'crisis')),
  address text,
  city text,
  state text,
  zip_code text,
  phone text,
  website text,
  accepts_medicaid boolean not null default false,
  accepts_medicare boolean not null default false,
  accepts_private_insurance boolean not null default false,
  low_cost boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create index resources_state_idx on public.resources (state);
create index resources_type_idx on public.resources (type);

alter table public.resources enable row level security;

create policy "Anyone can browse resources"
  on public.resources for select
  to anon, authenticated
  using (true);

create policy "Admins can insert resources"
  on public.resources for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update resources"
  on public.resources for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete resources"
  on public.resources for delete
  to authenticated
  using (public.is_admin());

revoke all on table public.resources from anon, authenticated;
grant select on table public.resources to anon, authenticated;
grant insert, update, delete on table public.resources to authenticated;

-- ---------------------------------------------------------------------------
-- saved_resources
-- ---------------------------------------------------------------------------
create table public.saved_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create index saved_resources_user_id_idx on public.saved_resources (user_id);
create index saved_resources_resource_id_idx on public.saved_resources (resource_id);

alter table public.saved_resources enable row level security;

create policy "Users can view their own saved resources"
  on public.saved_resources for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save resources"
  on public.saved_resources for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can unsave resources"
  on public.saved_resources for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.saved_resources from anon, authenticated;
grant select, insert, delete on table public.saved_resources to authenticated;

-- ---------------------------------------------------------------------------
-- recovery_plans
-- ---------------------------------------------------------------------------
create table public.recovery_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text,
  plan_json jsonb,
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index recovery_plans_user_id_idx on public.recovery_plans (user_id);

alter table public.recovery_plans enable row level security;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger recovery_plans_set_updated_at
  before update on public.recovery_plans
  for each row execute function public.set_updated_at();

create policy "Users can view their own plans, admins all"
  on public.recovery_plans for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

create policy "Users can create their own plans"
  on public.recovery_plans for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own plans"
  on public.recovery_plans for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own plans"
  on public.recovery_plans for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.recovery_plans from anon, authenticated;
grant select, insert, update, delete on table public.recovery_plans to authenticated;

-- ---------------------------------------------------------------------------
-- chat_sessions / chat_messages
-- ---------------------------------------------------------------------------
create table public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  agent text not null check (agent in ('kai', 'nia')),
  created_at timestamptz not null default now()
);

create index chat_sessions_user_id_idx on public.chat_sessions (user_id);

alter table public.chat_sessions enable row level security;

create policy "Users can view their own chat sessions, admins all"
  on public.chat_sessions for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

create policy "Users can create their own chat sessions"
  on public.chat_sessions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on table public.chat_sessions from anon, authenticated;
grant select, insert on table public.chat_sessions to authenticated;

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create index chat_messages_session_id_idx on public.chat_messages (session_id);

alter table public.chat_messages enable row level security;

create policy "Users can view messages in their sessions, admins all"
  on public.chat_messages for select
  to authenticated
  using (
    exists (
      select 1 from public.chat_sessions s
      where s.id = session_id and s.user_id = (select auth.uid())
    )
    or public.is_admin()
  );

create policy "Users can add messages to their sessions"
  on public.chat_messages for insert
  to authenticated
  with check (
    exists (
      select 1 from public.chat_sessions s
      where s.id = session_id and s.user_id = (select auth.uid())
    )
  );

revoke all on table public.chat_messages from anon, authenticated;
grant select, insert on table public.chat_messages to authenticated;

-- ---------------------------------------------------------------------------
-- safety_flags (written when crisis language is detected; admin review only)
-- ---------------------------------------------------------------------------
create table public.safety_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  session_id uuid references public.chat_sessions (id) on delete set null,
  flag_type text,
  message text,
  severity text check (severity in ('low', 'medium', 'high', 'critical')),
  created_at timestamptz not null default now()
);

create index safety_flags_user_id_idx on public.safety_flags (user_id);

alter table public.safety_flags enable row level security;

create policy "Users can create their own safety flags"
  on public.safety_flags for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Admins can view safety flags"
  on public.safety_flags for select
  to authenticated
  using (public.is_admin());

revoke all on table public.safety_flags from anon, authenticated;
grant select, insert on table public.safety_flags to authenticated;
