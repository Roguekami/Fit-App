# FitApp: database and Supabase

Read this for any SQL, RLS, grants, seeding or catalogue work.

## General

- All schema was created directly in Supabase. No migrations in the repo yet (dump before the training loop adds tables)
- `src/types/database.types.ts` is hand-patched (type generation fails on Windows). Verify enums against the live DB with `pg_enum` before trusting it
- Supabase SQL Editor shows only the LAST statement's result. Run queries one at a time
- Keys: anon key is new-format `sb_publishable_...`. Service role key in `.env` is a legacy JWT and works (`SUPABASE_SERVICE_ROLE_KEY`, never `EXPO_PUBLIC_`)

## Auth and profiles

- Sign-in: passwordless email OTP + Google. Anonymous sign-ins enabled in the dashboard (anonymous users get the `authenticated` role)
- `handle_new_user()` fires on EVERY `auth.users` insert, tolerates missing DOB. `profiles.date_of_birth` nullable on purpose; the app gate enforces it
- `profiles.training_days_per_week` smallint 1 to 7
- Redirect URLs: `exp://**` and `fitapp://auth-callback`
- Dev script: `npm run otp -- <email>` mints a sign-in without email. `--dob=YYYY-MM-DD` makes a complete user. `--delete` only on `@example.com` or `+test` emails

## Grants and RLS

- "permission denied for table X" (42501) = missing grant. Fix: `grant select, insert, update, delete on public.X to authenticated;`
- A 42501 means the key was accepted and a grant is missing. A bad key is a 401
- `service_role` was missing grants once. Fixed with `grant all on all tables/sequences in schema public to service_role` plus `alter default privileges` for future tables
- Every user-owned table: RLS on, own-row policies. Group tables check membership. History tables append-only
- Check for over-broad policies: `select tablename, policyname, cmd, qual from pg_policies where schemaname = 'public' and qual = 'true';` (only exercises should appear)
- The agent sometimes misreads grants when probing as anon or service_role. Verify before acting

## Other tables

- `habit_check_ins` has no user_id; RLS checks ownership through `habits`. Unique `(habit_id, check_in_date)`; habits unique `(user_id, name)`
- `daily_intentions`: one per day, unique constraint

## Enums (verified against live DB)

| Enum | Values |
|---|---|
| body_area (26) | knee, hip, ankle, foot, lower_back, upper_back, neck, shoulder, elbow, wrist, chest, abs_core, hamstring, groin, calf, shin, biceps, triceps, forearm, trapezius, lats, obliques, glutes, quads, hand, other |
| exercise_category | push, pull, legs, core, cardio, full_body |
| movement_pattern (11) | hinge, squat, push_horizontal, push_vertical, pull_horizontal, pull_vertical, carry, lunge, rotation, isolation, core |
| exercise_difficulty | beginner, intermediate, advanced |

## exercises table

| Column | Type |
|---|---|
| id | uuid |
| name | text, unique |
| category | exercise_category |
| movement_pattern | movement_pattern |
| equipment | text[] (21 tags: bodyweight, dumbbell, barbell, cable, machine, kettlebell, pull-up bar, band, bench, box, rack...) |
| loaded_areas | body_area[]. Joints bearing load AND muscles worked. Safety-critical, drives injury flagging |
| description | text, nullable |
| difficulty | exercise_difficulty (60 / 42 / 18) |
| cues | text[], 3 to 5 |
| image_paths | text[], Storage paths not URLs |
| created_at | timestamptz |

- RLS on, one policy: SELECT for `authenticated`, `true`. No write policies
- 120 rows seeded from free-exercise-db (Unlicense). Source of truth: `scripts/data/exercise-seed.json`. Fix data there and re-seed, never via SQL (the next seed overwrites it)
- Images: public bucket `exercise-images`, `<slug>/0.jpg` and `<slug>/1.jpg`
- Scripts: `npm run seed:exercise-images` first, then `npm run seed:exercises` (`--dry-run` supported; validates; upserts on name; never deletes)
- Swap logic must match category AND movement_pattern together, never pattern alone. It also needs a fallback (see Decisions doc)