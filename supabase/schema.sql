-- ultistats schema. paste into the supabase SQL editor and run once.

-- tables

create table teams (
  id uuid primary key default gen_random_uuid(),
  -- defaults to whoever's logged in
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

-- every event in a game, all stats get calculated from this
create table game_events (
  id bigint generated always as identity primary key,
  game_id uuid not null references games (id) on delete cascade,
  type text not null check (type in ('pass', 'goal', 'turnover', 'block', 'opponent_goal')),
  player_id uuid references players (id) on delete set null,
  receiver_id uuid references players (id) on delete set null,
  created_at timestamptz not null default now()
);

create index on teams (owner_id);
create index on players (team_id);
create index on tournaments (team_id);
create index on games (team_id);
create index on game_events (game_id);

-- security (RLS): anyone can view, only the team owner can edit

-- true if the logged in user owns the team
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

-- teams
create policy "Anyone can view teams" on teams
  for select using (true);
create policy "Owners can change their teams" on teams
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- players
create policy "Anyone can view players" on players
  for select using (true);
create policy "Owners can change players" on players
  for all to authenticated
  using (is_team_owner(team_id))
  with check (is_team_owner(team_id));

-- tournaments
create policy "Anyone can view tournaments" on tournaments
  for select using (true);
create policy "Owners can change tournaments" on tournaments
  for all to authenticated
  using (is_team_owner(team_id))
  with check (is_team_owner(team_id));

-- games
create policy "Anyone can view games" on games
  for select using (true);
create policy "Owners can change games" on games
  for all to authenticated
  using (is_team_owner(team_id))
  with check (is_team_owner(team_id));

-- game events (checked through the game)
create policy "Anyone can view game events" on game_events
  for select using (true);
create policy "Owners can change game events" on game_events
  for all to authenticated
  using (is_team_owner((select team_id from games where games.id = game_id)))
  with check (is_team_owner((select team_id from games where games.id = game_id)));

-- api access, still limited by the policies above
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage on all sequences in schema public to authenticated;
