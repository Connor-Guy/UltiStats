import type { GameEventType } from '../types';

export const EVENT_TYPE_LABELS: Record<GameEventType, string> = {
  pass: 'Pass',
  goal: 'Goal',
  turnover: 'Turnover',
  block: 'Block',
  opponent_goal: 'Opponent Scored',
};
