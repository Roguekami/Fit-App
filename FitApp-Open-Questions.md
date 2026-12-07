# FitApp: open questions

Questions that still need Ehimen's call. A new chat answers from here instead of inventing. When one is settled, move it to Decisions in the Claude project doc `FitApp-Decisions-and-Open-Questions.md` and delete it here.

The full decisions and more questions live in the Claude project. This file keeps only what blocks a build stage or will come up soon.

## Blocking food work (Stage 8)

### Hand portion grams per food, per hand size
Hand portions need gram weights per food, and a small or large hand changes the number. Three options:

1. Ask hand size once in settings (Small, Medium, Large). Use that multiplier on every food. Simple.
2. Use an average for every user. Simpler, less accurate.
3. Ask per food type. Overkill.

Picked 1 on the canvas; confirm here so the seed script can set per-size grams.

**Answer:**

## Training (Stages 3 and 4)

### Swap fallback for a joint-wide injury
For a knee injury, every squat and lunge loads the knee. Category and movement pattern finds nothing. Proposed: fall back to category only, then show "no safe swap" and skip the exercise. Confirm.

**Answer:**

### Swap scope
Is a swap for this session only, or does it change the plan going forward? Lose It and Hevy differ; our Session options screen has a switch "Every Upper body session from now on", default off.

**Answer:** default off, user can turn it on (already decided, confirming)

### "Keep it anyway" after a flag
Does the amber flag keep showing on later sessions, and is the reason recorded (for pattern spotting in Progress)?

**Answer:**

### Dumbbell weight: per dumbbell or total?
Needed before "last time" and best lifts can be right. Strong and Hevy use per dumbbell. Confirm.

**Answer:**

### Warm-up sets
Do they count toward set totals and best lifts? Standard answer is no, but confirm.

**Answer:**

### Custom exercise that loads a current injury
Flag it on save? Or only when it's added to a session?

**Answer:**

### Injury sides on non-sided exercises
Exercises aren't sided, so a left-knee injury flags every knee exercise. Confirm this is fine.

**Answer:**

## Groups (Stage 5)

### Group photo lifetime
7 days decided. Confirm the extras:
- Does the author see "gone in 3 days" on their own post? (Canvas says yes)
- Can the author delete early? (Canvas says yes)
- Who sees it: that group's members only, never public. Confirm.
- Report on a photo: added? (18+ app, photos can be of bodies)
- Compress and cap size: 1080 px, under 300 KB each. Confirm.
- Does a photo count as "proof" for the check-in, or only a bonus? Canvas: a bonus, the check-in stands on its own.
- Permission ask: only when they tap Add photo, never at sign-up. Confirm.

**Answer:**

### "Count this for group" when in 5 groups
Session summary has one switch, but users can be in up to 5 groups. Options:
1. One switch for all groups the session counts for
2. A list with a check per group
3. Count for every group by default, no switch

**Answer:**

### Pokes and quiet hours
Do pokes wait out quiet hours or get dropped?

**Answer:**

### Group owner deletes their account
What happens to the group? Pass ownership to the longest-standing member, archive the group, or delete it with a warning?

**Answer:**

## Fasting (Stage 7)

### The 4th screening question
Currently "Are you under 18 or have a heart condition?". The app is already 18+ so the first half is covered. Split it: drop the age half, keep the heart condition half, or merge heart condition with another question?

**Answer:**

### Blocked by screening
Can a user change answers and retry, or is the block for this session only?

**Answer:**

### Religious fasts on non-daily schedules
Ramadan is daily during its month; Lent and others may be non-daily or set-days-only. The canvas handles Ramadan, Lent and "another fast". Any other faith fast to add?

**Answer:**

## Progress and settings (Stage 6)

### Edit or delete past weight entries
Allow, or make them append-only with a note?

**Answer:**

### Weight imported from Health Connect
Does it update the calorie target automatically, or just show in the chart?

**Answer:** (native app only, Phase 7, can defer)

### Streak-at-risk during quiet hours
It fires 2 h before quiet hours. Can quiet hours be turned off entirely, or always a window?

**Answer:**
