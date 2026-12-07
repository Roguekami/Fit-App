# FitApp: build plan

Read before writing any prompt. The chat-side copy in the Claude project is the source of truth; this one is kept in the repo so Claude Code sees it in every chat.

**Current stage: 1 (Foundation). Branch: `stage-1-foundation`.**

## Approach

| Decision | Why |
|---|---|
| Keep the existing repo. Build the PWA on one branch per stage, starting with `stage-1-foundation`. Nothing is wiped | Auth, profile gate, Supabase types and seeds, injuries and habits code all work and carry over; Expo Router exports the same code to the web |
| Frontend first with mock data; auth stays real | Lets the screens be built and tested before the backend work |
| One data layer in `src/data/`: screens only call functions like `getTodaySession()`; a mock version now, a Supabase version later | Swap the backend without touching screens |
| Backend stays Supabase for v1 | Plain Postgres underneath, open source (can self-host), data exportable; auth, row-level security, storage and realtime already set up |
| Django later for the admin side (food verification, moderation) on the same Postgres, or for a full move if FitApp outgrows Supabase | Django admin is the best fit for admin tools; not worth rebuilding auth and realtime now |

Workflow: Claude Code in the terminal writes the code. Chat Claude writes one complete prompt per stage, reviews the report, gives SQL to run. Ehimen tests on his phone.

## Stages

| # | Stage | Branch | Scope | Status |
|---|---|---|---|---|
| 1 | Foundation | `stage-1-foundation` | PWA (manifest, icons, Workbox service worker, update toast), design tokens, Archivo bundled, base components (button, header, pinned bar, card, row, toast, sheet, skeleton, offline line), floating nav with sliding active circle and bounce, Quick log in place with fold in and out, iPhone install guide | In progress |
| 2 | Onboarding | `stage-2-onboarding` | Branching onboarding in 4 parts with milestones, sign-in reskin, When will you train, You're set. Starts the `src/data/` mock layer | Not started |
| 3 | Home and training loop | `stage-3-training` | Home, plan library, plan preview, build your own plan, session logger, rest, Session done, share card | Not started |
| 4 | Injuries and goals | `stage-4-injuries-goals` | Reskin the built screens, add swap logic in sessions | Not started |
| 5 | Groups | `stage-5-groups` | Create, join, check in, invite, group page, group posts with photos | Not started |
| 6 | Progress and Menu | `stage-6-progress-menu` | Charts, recaps, weight, settings, help | Not started |
| 7 | Fasting | `stage-7-fasting` | Timer, check-ins, safety check, religious fasts | Not started |
| 8 | Food and water | `stage-8-food-water` | Search, categories, logging, hand portions. Waits on verified food data | Not started |

## Repo state at the start of Stage 1 (7 Dec)

Still the 26 Nov native build: Expo SDK 58, default tab bar, Ionicons, colours hard-coded per screen, no theme file, no PWA setup, no Archivo. Auth, profile gate, 18+ check, injuries body graph, habits, 120 exercises seeded all work and carry over.
