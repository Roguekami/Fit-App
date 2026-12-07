# CLAUDE.md

Read this first every chat. Everything here is a hard rule unless Ehimen says otherwise in the chat.

## What FitApp is

Nigerian-first fitness and nutrition PWA. 18+. Built for sustainable, long-term consistency, not hardcore gym culture. Injury-aware training, Nigerian food logging with local portions, fasting with real safeguards, small accountability groups up to 10 people.

## Stack

Expo SDK 58 with Expo Router, TypeScript strict. Supabase (Postgres, Auth, Storage, Realtime, Row-Level Security). React Native 0.88, React 19, Reanimated 4. Ships as a PWA first via `expo export -p web`; native later from the same codebase.

Repo: github.com/Roguekami/Fit-App. Supabase project `qwignnfmwxtoeambfezn` (Frankfurt, free tier).

Also read `AGENTS.md`: Expo breaks APIs each SDK, so fetch the versioned docs before any Expo, EAS or React Native call.

## Non-negotiables

- PWA first, native later, one codebase. Do not fork or duplicate screens for web.
- Every screen reads and writes through `src/data/`. Mock now, Supabase later. Screens never import `supabase` directly.
- Auth is real from day one (email code, Google). Do not mock sign-in.
- Design tokens only. Colours, fonts, radius live in `src/theme/`; never hard-code a hex or a font name in a screen.
- Flat design: no gradients, shadows or blur. Font weights 400 and 500 only. Sentence case. No em or en dashes.
- The only accent colour is ox-blood `#6B2737`. Amber is for safety only (injuries, fasting warnings, calorie overshoot). No red.
- Archivo is the one font family. Bundled with the app, swap-loaded, size-adjusted fallback. Headlines never wrap on purpose; shorten the wording before fixing heights.
- Touch targets 44 px minimum. 20 px side padding. Radius 16 for cards, 28 for buttons.
- No emoji in the UI.
- Reduced motion turns every animation into a short fade.
- Works offline for anything about today: Home, sessions, injuries, goals, water, fasting timer. Anything that needs other people or a big catalogue (plan library, group feed, community foods) can grey out when offline, but never blocks what's already on the phone.
- 18+ only. Injuries, fasting, body weight, calories, goals are strictly private.
- "Guidance, not medical advice" wherever health is involved.

## Packages and npm

- NEVER run `npm audit fix --force`. It broke the project once.
- Install Expo packages with `npx expo install <pkg>`, then `npx expo install --fix`. Never upgrade or remove packages unless the task says so.
- `.npmrc` has `legacy-peer-deps=true`. Do not remove it.
- Before any install run `npm install --dry-run`; if it plans to remove packages, stop and tell me. Recovery: revert package.json and package-lock.json, `npm ci`, `npx expo start -c`.
- `@react-native/babel-preset`, `@react-native/metro-config` and `@react-native/metro-babel-transformer` are pinned as dev dependencies so an install cannot delete them and break bundling. Keep them there, on the same version as `react-native`.

## Secrets

- `.env` holds `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. It is gitignored. Never commit it, never print keys, never prefix the service role key with `EXPO_PUBLIC_`.

## Safety rules

- Run `git status` before starting, and again before any destructive command. If the tree is not clean at the start, stop and tell Ehimen.
- Do not change RLS policies, grants, triggers or tables unless the task says so. Give SQL to run instead.

## Code helpers

- Errors: use `describeError` / `logError` from `src/lib/errors.ts`. Never show `[object Object]`.
- Double taps: `useSafeNavigate` for navigation, `useSubmitLock` on every save button.

## Database and seed

- `src/types/database.types.ts` is hand-patched (type generation fails on Windows). Keep it in sync when the schema changes.
- A Postgres 42501 "permission denied" means a missing GRANT, not a bad key. A bad key is a 401. Do not add or change API keys to fix a 42501.
- The exercise catalogue source of truth is `scripts/data/exercise-seed.json`. Change data there and re-run `npm run seed:exercises`, never edit rows directly.

## Project facts and dev scripts

- Ehimen tests on an Android phone with Expo Go. You cannot run the app on a device, so never claim a UI works there; say what to check.
- Supabase redirect URLs: `exp://**` and `fitapp://auth-callback`.
- `tsconfig.json` includes `src/**/*.ts` plus tsx and Expo types; `scripts/` is outside the typecheck on purpose (no `@types/node`).
- `npm run otp -- <email>`: sign in without email. `--dob=YYYY-MM-DD` creates a complete user. `--delete` only on `@example.com` or `+test` emails.
- `npm run seed:exercise-images` then `npm run seed:exercises` (`--dry-run` supported).

## Workflow

Claude Code writes the code. Chat Claude writes one complete prompt per stage; Ehimen pastes it here. Follow the prompt exactly, lint and typecheck before declaring done, report back with files changed, anything you deviated from and why, and how Ehimen tests it on his phone.

Work on the branch named at the top of `FitApp-Build.md` for the current stage. Never master. Commit when done, do not push unless asked.

Every commit is authored by Ehimen David <emperordavidehimen@gmail.com>, with no `Co-Authored-By` line at all. The agent writes the code, but the commit stands under Ehimen's name. Before committing, check the repo's `user.name` and `user.email` match.

## When something is unclear

Check `FitApp-Build.md` for the current stage, `FitApp-Design.md` in the Claude project for the look, `FitApp-Open-Questions.md` for product calls. If a design detail isn't covered, ask Ehimen rather than guessing. For backend questions not yet answered, ask: the backend is Supabase for v1 and switching is a deliberate decision, not a one-off.

## What exists

As of the last commit on master: auth (email code and Google), profile gate, 18+ check, five-tab shell with the default tab bar, injuries with body graph, daily intention, habits, 120 exercises seeded. Colours hard-coded per screen, no theme file, no PWA setup, no Archivo. Stage 1 fixes all of that.
