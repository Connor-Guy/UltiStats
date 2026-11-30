import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Player } from '../types';
import { updatePlayer } from '../db/db';
import { getErrorMessage } from '../helpers/errors';

interface PlayerRowProps {
  player: Player;
  canEdit: boolean; // only the team's owner sees the Edit button
}

// One player in the roster list. Shows the name and number normally, and
// switches to a small form when you click "Edit".
export default function PlayerRow({ player, canEdit }: PlayerRowProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(player.name);
  const [jerseyNumber, setJerseyNumber] = useState(player.jerseyNumber?.toString() ?? '');
  const [errorMessage, setErrorMessage] = useState('');

  function startEditing() {
    // Start the form with the player's current values.
    setName(player.name);
    setJerseyNumber(player.jerseyNumber?.toString() ?? '');
    setErrorMessage('');
    setIsEditing(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed === '') return;

    const number = jerseyNumber.trim() === '' ? null : parseInt(jerseyNumber, 10);
    try {
      await updatePlayer(player.id, trimmed, number);
      await queryClient.invalidateQueries({ queryKey: ['players', player.teamId] });
      setIsEditing(false);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  if (isEditing) {
    return (
      <li className="card border-brand p-3">
        <form onSubmit={handleSave} className="flex gap-2">
          <input
            className="input min-w-0 flex-[2]"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            autoFocus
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
          <button type="submit" className="btn-primary px-3">
            Save
          </button>
          <button type="button" onClick={() => setIsEditing(false)} className="btn-quiet px-3">
            Cancel
          </button>
        </form>
        {errorMessage && <p className="mt-2 text-sm text-brand">{errorMessage}</p>}
      </li>
    );
  }

  return (
    <li className="card flex items-center justify-between p-4">
      <div className="flex items-center gap-3">
        {/* Jersey number in a small circle */}
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-cream-light">
          {player.jerseyNumber ?? '–'}
        </span>
        <span className="text-lg font-semibold">{player.name}</span>
      </div>
      {canEdit && (
        <button onClick={startEditing} className="link text-sm">
          Edit
        </button>
      )}
    </li>
  );
}
