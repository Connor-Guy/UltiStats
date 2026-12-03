import type { GameEvent, PlayerStats, Score } from '../types';

// works on any list of events (a game, a tournament, a whole season)

export function calculatePlayerStats(events: GameEvent[], playerId: string): PlayerStats {
  const stats: PlayerStats = {
    playerId,
    goals: 0,
    assists: 0,
    blocks: 0,
    turnovers: 0,
    completions: 0,
  };

  for (const event of events) {
    // playerId = thrower (or defender for blocks), receiverId = catcher
    const isPlayer = event.playerId === playerId;
    const isReceiver = event.receiverId === playerId;

    if (event.type === 'pass' && isPlayer) {
      stats.completions++;
    } else if (event.type === 'goal') {
      if (isPlayer) {
        stats.assists++;
        stats.completions++;
      }
      if (isReceiver) {
        stats.goals++;
      }
    } else if (event.type === 'turnover' && isPlayer) {
      stats.turnovers++;
    } else if (event.type === 'block' && isPlayer) {
      stats.blocks++;
    }
  }

  return stats;
}

export function calculateScore(events: GameEvent[]): Score {
  const score: Score = { us: 0, them: 0 };
  for (const event of events) {
    if (event.type === 'goal') score.us++;
    if (event.type === 'opponent_goal') score.them++;
  }
  return score;
}

// whoever caught the last pass, null if nobody has it
export function getDiscHolder(events: GameEvent[]): string | null {
  const lastEvent = events[events.length - 1];
  if (lastEvent && lastEvent.type === 'pass') {
    return lastEvent.receiverId;
  }
  return null;
}
