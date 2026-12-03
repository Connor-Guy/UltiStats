import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  completeGame,
  getEventsByGame,
  getGame,
  getPlayersByTeam,
  getTeam,
  logGameEvent,
  undoLastGameEvent,
} from '../db/db';
import { useAuth } from '../auth/authContext';
import { calculateScore, getDiscHolder } from '../helpers/stats';
import { getErrorMessage } from '../helpers/errors';
import { EVENT_TYPE_LABELS } from '../constants';
import type { GameEvent, GameEventType, Player } from '../types';

// what tapping a player means
type TapMode = 'pass' | 'goal' | 'block';

export default function GamePage() {
  const { gameId = '' } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const gameQuery = useQuery({ queryKey: ['game', gameId], queryFn: () => getGame(gameId) });
  const teamId = gameQuery.data?.teamId ?? '';

  // wait for the game to load first
  const teamQuery = useQuery({
    queryKey: ['team', teamId],
    queryFn: () => getTeam(teamId),
    enabled: teamId !== '',
  });
  const playersQuery = useQuery({
    queryKey: ['players', teamId],
    queryFn: () => getPlayersByTeam(teamId),
    enabled: teamId !== '',
  });

  // only the owner can log stats
  const canEdit = user !== null && user.id === teamQuery.data?.ownerId;

  const eventsQuery = useQuery({
    queryKey: ['events', gameId],
    queryFn: () => getEventsByGame(gameId),
    // spectators poll every 5s
    refetchInterval: canEdit ? false : 5000,
  });

  const [tapMode, setTapMode] = useState<TapMode>('pass');
  // who picked up the disc before the first pass
  const [pickedUpBy, setPickedUpBy] = useState<string | null>(null);
  // stops double taps while saving
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (gameQuery.isPending) {
    return <p className="text-muted">Loading...</p>;
  }
  if (gameQuery.isError) {
    return <p className="text-brand">Couldn't load game: {getErrorMessage(gameQuery.error)}</p>;
  }

  const game = gameQuery.data;
  if (game === null) {
    return <p className="text-muted">Game not found.</p>;
  }

  const events = eventsQuery.data ?? [];
  const players = playersQuery.data ?? [];

  const score = calculateScore(events);
  // last catcher, or whoever picked it up
  const discHolderId = getDiscHolder(events) ?? pickedUpBy;
  const discHolder = players.find((player) => player.id === discHolderId);

  // save, reload events, reset tap mode
  async function saveChange(change: () => Promise<void>) {
    setIsSaving(true);
    try {
      await change();
      await queryClient.invalidateQueries({ queryKey: ['events', gameId] });
      setPickedUpBy(null);
      setTapMode('pass');
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
    setIsSaving(false);
  }

  function logEvent(
    type: GameEventType,
    playerId: string | null = null,
    receiverId: string | null = null
  ) {
    return saveChange(() => logGameEvent(gameId, type, playerId, receiverId));
  }

  async function handlePlayerTap(player: Player) {
    if (isSaving) return;

    if (tapMode === 'block') {
      await logEvent('block', player.id);
      return;
    }

    if (tapMode === 'goal') {
      if (discHolderId !== null && player.id !== discHolderId) {
        await logEvent('goal', discHolderId, player.id);
      }
      return;
    }

    if (discHolderId === null) {
      setPickedUpBy(player.id);
    } else if (player.id !== discHolderId) {
      await logEvent('pass', discHolderId, player.id);
    }
  }

  async function handleTurnover() {
    if (discHolderId !== null) {
      await logEvent('turnover', discHolderId);
    }
  }

  function handleUndo() {
    return saveChange(() => undoLastGameEvent(gameId));
  }

  async function handleEndGame() {
    if (!window.confirm("End this game? You won't be able to log more stats.")) return;
    try {
      await completeGame(gameId);
      await queryClient.invalidateQueries({ queryKey: ['game', gameId] });
      await queryClient.invalidateQueries({ queryKey: ['games', teamId] });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  let instruction = 'Tap the player who picked up the disc.';
  if (tapMode === 'goal') {
    instruction = 'Tap the player who caught the goal.';
  } else if (tapMode === 'block') {
    instruction = 'Tap the player who got the block.';
  } else if (discHolder) {
    instruction = `${discHolder.name} has the disc. Tap who they threw to.`;
  }

  const recentEvents = events.slice(-8).reverse();

  return (
    <div className="space-y-8">
      <Link to={`/teams/${game.teamId}`} className="link text-sm">
        ← Back to roster
      </Link>

      {/* scoreboard */}
      <div className="rounded-2xl bg-brand p-6 text-cream-light shadow-md">
        <div className="flex items-center justify-between text-center">
          <div className="flex-1">
            <p className="text-sm font-semibold tracking-widest uppercase opacity-80">Us</p>
            <p className="text-6xl font-extrabold">{score.us}</p>
          </div>
          <p className="text-3xl font-bold opacity-60">–</p>
          <div className="flex-1">
            <p className="truncate text-sm font-semibold tracking-widest uppercase opacity-80">
              {game.opponentName}
            </p>
            <p className="text-6xl font-extrabold">{score.them}</p>
          </div>
        </div>
        {game.isComplete && (
          <p className="mt-3 text-center text-sm font-bold tracking-widest uppercase">Final</p>
        )}
        {!game.isComplete && !canEdit && (
          <p className="mt-3 text-center text-sm font-semibold opacity-80">
            ● Live · updates every few seconds
          </p>
        )}
      </div>

      {errorMessage && <p className="text-sm font-medium text-brand">{errorMessage}</p>}

      {/* owner only, while the game is live */}
      {canEdit && !game.isComplete && (
        <>
          {players.length === 0 ? (
            <p className="text-muted">
              This team has no players yet.{' '}
              <Link to={`/teams/${game.teamId}`} className="link">
                Add some to the roster
              </Link>{' '}
              first.
            </p>
          ) : (
            <>
              {/* player buttons */}
              <section>
                <p className="mb-3 text-lg font-semibold">{instruction}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {players.map((player) => (
                    <button
                      key={player.id}
                      onClick={() => handlePlayerTap(player)}
                      className={
                        player.id === discHolderId
                          ? 'rounded-xl border-2 border-brand bg-brand p-4 font-bold text-cream-light shadow-md'
                          : 'card p-4 font-semibold transition-colors hover:border-brand'
                      }
                    >
                      {player.name}
                      {player.jerseyNumber !== null && (
                        <span className="ml-1 font-normal opacity-70">#{player.jerseyNumber}</span>
                      )}
                    </button>
                  ))}
                </div>
              </section>

              {/* event buttons */}
              <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  onClick={() => setTapMode(tapMode === 'goal' ? 'pass' : 'goal')}
                  disabled={discHolderId === null}
                  className={`btn-primary py-3 ${tapMode === 'goal' ? 'ring-4 ring-brand/30' : ''}`}
                >
                  {EVENT_TYPE_LABELS.goal}
                </button>
                <button
                  onClick={handleTurnover}
                  disabled={discHolderId === null || isSaving}
                  className="btn-outline py-3"
                >
                  {EVENT_TYPE_LABELS.turnover}
                </button>
                <button
                  onClick={() => setTapMode(tapMode === 'block' ? 'pass' : 'block')}
                  className={
                    tapMode === 'block'
                      ? 'btn-primary py-3 ring-4 ring-brand/30'
                      : 'btn-outline py-3'
                  }
                >
                  {EVENT_TYPE_LABELS.block}
                </button>
                <button
                  onClick={() => logEvent('opponent_goal')}
                  disabled={isSaving}
                  className="btn-outline py-3"
                >
                  {EVENT_TYPE_LABELS.opponent_goal}
                </button>
                <button
                  onClick={handleUndo}
                  disabled={events.length === 0 || isSaving}
                  className="btn-quiet py-3"
                >
                  ↶ Undo
                </button>
                <button onClick={handleEndGame} className="btn-quiet py-3">
                  End Game
                </button>
              </section>
            </>
          )}
        </>
      )}

      {/* recent events */}
      <section>
        <h2 className="section-title">Recent Events</h2>
        {recentEvents.length === 0 ? (
          <p className="text-muted">Nothing logged yet.</p>
        ) : (
          <ul className="card divide-y divide-cream-dark">
            {recentEvents.map((event) => (
              <li
                key={event.id}
                className={`px-4 py-2 ${event.type === 'goal' ? 'font-bold text-brand' : ''}`}
              >
                {describeEvent(event, players)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// e.g. "Alex → Sam"
function describeEvent(event: GameEvent, players: Player[]): string {
  function nameOf(playerId: string | null) {
    return players.find((player) => player.id === playerId)?.name ?? 'Unknown';
  }

  switch (event.type) {
    case 'pass':
      return `${nameOf(event.playerId)} → ${nameOf(event.receiverId)}`;
    case 'goal':
      return `GOAL: ${nameOf(event.playerId)} → ${nameOf(event.receiverId)}`;
    case 'turnover':
      return `Turnover by ${nameOf(event.playerId)}`;
    case 'block':
      return `Block by ${nameOf(event.playerId)}`;
    case 'opponent_goal':
      return 'Opponent scored';
  }
}
