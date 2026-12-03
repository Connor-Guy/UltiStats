// pass/goal: playerId threw, receiverId caught. turnover/block: just playerId
export type GameEventType = 'pass' | 'goal' | 'turnover' | 'block' | 'opponent_goal';

export interface Team {
  id: string;
  ownerId: string;
  name: string;
  createdAt: string;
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
  startDate: string;
}

export interface Game {
  id: string;
  teamId: string;
  tournamentId: string | null; // null if not in a tournament
  opponentName: string;
  date: string;
  isComplete: boolean;
}

export interface GameEvent {
  id: number; // auto increments, so it doubles as event order
  gameId: string;
  type: GameEventType;
  playerId: string | null;
  receiverId: string | null;
  timestamp: string;
}

export interface PlayerStats {
  playerId: string;
  goals: number;
  assists: number;
  blocks: number;
  turnovers: number;
  completions: number; // includes goals
}

export interface Score {
  us: number;
  them: number;
}
