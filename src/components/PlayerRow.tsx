import { useState, type FormEvent } from 'react';
import type { Player } from '../types';
import { updatePlayer } from '../db/db';

// One player in the roster list. Shows the name and number normally, and
// switches to a small form when you click "Edit".
export default function PlayerRow({ player }: { player: Player }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(player.name);
  const [jerseyNumber, setJerseyNumber] = useState(player.jerseyNumber?.toString() ?? '');

  function startEditing() {
    // Start the form with the player's current values.
    setName(player.name);
    setJerseyNumber(player.jerseyNumber?.toString() ?? '');
    setIsEditing(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed === '') return;

    const number = jerseyNumber.trim() === '' ? null : parseInt(jerseyNumber, 10);
    await updatePlayer(player.id, trimmed, number);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <li className="rounded-lg bg-white p-3 shadow-sm">
        <form onSubmit={handleSave} className="flex gap-2">
          <input
            className="min-w-0 flex-[2] rounded-lg border border-gray-300 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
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
            className="rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="rounded-lg bg-gray-200 px-3 py-2 font-semibold hover:bg-gray-300"
          >
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between rounded-lg bg-white p-4 shadow-sm">
      <span className="text-lg font-medium">{player.name}</span>
      <div className="flex items-center gap-4">
        {player.jerseyNumber !== null && (
          <span className="text-gray-500">#{player.jerseyNumber}</span>
        )}
        <button onClick={startEditing} className="text-sm text-blue-600 hover:underline">
          Edit
        </button>
      </div>
    </li>
  );
}
