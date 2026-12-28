# WORLD QUEST

Explore. Learn. Master. A bilingual (English/Arabic) geography game built with Next.js, React, TypeScript, Tailwind CSS and Motion.

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

With no environment variables the app runs in guest mode and saves progress in the browser.

## Build and test

```bash
npm run build && npm start
npm run lint
npm run typecheck    # run after a build so Next's types exist
npm test             # unit tests and the SQL migration in an in-process Postgres
npx playwright install chromium
npm run test:e2e     # needs a finished build; set CHROME_PATH to use your own Chrome
npm run data         # regenerate country data, shapes and flags
```

## Connect Supabase (optional)

1. Create a project at supabase.com.
2. Run `supabase/migrations/0001_init.sql` in the SQL editor (or `supabase db push`).
3. Under Authentication → URL configuration, set the site URL and allow `<site>/auth/reset` as a redirect.
4. Copy `.env.example` to `.env.local` and fill in:

| Variable | Where it is used |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser and server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser (protected by Row Level Security) |
| `SUPABASE_SERVICE_ROLE_KEY` | server only, for `/api/sessions`. Never expose it. |

5. Restart, and rebuild for production.

**This path has not been run against a live Supabase project.** The migration and its access rules are tested locally with a stand-in `auth` schema, and the server's score check is unit-tested. Sign-up, email links, sync and the online leaderboard need a manual pass before you rely on them.

## Deploy

On Vercel: import the repository, add the three variables if you use Supabase, deploy. Any Node host works with `npm run build && npm start`. A static-only host is not enough because of `/api/sessions`.

## Architecture

```
src/app/                  routes (one folder per page) and the score API
src/components/           UI: navigation, map, countries, game screen
src/features/game-engine  seeded questions, session state, scoring, server validation
src/features/progression  XP, levels, streaks, rewards, guest merge
src/features/challenges   daily challenge rotation
src/features/auth         Supabase calls
src/data/                 generated country data, trivia, achievements
src/lib/localization      en.ts, ar.ts (TypeScript enforces matching keys)
scripts/                  data pipeline (see docs/DATA.md)
supabase/migrations/      database schema and policies
```

Questions are rebuilt from a seed, so a refresh resumes the same round and the server can re-score answers itself.

## Rules

- Correct answer 100 XP; speed bonus 25 XP (under 5 s, or 3 s in World Rush); perfect round 250 XP.
- One-time bonuses: 200 XP per mode and difficulty passed at 70%+; 1000 XP per fully discovered continent; 300 XP per daily challenge.
- Level *n* starts at 250·n·(n−1) XP. Hard difficulty unlocks at level 3.
- A country is *discovered* by answering about it correctly. *Mark as learned* is a personal bookmark and gives no XP.
- Days, weeks and months use UTC.

## Known limitations

- **Cheating:** the server re-scores answers, but the country data ships to the browser, so a script could still answer perfectly. Competitive rankings would need server-issued questions.
- **Leaderboard** counts round XP (including speed and perfect bonuses), not the one-time bonuses.
- **Cloud saves** merge when you sign in; two devices playing at the same moment can overwrite each other's save. Ranked sessions are stored separately and are unaffected.
- A round finished while offline is saved on the device but is not re-sent to the leaderboard later.
- Country shapes: 164 of 195. Very small states and disputed outlines are left out; hard or continent rounds can draw from all difficulty levels, and Oceania rounds have 7 questions.
- Landmarks exist for a subset of countries. Country descriptions and facts are generated from the data (region, borders, size).
- A few less common language names appear in English in the Arabic view.
- Flag lookalikes beyond the near-identical pairs (Chad/Romania, Indonesia/Monaco) are not filtered.
- No background music, and no population figures (no dated source was bundled).
- React Hook Form and a map library were not needed: the forms are tiny, and the map is pre-rendered SVG.
- Screen readers and real phones have not been tested; layout was checked in Chrome at 360, 768 and 1440 px.
