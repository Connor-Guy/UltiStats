import { supabase } from '../lib/supabase';
import type { Team, Player, Tournament, Game, GameEvent, GameEventType } from '../types';

// Every function that reads or writes the database lives in this file.
// Pages never talk to Supabase directly; they call these functions.
//
// The database uses snake_case column names (team_id) but our TypeScript
// types use camelCase (teamId). In a select, "teamId:team_id" means
// "return the team_id column, but call it teamId".
const TEAM_COLUMNS = 'id, ownerId:owner_id, name, createdAt:created_at';
const PLAYER_COLUMNS = 'id, teamId:team_id, name, jerseyNumber:jersey_number';
const TOURNAMENT_COLUMNS = 'id, teamId:team_id, name, startDate:start_date';
const GAME_COLUMNS =
  'id, teamId:team_id, tournamentId:tournament_id, opponentName:opponent_name, date, isComplete:is_complete';
const EVENT_COLUMNS =
  'id, gameId:game_id, type, playerId:player_id, receiverId:receiver_id, timestamp:created_at';

// --- Teams ---
export async function createTeam(name: string): Promise<string> {
  // owner_id is filled in by the database with the logged-in user.
  const { data, error } = await supabase.from('teams').insert({ name }).select('id').single();
  if (error) throw error;
  return data.id;
}

export async function getTeams(): Promise<Team[]> {
  const { data, error } = await supabase.from('teams').select(TEAM_COLUMNS).order('name');
  if (error) throw error;
  return data as Team[];
}

// Returns null if no team has this id.
export async function getTeam(teamId: string): Promise<Team | null> {
  const { data, error } = await supabase
    .from('teams')
    .select(TEAM_COLUMNS)
    .eq('id', teamId)
    .maybeSingle();
  if (error) throw error;
  return data as Team | null;
}

// --- Players ---
export async function createPlayer(teamId: string, name: string, jerseyNumber: number | null) {
  const { error } = await supabase
    .from('players')
    .insert({ team_id: teamId, name, jersey_number: jerseyNumber });
  if (error) throw error;
}

export async function updatePlayer(playerId: string, name: string, jerseyNumber: number | null) {
  const { error } = await supabase
    .from('players')
    .update({ name, jersey_number: jerseyNumber })
    .eq('id', playerId);
  if (error) throw error;
}

export async function getPlayersByTeam(teamId: string): Promise<Player[]> {
  const { data, error } = await supabase
    .from('players')
    .select(PLAYER_COLUMNS)
    .eq('team_id', teamId)
    .order('name');
  if (error) throw error;
  return data as Player[];
}

// --- Tournaments ---
export async function createTournament(teamId: string, name: string, startDate: string) {
  const { error } = await supabase
    .from('tournaments')
    .insert({ team_id: teamId, name, start_date: startDate });
  if (error) throw error;
}

export async function getTournamentsByTeam(teamId: string): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select(TOURNAMENT_COLUMNS)
    .eq('team_id', teamId)
    .order('start_date', { ascending: false });
  if (error) throw error;
  return data as Tournament[];
}

// --- Games ---
export async function createGame(
  teamId: string,
  opponentName: string,
  tournamentId: string | null = null
): Promise<string> {
  const { data, error } = await supabase
    .from('games')
    .insert({ team_id: teamId, opponent_name: opponentName, tournament_id: tournamentId })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

// Returns null if no game has this id.
export async function getGame(gameId: string): Promise<Game | null> {
  const { data, error } = await supabase
    .from('games')
    .select(GAME_COLUMNS)
    .eq('id', gameId)
    .maybeSingle();
  if (error) throw error;
  return data as Game | null;
}

export async function getGamesByTeam(teamId: string): Promise<Game[]> {
  const { data, error } = await supabase
    .from('games')
    .select(GAME_COLUMNS)
    .eq('team_id', teamId)
    .order('date', { ascending: false }); // newest first
  if (error) throw error;
  return data as Game[];
}

export async function completeGame(gameId: string) {
  const { error } = await supabase.from('games').update({ is_complete: true }).eq('id', gameId);
  if (error) throw error;
}

// --- Game Events ---
export async function logGameEvent(
  gameId: string,
  type: GameEventType,
  playerId: string | null = null,
  receiverId: string | null = null
) {
  const { error } = await supabase
    .from('game_events')
    .insert({ game_id: gameId, type, player_id: playerId, receiver_id: receiverId });
  if (error) throw error;
}

// Events come back in the order they happened (sorted by their id).
export async function getEventsByGame(gameId: string): Promise<GameEvent[]> {
  const { data, error } = await supabase
    .from('game_events')
    .select(EVENT_COLUMNS)
    .eq('game_id', gameId)
    .order('id');
  if (error) throw error;
  return data as GameEvent[];
}

export async function undoLastGameEvent(gameId: string) {
  // Find the newest event for this game...
  const { data: lastEvent, error } = await supabase
    .from('game_events')
    .select('id')
    .eq('game_id', gameId)
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;

  // ...and delete it.
  if (lastEvent) {
    const { error: deleteError } = await supabase
      .from('game_events')
      .delete()
      .eq('id', lastEvent.id);
    if (deleteError) throw deleteError;
  }
}
