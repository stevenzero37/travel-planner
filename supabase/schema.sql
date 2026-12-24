-- ============================================================================
-- WanderNote Supabase Schema & Passcode-Protected RPCs
-- Paste and Run this once in Supabase Dashboard -> SQL Editor
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Private passcode hash table (NO public RLS policies -> unreadable by anon)
create table if not exists public.trip_passcodes (
  trip_id text primary key,
  passcode_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.trip_passcodes enable row level security;

-- 2. Granular change log table (conflict-free concurrent edits across partners)
create table if not exists public.trip_custom_changes (
  id uuid primary key default gen_random_uuid(),
  trip_id text not null,
  kind text not null constraint trip_custom_changes_kind_check check (
    kind in (
      'itinerary_add',
      'itinerary_update',
      'itinerary_delete',
      'spot_add',
      'spot_update',
      'spot_delete',
      'explore_add',
      'explore_delete',
      'flight_add',
      'flight_update',
      'flight_delete'
    )
  ),
  target_key text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Idempotent migration for existing deployments upgrading to support itinerary/spot/flight updates
alter table public.trip_custom_changes
  drop constraint if exists trip_custom_changes_kind_check;

alter table public.trip_custom_changes
  add constraint trip_custom_changes_kind_check check (
    kind in (
      'itinerary_add',
      'itinerary_update',
      'itinerary_delete',
      'spot_add',
      'spot_update',
      'spot_delete',
      'explore_add',
      'explore_delete',
      'flight_add',
      'flight_update',
      'flight_delete'
    )
  );

create index if not exists idx_trip_custom_changes_trip_created
  on public.trip_custom_changes (trip_id, created_at asc);

alter table public.trip_custom_changes enable row level security;

-- Public read access so travel partners immediately see latest synced itinerary
grant usage on schema public to anon, authenticated;
grant select on table public.trip_custom_changes to anon, authenticated;

drop policy if exists "Public read trip changes" on public.trip_custom_changes;
create policy "Public read trip changes"
  on public.trip_custom_changes
  for select
  using (true);

-- Enable Realtime updates on trip_custom_changes (ignore error if already added)
do $$
begin
  alter publication supabase_realtime add table public.trip_custom_changes;
exception
  when duplicate_object then null;
end $$;

-- 3. Passcode-verified RPC: add a change
create or replace function public.add_trip_change(
  p_trip_id text,
  p_passcode text,
  p_kind text,
  p_target_key text,
  p_payload jsonb default '{}'::jsonb
)
returns public.trip_custom_changes
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_row public.trip_custom_changes;
begin
  select passcode_hash into v_hash
  from public.trip_passcodes
  where trip_id = p_trip_id;

  if v_hash is null or crypt(p_passcode, v_hash) <> v_hash then
    raise exception 'INVALID_PASSCODE' using errcode = '28000';
  end if;

  insert into public.trip_custom_changes (trip_id, kind, target_key, payload)
  values (p_trip_id, p_kind, p_target_key, coalesce(p_payload, '{}'::jsonb))
  returning * into v_row;

  return v_row;
end;
$$;

-- 4. Passcode-verified RPC: delete a custom change row by ID
create or replace function public.delete_trip_change(
  p_trip_id text,
  p_passcode text,
  p_change_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_deleted integer;
begin
  select passcode_hash into v_hash
  from public.trip_passcodes
  where trip_id = p_trip_id;

  if v_hash is null or crypt(p_passcode, v_hash) <> v_hash then
    raise exception 'INVALID_PASSCODE' using errcode = '28000';
  end if;

  delete from public.trip_custom_changes
  where id = p_change_id and trip_id = p_trip_id;

  get diagnostics v_deleted = row_count;
  return v_deleted > 0;
end;
$$;

grant execute on function public.add_trip_change(text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.delete_trip_change(text, text, uuid) to anon, authenticated;

-- 5. Seed or update a trip passcode (replace 'YOUR_PARTNER_PASSCODE' before running!):
-- insert into public.trip_passcodes (trip_id, passcode_hash)
-- values ('bali-2026', crypt('YOUR_PARTNER_PASSCODE', gen_salt('bf')))
-- on conflict (trip_id) do update
-- set passcode_hash = excluded.passcode_hash, updated_at = now();
