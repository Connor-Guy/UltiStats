import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { createGame, createPlayer, getGamesByTeam, getPlayersByTeam, getTeam } from '../db/db';
import PlayerRow from '../components/PlayerRow';

export default function RosterPage() {
  // The team id comes from the URL: /teams/<teamId>
  const { teamId = '' } = useParams();
  const navigate = useNavigate();

  const team = useLiveQuery(() => getTeam(teamId), [teamId]);
  const players = useLiveQuery(() => getPlayersByTeam(teamId), [teamId], []);
  const games = useLiveQuery(() => getGamesByTeam(teamId), [teamId], []);

  const [playerName, setPlayerName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [opponentName, setOpponentName] = useState('');

  async function handleAddPlayer(event: FormEvent) {
    event.preventDefault();
    const trimmed = playerName.trim();
    if (trimmed === '') return;

    const number = jerseyNumber.trim() === '' ? null : parseInt(jerseyNumber, 10);
    await createPlayer(teamId, trimmed, number);
    setPlayerName('');
    setJerseyNumber('');
  }

  async function handleStartGame(event: FormEvent) {
    event.preventDefault();
    const trimmed = opponentName.trim();
    if (trimmed === '') return;

    const gameId = await createGame(teamId, trimmed);
    navigate(`/games/${gameId}`);
  }

  if (team === undefined) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link to="/" className="text-sm text-blue-600 hover:underline">
          ← All teams
        </Link>
        <h1 className="text-2xl font-bold">{team.name}</h1>
      </div>

      {/* --- Start a game --- */}
      <section>
        <h2 className="mb-2 text-lg font-semibold">New Game</h2>
        <form onSubmit={handleStartGame} className="flex gap-2">
          <input
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
            placeholder="Opponent name"
            value={opponentName}
            onChange={(e) => setOpponentName(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700"
          >
            Start Game
          </button>
        </form>
      </section>

      {/* --- Roster --- */}
      <section>
        <h2 className="mb-2 text-lg font-semibold">Roster</h2>
        <form onSubmit={handleAddPlayer} className="mb-4 flex gap-2">
          <input
            className="min-w-0 flex-[2] rounded-lg border border-gray-300 px-3 py-2"
            placeholder="Player name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
          />
          <input
            className="w-20 rounded-lg border border-gray-300 px-3 py-2"
            placeholder="#"
            type="number"
            min={0}
            max={999}
            value={jerseyNumber}
            onChange={(e) => setJerseyNumber(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Add
          </button>
        </form>

        {players.length === 0 ? (
          <p className="text-center text-gray-500">No players yet. Add your roster above.</p>
        ) : (
          <ul className="space-y-2">
            {players.map((player) => (
              <PlayerRow key={player.id} player={player} />
            ))}
          </ul>
        )}
      </section>

      {/* --- Past games --- */}
      {games.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Games</h2>
          <ul className="space-y-2">
            {games.map((game) => (
              <li key={game.id}>
                <Link
                  to={`/games/${game.id}`}
                  className="flex justify-between rounded-lg bg-white p-4 shadow-sm hover:bg-gray-100"
                >
                  <span>vs {game.opponentName}</span>
                  <span className="text-gray-500">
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
