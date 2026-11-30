import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createGame, createPlayer, getGamesByTeam, getPlayersByTeam, getTeam } from '../db/db';
import { useAuth } from '../auth/authContext';
import { getErrorMessage } from '../helpers/errors';
import PlayerRow from '../components/PlayerRow';

export default function RosterPage() {
  // The team id comes from the URL: /teams/<teamId>
  const { teamId = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const teamQuery = useQuery({ queryKey: ['team', teamId], queryFn: () => getTeam(teamId) });
  const playersQuery = useQuery({
    queryKey: ['players', teamId],
    queryFn: () => getPlayersByTeam(teamId),
  });
  const gamesQuery = useQuery({ queryKey: ['games', teamId], queryFn: () => getGamesByTeam(teamId) });

  const [playerName, setPlayerName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [opponentName, setOpponentName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleAddPlayer(event: FormEvent) {
    event.preventDefault();
    const trimmed = playerName.trim();
    if (trimmed === '') return;

    const number = jerseyNumber.trim() === '' ? null : parseInt(jerseyNumber, 10);
    try {
      await createPlayer(teamId, trimmed, number);
      setPlayerName('');
      setJerseyNumber('');
      setErrorMessage('');
      await queryClient.invalidateQueries({ queryKey: ['players', teamId] });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  async function handleStartGame(event: FormEvent) {
    event.preventDefault();
    const trimmed = opponentName.trim();
    if (trimmed === '') return;

    try {
      const gameId = await createGame(teamId, trimmed);
      await queryClient.invalidateQueries({ queryKey: ['games', teamId] });
      navigate(`/games/${gameId}`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  if (teamQuery.isPending) {
    return <p className="text-muted">Loading...</p>;
  }
  if (teamQuery.isError) {
    return <p className="text-brand">Couldn't load team: {getErrorMessage(teamQuery.error)}</p>;
  }

  const team = teamQuery.data;
  if (team === null) {
    return <p className="text-muted">Team not found.</p>;
  }

  const players = playersQuery.data ?? [];
  const games = gamesQuery.data ?? [];
  // Only the person who created the team can change it.
  const canEdit = user?.id === team.ownerId;

  return (
    <div className="space-y-10">
      <div>
        <Link to="/" className="link text-sm">
          ← All teams
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold">{team.name}</h1>
      </div>

      {errorMessage && <p className="text-sm font-medium text-brand">{errorMessage}</p>}

      {/* --- Start a game (owner only) --- */}
      {canEdit && (
        <section>
          <h2 className="section-title">New Game</h2>
          <form onSubmit={handleStartGame} className="flex gap-2">
            <input
              className="input flex-1"
              placeholder="Opponent name"
              maxLength={100}
              value={opponentName}
              onChange={(e) => setOpponentName(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              Start Game
            </button>
          </form>
        </section>
      )}

      {/* --- Roster --- */}
      <section>
        <h2 className="section-title">Roster</h2>
        {canEdit && (
          <form onSubmit={handleAddPlayer} className="mb-4 flex gap-2">
            <input
              className="input min-w-0 flex-[2]"
              placeholder="Player name"
              maxLength={100}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
            />
            <input
              className="input w-20"
              placeholder="#"
              type="number"
              min={0}
              max={999}
              value={jerseyNumber}
              onChange={(e) => setJerseyNumber(e.target.value)}
            />
            <button type="submit" className="btn-outline">
              Add
            </button>
          </form>
        )}

        {players.length === 0 ? (
          <p className="py-6 text-center text-muted">
            {canEdit ? 'No players yet. Add your roster above.' : 'No players yet.'}
          </p>
        ) : (
          <ul className="space-y-2">
            {players.map((player) => (
              <PlayerRow key={player.id} player={player} canEdit={canEdit} />
            ))}
          </ul>
        )}
      </section>

      {/* --- Past games --- */}
      {games.length > 0 && (
        <section>
          <h2 className="section-title">Games</h2>
          <ul className="space-y-2">
            {games.map((game) => (
              <li key={game.id}>
                <Link
                  to={`/games/${game.id}`}
                  className="card flex items-center justify-between p-4 transition-colors hover:border-brand"
                >
                  <span className="font-semibold">vs {game.opponentName}</span>
                  <span className="text-sm text-muted">
                    {game.isComplete ? 'Final · ' : 'Live · '}
                    {new Date(game.date).toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
