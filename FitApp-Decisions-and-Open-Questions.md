# FitApp: decisions and open questions

Read when planning a feature or when a product question comes up. Move a question to Decisions once settled.

## Decisions

| Decision | Why |
|---|---|
| Exercise images from free-exercise-db (Unlicense), no GIFs or video in v1 | Free for commercial use; film own top 30 in v1.1 |
| 120 exercises at launch | Covers every pattern with 2 to 3 swaps per body area |
| Back squat, bench, overhead press, pull-up rated intermediate | Unsafe to hand to beginners training alone |
| Swaps match category + movement_pattern | Pattern alone mixes curls with planks |
| `core` movement pattern added for planks, dead bugs, crunches | Keeps core swaps among core exercises |
| Fix catalogue data in the seed JSON, never SQL | Seed is the source of truth |
| Anonymous sign-in for testers, dev builds only, toggle off when not testing | Resend can't email testers; no captcha yet |
| Archivo is the one font family (condensed for display) | App needed its own feel. Type details in FitApp-Design.md |
| Group photo after finishing something (Ehimen, 27 Nov): after a session or other group activity, a user can add a picture to their group post. Pictures delete themselves after about a week to save space; the post and its text stay | Makes finishing feel worth sharing with the crew; the short life keeps storage small and makes it feel like a moment, not an album |
| Remove daily Intentions, and rename Habits to Goals (Ehimen, 27 Nov). Users see "Goals" everywhere habits were. There is no daily intention, no Intention row on Home, no Intention in Quick log, and no "Make this a habit" conversion | Simpler app: one place for the things you track and tick. Affects PRD sections 3.8 and 3.9 (and the Phase 4 roadmap line "Convert intention to habit"), the hooks plan (the daily intention commitment hook on Home), and the Design doc (Home rows, Quick log list, Habit icons section). Those docs still use the old words until they are updated. Database tables can keep their names; only the words on screen change |
| Food portions without measuring tools (Ehimen, 4 Dec): most people have no scale or measuring cups, so every food offers hand portions (palm, fist, cupped hand, thumb) and the household units Nigerians already use (cooking spoon, ladle, wrap, piece, tuwo ball, cup, plate). Grams stay as an option for people who weigh | Logging only works if the unit is something the person has in front of them |
| Recipes (build a dish from ingredients) come later, not v1 (Ehimen, 4 Dec) | Keep the first food release small: library, own foods, saved meals |
| Barcode scanning for packaged foods (Indomie, Peak, Golden Morn) comes later (Ehimen, 4 Dec). Android Chrome can scan in a PWA; iPhone support is patchy | Not worth half-working on iPhone at launch |
| Admin food review stays in the Supabase table editor until v1.1; no admin screen designed now (Ehimen, 4 Dec). Community foods that reach 50 unique loggers, and reported foods, are reviewed there and marked verified, fixed, merged or removed | Matches the PRD admin track; the dashboard comes with v1.1 |
| Fat tracking comes later (Ehimen, 4 Dec). v1 tracks calories, protein and carbs | Fewer numbers to read; fat is added when the food data supports it |

## Open questions

### Food
- Hand portions need gram weights per food per hand size; a small or large hand changes the number. Ask hand size once in settings, or use an average?

### Goals (from the Habits and Intentions change)
- "Goal" is already used for the profile question (lose fat, build muscle) and for the calorie target. Does a profile goal show up in the Goals list, or stay separate? Plain words may need care so people don't mix them up
- Without the daily intention, which small daily commitment hook replaces it? Candidates: ticking a Goal, the group check-in
- The Quick log sheet now lists Food, Water, Weight, Start a fast, Pain or injury, Goal

### Training
- Swap fallback: for a knee injury every squat and lunge loads the knee, so category + pattern finds nothing. Proposed: fall back to category only, then show "no safe swap"
- Should swap suggestions skip exercises already in today's session?
- Is a swap for this session only, or does it change the plan?
- After "Keep it anyway", does the flag keep showing, and is the reason recorded?
- Dumbbell weight: per dumbbell or total? Needed before "last time" and bests
- Do warm-up sets count toward set totals and bests?
- Adding a flagged exercise in the picker: warn then, or only in the plan builder?
- Custom exercise that loads a current injury: flag on save?
- Injury sides: exercises aren't sided, so a left-knee injury flags any knee exercise. Confirm
- Custom exercises: "Yours" marker? Edit and delete?
- "New best" on the session summary: scoped to this session's lifts?
- Is "healing" an injury status alongside active and resolved? (PRD says active, healing, resolved. The canvas Injury detail uses Active and Healing as a switch, and Cleared as a separate button)

### Groups
- Session summary has one "count this for group" switch, but users can be in 5 groups
- Do pokes wait out quiet hours or get dropped?
- What happens to a group when its owner deletes their account?
- Group photos (see Decisions): exact lifetime (7 days?), and does the author see a "gone in 3 days" line? Can the author delete early? Who can see it: members of that group only, never public. Who moderates, and is there a Report on a photo (the app is 18+ and photos can be of bodies)? Compress and cap size on upload (for example 1080px, under 300 KB) so a week of photos stays small. Does a photo count as the "proof" for a group check-in, or only a bonus? Screenshots of weight or food should not be encouraged. Storage plan: Supabase Storage with a scheduled job that deletes photos older than the limit and clears the link on the post
- Group photo permission: ask for camera or photo access only when the user taps Add photo, never at sign-up

### Fasting
- The 4th screening question ("age rule") is undecided; the app is already 18+
- Can a user blocked by screening change answers and proceed?
- OMAD (~23h) gets check-ins but no screening. Intended?
- Religious fasts on lunar calendars or non-daily schedules may not fit one fixed time range

### Food, progress, settings
- Can past weight entries be edited or deleted?
- Does a weight imported from Health Connect update the calorie target?
- Disconnecting Health Connect: keep or remove imported workouts?
- Streak-at-risk fires 2h before quiet hours; can quiet hours be turned off?
- Health sync needs an Apple Health version for iOS
