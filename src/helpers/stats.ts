import type { GameEvent, PlayerStats, Score } from '../types';

// These functions only do math on a list of events. They don't touch the
// database, so the same code works for one game, a whole tournament, or a
// player's career: just pass in the right list of events.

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
    // playerId = the thrower (or the defender, for a block)
    // receiverId = the player who caught it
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

// Who is holding the disc right now? It's whoever caught the most recent
// pass. After a goal, turnover, block, or opponent goal, nobody on our
// team has it yet, so this returns null.
export function getDiscHolder(events: GameEvent[]): string | null {
  const lastEvent = events[events.length - 1];
  if (lastEvent && lastEvent.type === 'pass') {
    return lastEvent.receiverId;
  }
  return null;
}
