-- UltiStats database schema (PostgreSQL, hosted on Supabase).
--
-- How to use: in the Supabase dashboard go to SQL Editor -> New query,
-- paste this whole file, and click Run. You only need to do this once.

-------------------------------------------------------------------------------
-- Tables
-------------------------------------------------------------------------------

create table teams (
  id uuid primary key default gen_random_uuid(),
  -- The user who created the team. Filled in automatically with whoever is logged in.
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create table players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  jersey_number int check (jersey_number between 0 and 999)
);

create table tournaments (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  start_date date not null
);

create table games (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  tournament_id uuid references tournaments (id) on delete set null,
  opponent_name text not null check (char_length(opponent_name) between 1 and 100),
  date timestamptz not null default now(),
  is_complete boolean not null default false
);

-- Every pass, goal, turnover, block, and opponent goal. All stats are
-- calculated from this list. The id counts up (1, 2, 3...), so it also
-- records the order things happened in.
create table game_events (
  id bigint generated always as identity primary key,
  game_id uuid not null references games (id) on delete cascade,
  type text not null check (type in ('pass', 'goal', 'turnover', 'block', 'opponent_goal')),
  player_id uuid references players (id) on delete set null,   -- thrower (or defender, for a block)
  receiver_id uuid references players (id) on delete set null, -- who caught it (pass and goal)
  created_at timestamptz not null default now()
);

-- Indexes make "find all X for this team/game" fast.
create index on teams (owner_id);
create index on players (team_id);
create index on tournaments (team_id);
create index on games (team_id);
create index on game_events (game_id);

-------------------------------------------------------------------------------
-- Security (Row Level Security)
--
-- Rules: anyone can VIEW everything, but only a team's owner can
-- add, change, or delete that team's data. These rules run inside the
-- database, so they can't be bypassed from the browser.
-------------------------------------------------------------------------------

-- Helper: is the logged-in user the owner of this team?
-- "set search_path = ''" stops it from being tricked into using a look-alike table.
create function is_team_owner(check_team_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.teams
    where id = check_team_id and owner_id = auth.uid()
  );
$$;

alter table teams enable row level security;
alter table players enable row level security;
alter table tournaments enable row level security;
alter table games enable row level security;
alter table game_events enable row level security;

-- Teams
create policy "Anyone can view teams" on teams
  for select using (true);
create policy "Owners can change their teams" on teams
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Players
create policy "Anyone can view players" on players
  for select using (true);
create policy "Owners can change players" on players
  for all to authenticated
  using (is_team_owner(team_id))
  with check (is_team_owner(team_id));

-- Tournaments
create policy "Anyone can view tournaments" on tournaments
  for select using (true);
create policy "Owners can change tournaments" on tournaments
  for all to authenticated
  using (is_team_owner(team_id))
  with check (is_team_owner(team_id));

-- Games
create policy "Anyone can view games" on games
  for select using (true);
create policy "Owners can change games" on games
  for all to authenticated
  using (is_team_owner(team_id))
  with check (is_team_owner(team_id));

-- Game events (ownership is checked through the event's game)
create policy "Anyone can view game events" on game_events
  for select using (true);
create policy "Owners can change game events" on game_events
  for all to authenticated
  using (is_team_owner((select team_id from games where games.id = game_id)))
  with check (is_team_owner((select team_id from games where games.id = game_id)));

-- Let the website's API roles use these tables (the policies above still apply).
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage on all sequences in schema public to authenticated;
