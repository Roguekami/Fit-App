# FitApp

Nigerian-first fitness and nutrition PWA. 18+. Injury-aware training, Nigerian food logging with local portions (hand, cooking spoon, wrap), fasting with real safeguards, and small accountability groups (up to 10 people).

**Shipping as a PWA first, native later** — both from this same Expo Router codebase.

## Run it locally

```bash
npm install
npx expo start          # dev menu
npm run web             # web / PWA
```

Needs Node 20+ and the Supabase keys in `.env.local` (ask Ehimen).

## Where things live

| Path | What |
|---|---|
| `src/app/` | Routes (Expo Router). Every file is a screen |
| `src/data/` | The one data layer. Mock now, Supabase later. Screens never call Supabase directly |
| `src/theme/` | Tokens, Archivo, typography helpers |
| `src/components/ui/` | Button, Card, Toast, Sheet, Skeleton, etc. |
| `src/hooks/` | React hooks (auth, profile gate, habits) |
| `supabase/` | Schema, RLS policies, seeds |
| `assets/fonts/` | Archivo TTFs, bundled so the app works offline |

## Docs

Read these before any work.

| Doc | Read it when |
|---|---|
| `CLAUDE.md` | Every Claude Code chat. The non-negotiables |
| `FitApp-Build.md` | Which stage we're on and what each prompt does |
| `FitApp-Open-Questions.md` | A product question comes up |
| `AGENTS.md` | Expo SDK 58 rules |

The full design and decisions live in the Claude project "Fit app" (`FitApp-Design.md`, `FitApp-Decisions-and-Open-Questions.md`, `FitApp-PRD-and-Roadmap.md`). When those drift from the repo copies, the project versions win.

Design canvas: https://claude.ai/code/artifact/6bc4db7b-c3d6-466b-9f1f-ff9dc8a771f7

## Current stage

See `FitApp-Build.md`. Work on the branch for the current stage, never master.
