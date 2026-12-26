-- TokenTrim database schema. Run once in Supabase: SQL Editor -> New query -> Run.
-- Security model: Row Level Security is ON for every table and there are NO
-- policies, so the public (anon) key can read or write nothing. Only our server,
-- using the secret service_role key, can access the data.

-- Saved reports: workload lines only (no email, no company), shown at /r/<id>.
create table if not exists public.reports (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null
);

-- Leads: who asked to save a report, be called, or be alerted on price drops.
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report_id text references public.reports (id) on delete set null,
  email text not null check (char_length(email) <= 254),
  company text check (char_length(company) <= 100),
  role text check (char_length(role) <= 100),
  spend_band text check (char_length(spend_band) <= 40),
  kind text not null check (kind in ('save_report', 'call', 'price_alert'))
);

-- Rate limiting: one counter per (key, time window). Keys contain a hash of the
-- visitor's IP, never the raw IP.
create table if not exists public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);

-- LLM spend per day, for the hard daily cap on the intake feature.
create table if not exists public.llm_usage (
  day date primary key,
  spend_usd numeric(10, 6) not null default 0,
  requests integer not null default 0
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.rate_limits enable row level security;
alter table public.llm_usage enable row level security;

-- Atomically count one hit and say whether it is still within the limit.
create or replace function public.hit_rate_limit(
  p_key text,
  p_window_seconds integer,
  p_limit integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_count integer;
begin
  insert into public.rate_limits (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into v_count;
  return v_count <= p_limit;
end;
$$;

-- Atomically reserve LLM spend for today; returns false if it would pass the cap.
create or replace function public.reserve_llm_spend(
  p_amount numeric,
  p_cap numeric
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_spend numeric;
begin
  insert into public.llm_usage (day, spend_usd, requests)
  values (current_date, 0, 0)
  on conflict (day) do nothing;

  update public.llm_usage
  set spend_usd = spend_usd + p_amount,
      requests = requests + 1
  where day = current_date and spend_usd + p_amount <= p_cap
  returning spend_usd into v_spend;

  return v_spend is not null;
end;
$$;

-- Functions in "public" are callable by anyone through the Data API by default.
-- Lock them down so only the server (service_role) can call them.
revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.reserve_llm_spend(numeric, numeric) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
grant execute on function public.reserve_llm_spend(numeric, numeric) to service_role;
