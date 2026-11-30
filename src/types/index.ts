// Everything that can happen during a point.
// - pass:          playerId threw, receiverId caught
// - goal:          playerId threw (assist), receiverId caught (goal)
// - turnover:      playerId threw it away or dropped it
// - block:         playerId got a D
// - opponent_goal: the other team scored (no player)
export type GameEventType = 'pass' | 'goal' | 'turnover' | 'block' | 'opponent_goal';

export interface Team {
  id: string;
  ownerId: string; // the user who created the team (only they can edit it)
  name: string;
  createdAt: string; // ISO format
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  jerseyNumber: number | null;
}

export interface Tournament {
  id: string;
  teamId: string;
  name: string;
  startDate: string; // ISO format
}

export interface Game {
  id: string;
  teamId: string;
  tournamentId: string | null; // null = a standalone game
  opponentName: string;
  date: string; // ISO format
  isComplete: boolean;
}

export interface GameEvent {
  id: number; // auto-numbered by the database (1, 2, 3...), so it also gives the order events happened in
  gameId: string;
  type: GameEventType;
  playerId: string | null;
  receiverId: string | null;
  timestamp: string; // ISO format
}

export interface PlayerStats {
  playerId: string;
  goals: number;
  assists: number;
  blocks: number;
  turnovers: number;
  completions: number; // passes thrown that were caught (including goals)
}

export interface Score {
  us: number;
  them: number;
}
