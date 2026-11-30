import { Link, Route, Routes } from 'react-router';
import { useAuth } from './auth/authContext';
import { supabase } from './lib/supabase';
import TeamListPage from './pages/TeamListPage';
import RosterPage from './pages/RosterPage';
import GamePage from './pages/GamePage';
import LoginPage from './pages/LoginPage';

export default function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="bg-brand text-cream-light shadow-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="block">
            <span className="text-4xl font-extrabold tracking-tight">UltiStats</span>
            <span className="ml-3 text-xl font-medium opacity-80">
              The Ultimate Frisbee Stat Tracker
            </span>
          </Link>

          {/* Log in / log out */}
          {user ? (
            <div className="flex shrink-0 items-center gap-3 text-sm">
              <span className="hidden opacity-80 sm:inline">{user.email}</span>
              <button
                onClick={() => supabase.auth.signOut()}
                className="rounded-lg border border-cream-light/60 px-3 py-1 font-semibold hover:bg-brand-dark"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="shrink-0 rounded-lg bg-cream-light px-3 py-1 text-sm font-semibold text-brand hover:bg-cream"
            >
              Log in
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {/* Each URL shows a different page. ":teamId" is filled in from the URL. */}
        <Routes>
          <Route path="/" element={<TeamListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/teams/:teamId" element={<RosterPage />} />
          <Route path="/games/:gameId" element={<GamePage />} />
        </Routes>
      </main>
    </div>
  );
}
