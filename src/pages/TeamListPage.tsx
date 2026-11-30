import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createTeam, getTeams } from '../db/db';
import { useAuth } from '../auth/authContext';
import { getErrorMessage } from '../helpers/errors';
import type { Team } from '../types';

export default function TeamListPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // useQuery loads the teams and gives us loading/error info.
  // queryKey is the name of this data in the cache.
  const teamsQuery = useQuery({ queryKey: ['teams'], queryFn: getTeams });

  const [teamName, setTeamName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleAddTeam(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    const trimmed = teamName.trim();
    if (trimmed === '') return;

    try {
      await createTeam(trimmed);
      setTeamName('');
      setErrorMessage('');
      // Tell TanStack Query the team list changed, so it loads it again.
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  if (teamsQuery.isPending) {
    return <p className="text-muted">Loading...</p>;
  }
  if (teamsQuery.isError) {
    return <p className="text-brand">Couldn't load teams: {getErrorMessage(teamsQuery.error)}</p>;
  }

  const allTeams = teamsQuery.data;
  const myTeams = allTeams.filter((team) => team.ownerId === user?.id);
  const otherTeams = allTeams.filter((team) => team.ownerId !== user?.id);

  return (
    <div className="space-y-10">
      {user ? (
        <section>
          <h1 className="mb-6 text-3xl font-extrabold">My Teams</h1>

          <form onSubmit={handleAddTeam} className="mb-2 flex gap-2">
            <input
              className="input flex-1"
              placeholder="Team name"
              maxLength={100}
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              Add
            </button>
          </form>
          {errorMessage && <p className="text-sm text-brand">{errorMessage}</p>}

          {myTeams.length === 0 ? (
            <p className="mt-8 text-center text-muted">No teams yet. Create one above.</p>
          ) : (
            <TeamList teams={myTeams} />
          )}
        </section>
      ) : (
        <div className="card p-6 text-center">
          <p className="mb-3 text-lg font-semibold">Track stats for your own team</p>
          <Link to="/login" className="btn-primary inline-block">
            Log in or create an account
          </Link>
        </div>
      )}

      {otherTeams.length > 0 && (
        <section>
          <h2 className="section-title">{user ? 'Other Teams' : 'All Teams'}</h2>
          <TeamList teams={otherTeams} />
        </section>
      )}
    </div>
  );
}

function TeamList({ teams }: { teams: Team[] }) {
  return (
    <ul className="mt-4 space-y-3">
      {teams.map((team) => (
        <li key={team.id}>
          <Link
            to={`/teams/${team.id}`}
            className="card flex items-center justify-between p-4 text-lg font-semibold transition-colors hover:border-brand"
          >
            {team.name}
            <span className="text-brand">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
