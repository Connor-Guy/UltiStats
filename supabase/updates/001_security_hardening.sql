-- run once in the SQL editor (new projects already get this from schema.sql)

-- 1. pin search_path (fixes a security advisor warning)
create or replace function is_team_owner(check_team_id uuid)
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

-- 2. max text lengths
alter table teams
  add constraint teams_name_length check (char_length(name) between 1 and 100);
alter table players
  add constraint players_name_length check (char_length(name) between 1 and 100);
alter table tournaments
  add constraint tournaments_name_length check (char_length(name) between 1 and 100);
alter table games
  add constraint games_opponent_name_length check (char_length(opponent_name) between 1 and 100);

-- 3. jersey numbers 0-999
alter table players
  add constraint players_jersey_number_range check (jersey_number between 0 and 999);
