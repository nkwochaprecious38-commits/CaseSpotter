-- CaseSpotter schema. All objects are prefixed cs_ so they can share a project safely.
create table public.cs_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 120),
  firm_name text not null default '' check (length(firm_name) <= 160),
  created_at timestamptz not null default now()
);

create table public.cs_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','starter','professional','firm')),
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  updated_at timestamptz not null default now()
);
create index on public.cs_subscriptions (stripe_subscription_id);

create table public.cs_matters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  practice_area text not null,
  defendant text not null default '',
  summary text not null default '',
  analysis jsonb,
  stage text not null default 'discovered'
    check (stage in ('discovered','investigating','intake','filed','settlement','closed')),
  class_size integer not null default 0 check (class_size >= 0),
  damages_per_member_cents bigint not null default 0 check (damages_per_member_cents >= 0),
  win_probability_pct integer not null default 0 check (win_probability_pct between 0 and 100),
  fee_pct integer not null default 33 check (fee_pct between 0 and 100),
  estimated_costs_cents bigint not null default 0 check (estimated_costs_cents >= 0),
  intake_open boolean not null default false,
  intake_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.cs_parties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(name) between 2 and 200),
  relationship text not null check (relationship in ('client','former_client','adverse','other')),
  created_at timestamptz not null default now()
);

create table public.cs_plaintiffs (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid not null,
  user_id uuid not null,
  full_name text not null check (length(full_name) between 1 and 160),
  email text not null check (length(email) between 3 and 200),
  statement text not null default '' check (length(statement) <= 4000),
  status text not null default 'new' check (status in ('new','qualified','rejected','retained')),
  created_at timestamptz not null default now(),
  foreign key (matter_id, user_id) references public.cs_matters(id, user_id) on delete cascade
);

create table public.cs_messages (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid not null,
  user_id uuid not null default auth.uid(),
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now(),
  foreign key (matter_id, user_id) references public.cs_matters(id, user_id) on delete cascade
);

-- One row per AI request. Written only by cs_consume_ai.
create table public.cs_usage (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('analysis','chat')),
  created_at timestamptz not null default now()
);

alter table public.cs_profiles enable row level security;
alter table public.cs_subscriptions enable row level security;
alter table public.cs_matters enable row level security;
alter table public.cs_parties enable row level security;
alter table public.cs_plaintiffs enable row level security;
alter table public.cs_messages enable row level security;
alter table public.cs_usage enable row level security;

create policy own on public.cs_profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy own_read on public.cs_subscriptions for select using (user_id = auth.uid());
create policy own on public.cs_matters for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on public.cs_parties for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on public.cs_plaintiffs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on public.cs_messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_read on public.cs_usage for select using (user_id = auth.uid());

revoke all on public.cs_profiles, public.cs_subscriptions, public.cs_matters, public.cs_parties,
  public.cs_plaintiffs, public.cs_messages, public.cs_usage from anon, authenticated;
grant select, insert, update on public.cs_profiles to authenticated;
grant select on public.cs_subscriptions, public.cs_usage to authenticated;
grant select, insert, update, delete on public.cs_matters, public.cs_parties,
  public.cs_plaintiffs to authenticated;
grant select, insert on public.cs_messages to authenticated;
grant all on public.cs_subscriptions, public.cs_profiles to service_role;

-- Monthly AI allowance per plan (keep in step with lib/plans.ts).
create function public.cs_consume_ai(p_kind text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_plan text; v_limit int; v_used int;
begin
  if auth.uid() is null then return false; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  select plan into v_plan from public.cs_subscriptions
    where user_id = auth.uid() and status in ('active','trialing');
  v_limit := case coalesce(v_plan,'free')
    when 'starter' then case p_kind when 'analysis' then 25 else 200 end
    when 'professional' then case p_kind when 'analysis' then 75 else 750 end
    when 'firm' then case p_kind when 'analysis' then 250 else 2500 end
    else case p_kind when 'analysis' then 3 else 20 end end;
  select count(*) into v_used from public.cs_usage
    where user_id = auth.uid() and kind = p_kind and created_at >= date_trunc('month', now());
  if v_used >= v_limit then return false; end if;
  insert into public.cs_usage (user_id, kind) values (auth.uid(), p_kind);
  return true;
end $$;

-- Public plaintiff intake: exposes only the matter title, accepts one submission.
create function public.cs_intake_info(p_token uuid) returns table (title text, defendant text)
language sql security definer set search_path = '' as $$
  select title, defendant from public.cs_matters where intake_token = p_token and intake_open;
$$;

create function public.cs_submit_intake(p_token uuid, p_name text, p_email text, p_statement text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare m record;
begin
  select id, user_id into m from public.cs_matters where intake_token = p_token and intake_open;
  if not found then return false; end if;
  if (select count(*) from public.cs_plaintiffs
      where matter_id = m.id and created_at > now() - interval '1 hour') >= 100 then return false; end if;
  insert into public.cs_plaintiffs (matter_id, user_id, full_name, email, statement)
    values (m.id, m.user_id, p_name, p_email, p_statement);
  return true;
end $$;

revoke all on function public.cs_consume_ai(text), public.cs_intake_info(uuid),
  public.cs_submit_intake(uuid,text,text,text) from public;
grant execute on function public.cs_consume_ai(text) to authenticated;
grant execute on function public.cs_intake_info(uuid), public.cs_submit_intake(uuid,text,text,text)
  to anon, authenticated;

-- Website enquiries and newsletter sign-ups. Read them in the Supabase table editor.
create table public.cs_enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact','newsletter')),
  name text not null default '' check (length(name) <= 160),
  email text not null check (length(email) between 3 and 200),
  firm text not null default '' check (length(firm) <= 160),
  message text not null default '' check (length(message) <= 4000),
  created_at timestamptz not null default now()
);
alter table public.cs_enquiries enable row level security;
revoke all on public.cs_enquiries from anon, authenticated;

create function public.cs_enquire(p_kind text, p_name text, p_email text, p_firm text, p_message text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.cs_enquiries where created_at > now() - interval '1 hour') >= 200 then return false; end if;
  insert into public.cs_enquiries (kind,name,email,firm,message) values (p_kind,p_name,p_email,p_firm,p_message);
  return true;
end $$;
revoke all on function public.cs_enquire(text,text,text,text,text) from public;
grant execute on function public.cs_enquire(text,text,text,text,text) to anon, authenticated;
