import { Link, Route, Routes } from 'react-router';
import TeamListPage from './pages/TeamListPage';
import RosterPage from './pages/RosterPage';
import GamePage from './pages/GamePage';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-blue-300 text-black">
        <div className="mx-auto max-w-2xl px-4 py-3">
          <Link to="/" className="text-xl font-bold">
            UltiStats - The Ultimate Frisbee Stat Tracker
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl p-4">
        {/* Each URL shows a different page. ":teamId" is filled in from the URL. */}
        <Routes>
          <Route path="/" element={<TeamListPage />} />
          <Route path="/teams/:teamId" element={<RosterPage />} />
          <Route path="/games/:gameId" element={<GamePage />} />
        </Routes>
      </main>
    </div>
  );
}
