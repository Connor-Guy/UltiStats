import { describe, it, expect } from 'vitest';
import { calculatePlayerStats, calculateScore, getDiscHolder } from '../stats';
import type { GameEvent, GameEventType } from '../../types';

// Small helper so each test can build events in one line.
let nextId = 1;
function makeEvent(
  type: GameEventType,
  playerId: string | null = null,
  receiverId: string | null = null
): GameEvent {
  return {
    id: nextId++,
    gameId: 'game-1',
    type,
    playerId,
    receiverId,
    timestamp: new Date().toISOString(),
  };
}

describe('calculatePlayerStats', () => {
  it('gives the thrower an assist and the receiver a goal', () => {
    const events = [makeEvent('goal', 'alex', 'sam')];

    expect(calculatePlayerStats(events, 'alex').assists).toBe(1);
    expect(calculatePlayerStats(events, 'alex').goals).toBe(0);
    expect(calculatePlayerStats(events, 'sam').goals).toBe(1);
    expect(calculatePlayerStats(events, 'sam').assists).toBe(0);
  });

  it('counts passes and goals as completions for the thrower', () => {
    const events = [
      makeEvent('pass', 'alex', 'sam'),
      makeEvent('pass', 'sam', 'alex'),
      makeEvent('goal', 'alex', 'sam'),
    ];

    expect(calculatePlayerStats(events, 'alex').completions).toBe(2);
    expect(calculatePlayerStats(events, 'sam').completions).toBe(1);
  });

  it('counts turnovers and blocks', () => {
    const events = [makeEvent('turnover', 'alex'), makeEvent('block', 'kim')];

    expect(calculatePlayerStats(events, 'alex').turnovers).toBe(1);
    expect(calculatePlayerStats(events, 'kim').blocks).toBe(1);
  });

  it('returns all zeros for a player with no events', () => {
    expect(calculatePlayerStats([], 'nobody')).toEqual({
      playerId: 'nobody',
      goals: 0,
      assists: 0,
      blocks: 0,
      turnovers: 0,
      completions: 0,
    });
  });
});

describe('calculateScore', () => {
  it('counts our goals and opponent goals', () => {
    const events = [
      makeEvent('goal', 'alex', 'sam'),
      makeEvent('opponent_goal'),
      makeEvent('goal', 'sam', 'alex'),
    ];

    expect(calculateScore(events)).toEqual({ us: 2, them: 1 });
  });
});

describe('getDiscHolder', () => {
  it('is whoever caught the last pass', () => {
    const events = [makeEvent('pass', 'alex', 'sam'), makeEvent('pass', 'sam', 'kim')];
    expect(getDiscHolder(events)).toBe('kim');
  });

  it('is nobody after a turnover', () => {
    const events = [makeEvent('pass', 'alex', 'sam'), makeEvent('turnover', 'sam')];
    expect(getDiscHolder(events)).toBeNull();
  });

  it('is nobody before any events', () => {
    expect(getDiscHolder([])).toBeNull();
  });
});
