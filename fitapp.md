# FitApp: Product Requirements and Build Roadmap

Last updated: 19 October 2026

A Nigerian-first fitness and nutrition app. Injury-aware training, Nigerian food logging with local portions, fasting with safeguards, and small accountability groups. Built for sustainable long-term consistency, not hardcore gym culture.

---

## 1. Product Overview

| Item | Decision |
|---|---|
| Audience | Nigeria-first, 18+ only |
| Positioning | Sustainable, long-term, injury-aware. Not hardcore gym culture. |
| Platform | React Native + Expo + TypeScript, Android and iOS |
| Testing | Android tested on device; iOS deferred until a real iPhone is available |
| Backend | Supabase (Postgres, Auth, Realtime, Storage, Row-Level Security) |
| Release model | Single v1 with food ready at launch (user food contribution included) |

### Differentiators (the moat)
- Nigerian food database with local portion units (ladle, wrap, cup, tuwo ball)
- Fasting with real safeguards (dry fasting excluded entirely)
- Injury-aware training with automatic exercise flagging and swaps
- Local pricing and payments (to be designed)

---

## 2. Design System

No gradients, no drop shadows, flat surfaces. Font weights 400 and 500 only. Sentence case throughout. No em dashes. Rounded cards, 16px corners. Minimalist, warm, inspired by Yoked's calm aesthetic.

### Colour tokens

| Token | Light | Dark |
|---|---|---|
| Background | #F2EDE4 | #16110F |
| Card | #FBF7EF | #221C1A |
| Primary text | #1F1A15 | #F2EDE4 |
| Secondary text | #78685A | #A0907D |
| Accent (ox-blood) | #6B2737 | #B04F62 |
| Accent tint | #EDDEE2 | #2E2024 |
| Warning / injury flag | #E89A2B | #F0AA3C |
| Success | #6B7A3E | #8A9A52 |
| Border | #E8DFD0 | #332A28 |

Rule: ox-blood is the brand accent (buttons, selected states, progress, active nav). Amber is reserved for safety signals only (injury flags, fasting warnings, calorie overshoot). The two never bleed into each other.

### Structure
- Five-tab bottom navigation: Home, Plans, Social, Progress, Menu
- Floating plus quick-log button between Social and Progress
- Food and fasting live under Plans and Progress
- Injury card on Home

---

## 3. Feature Specification

### 3.1 Account and onboarding
- Sign-in: email passwordless OTP, Google, Apple (Apple required because Google is offered)
- Minimum age: 18, hard gate at signup via date of birth
- Progressive onboarding: signup collects only email, date of birth. Everything else prompted contextually when a feature needs it.
- Progressive fields: sex, height, current weight, activity level, goal, experience level, eating style
- Goals: lose weight, maintain, build muscle
- Timezone auto-detected, user-overridable
- Units: metric default, imperial toggle

### 3.2 Training
- Global exercise catalogue curated by admin, plus per-user custom exercises
- Custom exercise creation requires tagging loaded body areas
- Custom exercises shareable (copy-on-share, tracks origin)
- Plans are templates with multiple days; sessions are dated real workouts (kept separate)
- Shared plans use fork-on-join: each receiver gets an independent editable copy
- Set logging: reps, weight, RPE, notes, actual rest, warmup flag
- Progress: all-time max weight and best-per-month, highest weight lifted (no estimated 1RM)
- Session swaps tracked with reason

### 3.3 Injury-aware training
- Body graph: tappable front/back silhouette, user taps painful area (maps to body_area enum)
- Body areas: knee, hip, ankle, foot, lower_back, upper_back, neck, shoulder, elbow, wrist, chest, abs_core, hamstring, groin, calf, shin, other
- Laterality: left, right, bilateral
- Severity: mild, moderate, severe (categorical)
- Status: active, healing, resolved (manual transitions, full history kept)
- Automatic flagging from exercise loaded_areas vs active/healing injuries
- Severity behaviour: mild warns, moderate suggests swap, severe blocks
- Swap suggestions automatic from category + movement pattern + loaded areas
- "Other" injuries: free text, general caution, no auto-flagging
- Strictly private, never surfaced to groups
- On shared plans, injury warnings render client-side per user only

### 3.4 Nigerian food logging
- Portion units users actually use (ladle, wrap, cup, piece, tuwo ball)
- Each food has its own default portion unit (jollof per cup, egusi per ladle, amala per wrap)
- Nigerian-first database, bundled offline
- Modifiers for oil level and protein where it matters
- Daily calorie and protein tracking against target
- Rule-based suggestions, no AI
- Two food sources: verified (admin-curated) and user-contributed
- User-contributed foods: private by default, opt-in to share with community, reportable for junk
- Verification badges: verified (green check), community estimate (amber), private (no badge)
- Promote-to-verified workflow when a community food hits 50+ unique loggers
- Search surfaces verified foods first

### 3.5 Eating styles
- Options: standard three meals, OMAD, 16:8, 18:6, religious, custom
- Meal slots derived from eating style
- Historical logs keep their original slot structure when style changes

### 3.6 Fasting with safeguards
- Types: intermittent 16:8, intermittent 18:6, OMAD, extended, water, religious
- Dry fasting excluded entirely (safety)
- One-time screening per type for fasts over 24h (blocks on medical, pregnancy, age, ED-history flags)
- Periodic check-ins during fasts over 20h (how do you feel: good/okay/dizzy/unwell)
- End-fast button available any time (two-tap confirm, user's decision)
- Religious fasting mode: scheduled, no restriction framing, no cap, passive marker
- Streak behaviour: eating-related habits pause during a fast; training and other habits evaluate normally
- Soft nudge against heavy training on day 2+ of a water fast
- All fasting data strictly private, never shown to groups

### 3.7 Accountability groups
- Small groups, capped at 10 members
- Open creation, 5-group cap per user
- Invite-only via shareable code
- Roles: owner and members only
- Daily check-ins: user picks what counts as showing up (trained, logged meals, hit a habit, custom)
- Group sees binary check-in only. Never fasting duration, body weight, or calorie numbers.
- Streaks per member, showed-up basis, pause for rest days, injuries, planned fasts
- Pokes: one per user per group per day, fixed template message
- End-of-day digest: "X of Y members checked in today"
- Leaving keeps history with name; account deletion anonymises to "Deleted user" but keeps activity
- Group chat parked for later

### 3.8 Habits
- Fitness and nutrition behaviours only (water, protein, calories, steps, training, sleep). Not sobriety or lifestyle quitting.
- Users pick from curated list or write their own within scope
- Auto-check from logged data where possible (protein, calories, training, steps, sleep); water is manual
- End-of-day evaluation, not real-time
- Habits can count toward group check-ins
- Water tracked as a default manual habit
- Shows both current streak and all-time total

### 3.9 Daily intentions
- Single-day goal the user writes in their own words
- User-picked reminder time (default afternoon)
- End-of-day prompt: did you hit it (yes/no)
- Private only, one per day, no streak
- "Make this a habit" button converts an intention into a proper recurring habit
- Historical intentions read-only

### 3.10 Health sync
- Pull-in only for v1 (no push out)
- Sources: Health Connect (Android, covers Samsung Health), Apple Health (iOS)
- Pulls: workouts, steps, weight, active energy burned, sleep
- Imported workouts become sessions with source = health_sync
- Permission granted once; revocation detected on next sync, shows reconnect state

### 3.11 Progress and body
- Body weight logged weekly or monthly (not daily)
- Calorie target recalculates as weight and goal change
- Dated calorie-target history kept so past daily totals stay accurate
- Charts: top weight per exercise, body-weight trend, injury timeline

### 3.12 Notifications
- Triggers: workout reminder, fasting check-in (safety, always on), end-fast approach, group check-in nudge, streak-at-risk, weekly digest, new group activity, group pokes, group digest
- Streak-at-risk fires 2 hours before the user's quiet-hours start, once per day, opt-out per habit
- Quiet hours default 22:00 to 07:00, every user has them, user-editable
- Fasting safety check-ins bypass quiet hours and toggles
- Per-category toggles: workouts, groups, system/safety (safety cannot be disabled)
- Tone: direct about your own habits, neutral about other people, never comparative
- Launch target: nail the basics (good copy, deep links, respect quiet hours, grouped notifications). Smart scheduling and rich actions in v1.1.

### 3.13 Animation and feedback
- Micro-interactions on every check-in (buttons bounce, circles fill, numbers tick up) via Reanimated
- Haptic feedback on check-ins and milestones via Expo Haptics
- Milestone confetti, reserved for: first training session; 7, 30, 70, 100-day streaks, then every 50 days (150, 200...); hitting weight goal; new PR on any exercise; completing a plan cycle
- Lottie animations and full celebratory screens parked for v1.1
- Sound effects skipped

### 3.14 Safety and privacy
- 18+ only
- Injuries, fasting, body weight, calories, habits, intentions all strictly private
- Groups see only what the user deliberately shares
- "Guidance, not medical advice" throughout
- NDPA compliance, consent, data deletion, and app-store health policies to be verified before launch

---

## 4. Tech Stack

| Layer | Tool |
|---|---|
| Mobile framework | React Native + Expo |
| Language | TypeScript (strict mode) |
| Navigation | Expo Router |
| State | Zustand or Jotai |
| Server state / cache | TanStack Query |
| Backend | Supabase |
| Database | Postgres (via Supabase) |
| Local database | expo-sqlite or WatermelonDB (offline logging) |
| Auth | Supabase Auth (email, Google, Apple) |
| Realtime | Supabase Realtime |
| File storage | Supabase Storage |
| Push | Expo Notifications + Expo Push |
| Health | react-native-health-connect (Android), react-native-health (iOS) |
| Charts | Victory Native or react-native-gifted-charts |
| Forms | React Hook Form + Zod |
| Animation | React Native Reanimated |
| Haptics | Expo Haptics |
| Icons | Lucide React Native or Tabler Icons |
| Dates | date-fns |
| Error tracking | Sentry (free tier) |
| Analytics | PostHog (free tier) |
| CI/CD | EAS Build + EAS Submit |

---

## 5. Data Model (live in Supabase, minus food)

| Area | Tables |
|---|---|
| User | profiles, user_settings, weight_log, calorie_targets |
| Training | exercises, custom_exercises, plans, plan_days, plan_exercises, sessions, session_exercises, session_sets |
| Injuries | injuries, injury_status_history |
| Groups | groups, group_memberships, group_shared_plans, group_check_ins, group_pokes |
| Habits | habits, habit_check_ins |
| Intentions | daily_intentions (to be created) |
| Fasting | fasting_sessions, fasting_screening, fasting_check_ins, religious_fasting_schedule |
| Health sync | steps_log, sleep_log, daily_activity |
| Food | foods, user_foods (to be created when food unparks) |

Every user-owned table has RLS enabled with four policies (own-row read/insert/update/delete). Global catalogue (exercises) is read-only for users. Group tables check membership. Append-only history tables have no update/delete.

Auto-creation chain: auth.users insert triggers profiles insert triggers user_settings insert.

---

## 6. Build Roadmap

### Phase 0: Foundation (done / in progress)
- [x] Supabase project created, free tier
- [x] Full schema live (all tables minus food), enums, RLS policies, grants
- [x] Exercises seeded (starter set)
- [x] Expo project scaffolded, TypeScript
- [x] Supabase client wired, env configured
- [ ] Auth flow (email sign-in / sign-up with 18+ gate) — in progress
- [ ] Google and Apple sign-in
- [ ] TypeScript types generated from schema

### Phase 1: Core training loop
- [ ] Five-tab navigation shell with Home placeholder
- [ ] Profile completion prompts (progressive onboarding)
- [ ] Exercise library browse and search
- [ ] Create custom exercise with body-area tagging
- [ ] Build a plan (plan, days, exercises)
- [ ] Start a session, log sets, rest timer
- [ ] Session history and per-exercise progress charts

### Phase 2: Injuries
- [ ] Body graph component (tappable front/back SVG)
- [ ] Log injury (area, laterality, severity, status)
- [ ] Injury timeline view
- [ ] Automatic exercise flagging in session and plan views
- [ ] Swap suggestions
- [ ] Client-side injury overlay on shared plans

### Phase 3: Groups and social
- [ ] Create group, invite code, join flow
- [ ] Fork-on-join for shared plans
- [ ] Daily check-in with commitment type
- [ ] Group feed (who checked in today)
- [ ] Streaks
- [ ] Pokes and end-of-day digest

### Phase 4: Habits and intentions
- [ ] Habits create (curated + custom within scope)
- [ ] Auto-check from logged data
- [ ] Daily intention with reminder and convert-to-habit
- [ ] Habit and intention check-in UI with animations

### Phase 5: Fasting
- [ ] Fasting type selection and screening
- [ ] Active fast timer with end-fast button
- [ ] Check-ins during long fasts
- [ ] Religious fasting schedule
- [ ] Streak pause logic

### Phase 6: Food (blocked on data)
- [ ] FAO license response (long-lead, start now)
- [ ] Standardise recipes and portion weights for top Nigerian dishes
- [ ] Seed 200+ verified foods
- [ ] foods and user_foods tables + RLS
- [ ] Food search and logging with portion units and modifiers
- [ ] Calorie calculator (age, sex, height, weight, activity, goal)
- [ ] User food contribution with verification workflow

### Phase 7: Health sync
- [ ] Health Connect integration (Android)
- [ ] Apple Health integration (iOS, after real device)
- [ ] Permission and reconnect flow

### Phase 8: Polish and launch prep
- [ ] Notifications (all triggers, quiet hours, deep links)
- [ ] Milestone confetti and haptics
- [ ] Dark mode pass across all screens
- [ ] Offline sync and conflict resolution
- [ ] NDPA and app-store policy compliance review
- [ ] App name and branding finalised
- [ ] Apple Developer account ($99/yr), Google Play ($25 one-time)

### Admin (parallel track)
- [ ] For now: use Supabase Table Editor as the admin panel
- [ ] v1.1: custom admin dashboard for exercise curation, food verification queue, report moderation

---

## 7. Open Items and Decisions Pending

| Item | Status |
|---|---|
| FAO food data license (commercial use request) | Not started, long-lead, blocking food |
| Standardised Nigerian recipes and portion weights | Not started, blocking food accuracy |
| Monetization model and local payments | Not decided |
| App name | Not decided, working name "FitApp" |
| Final colour confirmation on real screens | Ox-blood chosen, confirm in build |
| Offline sync conflict resolution approach | Flagged as genuinely hard, not yet designed |
| Verify no existing Nigerian/African app already owns a local food database | Not checked |

---

## 8. Known Risks

- Food data is the slowest and highest-risk piece. Calorie values disagree across sources by 30-50%. Portion variance (oil level) and raw-vs-cooked weight are the main accuracy traps. Palm oil is calorie-dense and in most dishes; undercounting it undercounts everything.
- Admitting user food contribution at launch requires the seed library, report/dedupe flow, and verification workflow all ready, or the library gets polluted fast.
- Offline sync conflict resolution will take more time than expected.
- Solo founder scope: the full feature set is large. Phase order lets a coherent training-first core ship even if later phases slip.