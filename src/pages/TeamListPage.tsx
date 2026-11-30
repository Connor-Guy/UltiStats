import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { createTeam, getTeams } from '../db/db';

export default function TeamListPage() {
  // useLiveQuery re-runs the query whenever the data changes, so the list
  // updates by itself after we add a team. The last argument ([]) is what
  // it returns while the data is still loading.
  const teams = useLiveQuery(() => getTeams(), [], []);
  const [teamName, setTeamName] = useState('');

  async function handleAddTeam(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    const trimmed = teamName.trim();
    if (trimmed === '') return;

    await createTeam(trimmed);
    setTeamName('');
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">My Teams</h1>

      <form onSubmit={handleAddTeam} className="mb-6 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Team name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-300 px-4 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      {teams.length === 0 ? (
        <p className="mt-8 text-center text-gray-500">No teams yet. Create one above.</p>
      ) : (
        <ul className="space-y-2">
          {teams.map((team) => (
            <li key={team.id}>
              <Link
                to={`/teams/${team.id}`}
                className="block rounded-lg bg-white p-4 text-lg font-medium shadow-sm hover:bg-gray-100"
              >
                {team.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
