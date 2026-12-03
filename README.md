# UltiStats

A web app for tracking ultimate frisbee stats from the sideline. Log every pass, goal, turnover and block live during a game, and every player's stats get calculated from the play-by-play.

<p>
  <img src="docs/game.png" alt="Live game tracking" width="49%" />
  <img src="docs/roster.png" alt="Team roster" width="49%" />
</p>

## Features

- **Live stat tracking**: tap who has the disc, tap who caught it. Goals, assists, turnovers, blocks and completions are all logged pass by pass.
- **Undo**: removes the last event if you tap the wrong player.
- **Teams and rosters**: create teams, add players, and edit names and jersey numbers.
- **Accounts**: sign up with email and password. Only a team's owner can edit it, and anyone can view it.
- **Live spectating**: other people can follow a game as it happens.

## Tech Stack

| | |
|---|---|
| **Frontend** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS v4 |
| **Routing** | React Router |
| **Data fetching** | TanStack Query |
| **Backend** | Supabase (PostgreSQL, Auth, Row Level Security) |
| **Testing** | Vitest |
| **Linting** | ESLint |

## How It Works

### Event log instead of stat counters
The app never stores totals like "goals: 3". Every game is a list of events:

| type | player | receiver |
|---|---|---|
| pass | Alex | Sam |
| pass | Sam | Jordan |
| goal | Jordan | Alex |

Stats, the score and who's holding the disc are all calculated from this list with pure functions (`src/helpers/stats.ts`, unit tested). This makes undo simple (just delete the last event), it keeps pass-flow data for later analysis, and the same functions work for a single game, a tournament or a whole season.

### Security
- **Row Level Security** policies in Postgres (`supabase/schema.sql`) let anyone read data, but only a team's owner can change it. The rules run in the database, so they can't be bypassed from the browser.
- **Passwords and emails** are handled by Supabase Auth and are never stored in the app's tables. Teams only reference users by an ID.
- **Login errors are generic**, so they don't reveal which emails have accounts.
- **The production build has a Content Security Policy** that blocks injected scripts (XSS).
- **Only the publishable key is used.** The app refuses to start if a secret key is ever configured.

## Getting Started

### 1. Install
```bash
git clone https://github.com/Connor-Guy/UltiStats.git
cd UltiStats
npm install
```

### 2. Set up Supabase (free plan)
1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in your project URL and **publishable** key (Project Settings → API Keys).

### 3. Run
```bash
npm run dev
```
Then open http://localhost:5173.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm test` | Run unit tests |
| `npm run lint` | Lint the code |
| `npm run typecheck` | Type-check only |

## Project Structure

```
src/
  pages/        one file per screen (teams, roster, live game, login)
  components/   reusable UI pieces
  db/           all database queries
  helpers/      stat calculations (+ tests)
  auth/         login state
supabase/
  schema.sql    tables + security policies
  updates/      changes for existing databases
```

## Roadmap

- [ ] Player stats tables (per game and season totals)
- [ ] Tournaments (group games and combine stats)
- [ ] Charts (goals/assists per player, who throws to who the most)
- [ ] Deploy online
- [ ] Offline support for fields with bad signal

## Background

This started as a React Native (Expo) app. I moved it to a React web app so it runs on any phone or laptop without installing anything, and so it's easy to share with a link.
