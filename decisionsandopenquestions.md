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
| Heading font Bricolage Grotesque, body Instrument Sans, adire motif | App needed its own feel |

## Open questions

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
- Is "healing" an injury status alongside active and resolved? (PRD says active, healing, resolved)

### Groups
- Session summary has one "count this for group" switch, but users can be in 5 groups
- Do pokes wait out quiet hours or get dropped?
- What happens to a group when its owner deletes their account?

### Fasting
- The 4th screening question ("age rule") is undecided; the app is already 18+
- No screen yet for after ending a fast, or the two-tap confirm state
- Can a user blocked by screening change answers and proceed?
- OMAD (~23h) gets check-ins but no screening. Intended?
- Religious fasts on lunar calendars or non-daily schedules may not fit one fixed time range

### Food, progress, settings
- Can past weight entries be edited or deleted?
- Does a weight imported from Health Connect update the calorie target?
- Disconnecting Health Connect: keep or remove imported workouts?
- Sign out with unsynced offline sessions: rule needed
- Streak-at-risk fires 2h before quiet hours; can quiet hours be turned off?
- Health sync need  s an Apple Health version for iOS 