-- DRAFT. This has not been run anywhere. Review it before the first migration.
-- The app keeps working offline; these tables hold a copy of each signed-in player's progress.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 14),
  ride text not null default 'camper',
  paint text not null default 'red',
  topper text,
  miles bigint not null default 0 check (miles >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Friends in the car. They have no account of their own.
create table public.crew (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 14),
  ride text not null,
  paint text not null,
  topper text,
  kid boolean not null default false,
  created_at timestamptz not null default now()
);
create index crew_owner_idx on public.crew (owner_id);

-- One row per finished round. The phone makes the id, so sending a round twice is harmless.
create table public.rounds (
  id uuid primary key,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  game text not null,
  mode text not null check (mode in ('solo', 'pass', 'reader', 'room')),
  miles integer not null check (miles between 0 and 700),
  answered smallint not null check (answered between 0 and 100),
  correct smallint not null check (correct between 0 and 100),
  played_at timestamptz not null default now()
);
create index rounds_owner_played_idx on public.rounds (owner_id, played_at desc);

create table public.stickers (
  owner_id uuid not null references public.profiles (id) on delete cascade,
  sticker text not null,
  earned_at timestamptz not null default now(),
  primary key (owner_id, sticker)
);

create table public.plates (
  owner_id uuid not null references public.profiles (id) on delete cascade,
  code text not null check (char_length(code) = 2),
  spotted_by text not null default '',
  spotted_at timestamptz not null default now(),
  primary key (owner_id, code)
);

-- Finished trips. riders holds each person's name, car, miles and award as they were on arrival.
create table public.postcards (
  id uuid primary key,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  destination text not null check (char_length(destination) between 1 and 22),
  scene text not null check (scene in ('plains', 'desert', 'forest', 'coast')),
  riders jsonb not null,
  -- What people said on the way: [{ text, by, at }]. Private to the owner, like the rest of the card.
  quotes jsonb not null default '[]',
  rounds integer not null default 0,
  started_at timestamptz not null,
  ended_at timestamptz not null default now()
);
create index postcards_owner_idx on public.postcards (owner_id, ended_at desc);

-- One row per day the daily detour was finished.
create table public.detours (
  owner_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  correct smallint not null check (correct between 0 and 5),
  primary key (owner_id, day)
);

-- Written only by the RevenueCat webhook, which uses the service role.
create table public.passes (
  owner_id uuid primary key references public.profiles (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'noads', 'unlimited')),
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Free rounds used per day. Written only by start_round().
create table public.fuel (
  owner_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  used smallint not null default 0,
  primary key (owner_id, day)
);

alter table public.profiles enable row level security;
alter table public.crew enable row level security;
alter table public.rounds enable row level security;
alter table public.stickers enable row level security;
alter table public.plates enable row level security;
alter table public.postcards enable row level security;
alter table public.detours enable row level security;
alter table public.passes enable row level security;
alter table public.fuel enable row level security;

create policy "own profile: read" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "own profile: edit" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "own crew" on public.crew for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "own rounds: read" on public.rounds for select to authenticated using ((select auth.uid()) = owner_id);
create policy "own rounds: add" on public.rounds for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "own stickers: read" on public.stickers for select to authenticated using ((select auth.uid()) = owner_id);
create policy "own stickers: add" on public.stickers for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "own plates" on public.plates for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "own postcards" on public.postcards for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "own detours" on public.detours for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "own pass: read" on public.passes for select to authenticated using ((select auth.uid()) = owner_id);
create policy "own fuel: read" on public.fuel for select to authenticated using ((select auth.uid()) = owner_id);

-- A player may change their name and car, never their miles.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (name, ride, paint, updated_at) on public.profiles to authenticated;

-- Everyone gets a profile when they sign up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.passes (owner_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Miles are the sum of rounds, added by the database and not by the phone.
create function public.add_round_miles() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set miles = miles + new.miles, updated_at = now() where id = new.owner_id;
  return new;
end $$;
create trigger on_round_added after insert on public.rounds for each row execute function public.add_round_miles();

-- Takes one round from today's tank. Returns how many are left, or -1 if it was already empty.
-- Days are UTC here. Decide whether the tank should fill at the player's own midnight.
create function public.start_round() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  tank constant integer := 5;
  now_used integer;
begin
  if me is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.passes where owner_id = me and plan = 'unlimited' and (expires_at is null or expires_at > now())) then
    return tank;
  end if;
  insert into public.fuel as f (owner_id, day, used) values (me, (now() at time zone 'utc')::date, 1)
  on conflict (owner_id, day) do update set used = f.used + 1 where f.used < tank
  returning used into now_used;
  return case when now_used is null then -1 else tank - now_used end;
end $$;
revoke execute on function public.start_round() from public, anon;
grant execute on function public.start_round() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.add_round_miles() from public, anon, authenticated;

-- Shared games need no tables. Phones meet on a Realtime broadcast channel named after the code.
-- Private channels need a policy on realtime.messages, so only signed-in or anonymous-signed-in phones can join.
