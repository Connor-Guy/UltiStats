import Dexie, { type EntityTable } from 'dexie';
import type { Team, Player, Tournament, Game, GameEvent, GameEventType } from '../types';

// Dexie is a small library that makes IndexedDB (the database built into
// every web browser) easy to use. Data is saved on this device, in this
// browser, and is still there after you close the tab.

const db = new Dexie('ultistats') as Dexie & {
  teams: EntityTable<Team, 'id'>;
  players: EntityTable<Player, 'id'>;
  tournaments: EntityTable<Tournament, 'id'>;
  games: EntityTable<Game, 'id'>;
  gameEvents: EntityTable<GameEvent, 'id'>;
};

// Each table lists its primary key first, then the fields we search by.
// "++id" means the database picks the id itself, counting up from 1.
// If you ever change this, add a db.version(2) block below; don't edit this one.
db.version(1).stores({
  teams: 'id, name',
  players: 'id, teamId',
  tournaments: 'id, teamId',
  games: 'id, teamId, tournamentId',
  gameEvents: '++id, gameId',
});

// --- Teams ---
export async function createTeam(name: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.teams.add({ id, name, createdAt: new Date().toISOString() });
  return id;
}

export function getTeams() {
  return db.teams.orderBy('name').toArray();
}

export function getTeam(teamId: string) {
  return db.teams.get(teamId);
}

// --- Players ---
export async function createPlayer(
  teamId: string,
  name: string,
  jerseyNumber: number | null
): Promise<string> {
  const id = crypto.randomUUID();
  await db.players.add({ id, teamId, name, jerseyNumber });
  return id;
}

export async function updatePlayer(playerId: string, name: string, jerseyNumber: number | null) {
  await db.players.update(playerId, { name, jerseyNumber });
}

export function getPlayersByTeam(teamId: string) {
  return db.players.where('teamId').equals(teamId).sortBy('name');
}

// --- Tournaments ---
export async function createTournament(
  teamId: string,
  name: string,
  startDate: string
): Promise<string> {
  const id = crypto.randomUUID();
  await db.tournaments.add({ id, teamId, name, startDate });
  return id;
}

export function getTournamentsByTeam(teamId: string) {
  return db.tournaments.where('teamId').equals(teamId).sortBy('startDate');
}

// --- Games ---
export async function createGame(
  teamId: string,
  opponentName: string,
  tournamentId: string | null = null
): Promise<string> {
  const id = crypto.randomUUID();
  await db.games.add({
    id,
    teamId,
    tournamentId,
    opponentName,
    date: new Date().toISOString(),
    isComplete: false,
  });
  return id;
}

export function getGame(gameId: string) {
  return db.games.get(gameId);
}

export async function getGamesByTeam(teamId: string) {
  const games = await db.games.where('teamId').equals(teamId).sortBy('date');
  return games.reverse(); // newest first
}

export async function completeGame(gameId: string) {
  await db.games.update(gameId, { isComplete: true });
}

// --- Game Events ---
export async function logGameEvent(
  gameId: string,
  type: GameEventType,
  playerId: string | null = null,
  receiverId: string | null = null
) {
  await db.gameEvents.add({
    gameId,
    type,
    playerId,
    receiverId,
    timestamp: new Date().toISOString(),
  });
}

// Events come back in the order they happened (sorted by their id).
export function getEventsByGame(gameId: string) {
  return db.gameEvents.where('gameId').equals(gameId).sortBy('id');
}

export async function undoLastGameEvent(gameId: string) {
  const events = await getEventsByGame(gameId);
  const lastEvent = events[events.length - 1];
  if (lastEvent) {
    await db.gameEvents.delete(lastEvent.id);
  }
}
