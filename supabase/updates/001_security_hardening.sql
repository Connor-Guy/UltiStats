-- Security hardening. Run this ONCE in the Supabase SQL Editor
-- (New snippet -> paste -> Run). It only needs to be run on a database
-- that was created from an older version of schema.sql. schema.sql
-- already includes these changes for brand-new projects.

-- 1. Pin the helper function's search_path so it can't be tricked into
--    using a look-alike "teams" table (fixes the Security Advisor warning
--    "Function Search Path Mutable").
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

-- 2. Limit text lengths so nobody can fill the database with huge strings.
alter table teams
  add constraint teams_name_length check (char_length(name) between 1 and 100);
alter table players
  add constraint players_name_length check (char_length(name) between 1 and 100);
alter table tournaments
  add constraint tournaments_name_length check (char_length(name) between 1 and 100);
alter table games
  add constraint games_opponent_name_length check (char_length(opponent_name) between 1 and 100);

-- 3. Jersey numbers must be 0-999 (or empty).
alter table players
  add constraint players_jersey_number_range check (jersey_number between 0 and 999);
