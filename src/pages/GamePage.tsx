import { Link, useParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { getEventsByGame, getGame } from '../db/db';
import { calculateScore } from '../helpers/stats';

// Placeholder: the live stat-tracking screen gets built here next.
export default function GamePage() {
  const { gameId = '' } = useParams();

  const game = useLiveQuery(() => getGame(gameId), [gameId]);
  const events = useLiveQuery(() => getEventsByGame(gameId), [gameId], []);

  if (game === undefined) {
    return <p className="text-gray-500">Loading...</p>;
  }

  const score = calculateScore(events);

  return (
    <div>
      <Link to={`/teams/${game.teamId}`} className="text-sm text-blue-600 hover:underline">
        ← Back to roster
      </Link>
      <h1 className="text-2xl font-bold">vs {game.opponentName}</h1>
      <p className="mt-2 text-4xl font-bold">
        {score.us} – {score.them}
      </p>
      <p className="mt-6 text-gray-500">Live stat tracking is coming next.</p>
    </div>
  );
}
