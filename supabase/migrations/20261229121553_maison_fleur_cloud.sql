-- Cloud copies and gifts are deliberately different records. Editing or removing
-- a bouquet never changes an already sent gift.
create schema if not exists mf_private;
revoke all on schema mf_private from public, anon, authenticated;

create table public.mf_bouquets (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  design_id text not null check (design_id ~ '^[0-9]{1,10}-[0-9]{1,10}$'),
  payload text not null check (octet_length(payload) between 1 and 89999 and payload ~ '^[A-Za-z0-9_-]+$'),
  revision integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (owner_id, design_id)
);

create table public.mf_gifts (
  code text primary key default translate(rtrim(encode(uuid_send(gen_random_uuid()), 'base64'), '='), '+/', '-_'),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 60),
  payload text not null check (octet_length(payload) between 1 and 89999 and payload ~ '^[A-Za-z0-9_-]+$'),
  created_at timestamptz not null default now()
);
create index mf_gifts_by_owner on public.mf_gifts (owner_id, created_at desc);

alter table public.mf_bouquets enable row level security;
alter table public.mf_gifts enable row level security;
revoke all on public.mf_bouquets, public.mf_gifts from public, anon, authenticated;
grant select, delete on public.mf_bouquets, public.mf_gifts to authenticated;
grant insert (design_id, payload), update (payload) on public.mf_bouquets to authenticated;
grant insert (title, payload) on public.mf_gifts to authenticated;
create policy garden_owner on public.mf_bouquets for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy gift_owner on public.mf_gifts for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

create function mf_private.advance_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function mf_private.advance_revision() from public, anon, authenticated;
create trigger mf_revision before update on public.mf_bouquets
for each row execute function mf_private.advance_revision();

-- Only a complete randomly generated code opens a single immutable snapshot.
-- The definer stays outside the Data API's exposed schemas.
create function mf_private.read_gift(p_code text) returns text
language sql stable security definer set search_path = '' as $$
  select payload from public.mf_gifts where code = p_code and length(p_code) = 22
$$;
create function public.mf_open_gift(p_code text) returns text
language sql stable security invoker set search_path = '' as $$
  select mf_private.read_gift(p_code)
$$;
revoke all on function mf_private.read_gift(text), public.mf_open_gift(text) from public;
grant usage on schema mf_private to anon, authenticated;
grant execute on function mf_private.read_gift(text), public.mf_open_gift(text) to anon, authenticated;
