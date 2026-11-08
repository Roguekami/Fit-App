# Exercise catalogue sources

## free-exercise-db

`exercise-seed.json` is derived from **free-exercise-db** by yuhonas.

- Repository: https://github.com/yuhonas/free-exercise-db
- Data file: https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json
- Images: `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/<image path>`
- Licence: **The Unlicense** (public domain dedication). No attribution is required;
  this file records provenance for our own traceability.
- Date fetched: **2026-11-08**
- Source records at fetch time: 876, of which 873 have at least one image.

## What we changed

The source data was used as a starting point, not copied verbatim. For each of the
120 selected exercises:

- **`name`** was rewritten to clean sentence case (`Dumbbell_Bench_Press` -> `Dumbbell bench press`).
- **`category`** and **`movement_pattern`** were mapped by hand onto our own
  `exercise_category` and `movement_pattern` enums. The source's `category`
  (strength/cardio/plyometrics/...) and `mechanic` (compound/isolation) fields do not
  map one to one onto ours, so neither was carried across directly.
- **`difficulty`** maps source `level` as beginner -> beginner, intermediate -> intermediate,
  expert -> advanced, then overridden where the source rating was unsafe for an
  unsupervised beginner. See "Difficulty overrides" below.
- **`loaded_areas`** was written from scratch. The source only lists `primaryMuscles` and
  `secondaryMuscles`, which are the muscles worked, not the joints that bear load. This
  field drives injury flagging, so it lists load-bearing joints and structures and is
  deliberately broader than the source's muscle lists.
- **`cues`** were rewritten from the source `instructions` prose into 3 to 5 short
  imperative cues aimed at a beginner. No source sentence is reproduced verbatim.
- **`description`** is a one sentence summary written for this app.
- **`source_id`** is the original free-exercise-db `id`, kept for traceability. It is
  **not** inserted into `public.exercises`.
- **`source_images`** records the original image paths within the source repo. Also not
  inserted; it is what the image upload script downloads.

## Difficulty overrides

The source `level` was overridden where it rated a lift easier than is safe to hand to a
beginner training alone. Promoted to `intermediate`: barbell back squat, barbell bench
press, overhead press, pull-up, chin-up, hack squat machine, dumbbell Romanian deadlift,
bent over two-dumbbell row, dumbbell shoulder press, bench dip, trap bar deadlift, band
assisted pull-up, cable crunch (loaded spinal flexion), standing cable wood chop and
standing cable lift (loaded rotation). Promoted to `advanced`: barbell good morning, jump
squat, split jump, parallel bar dip, landmine 180, overhead sled walk, rickshaw carry,
single-arm kettlebell push press, single-arm kettlebell swing and sumo deadlift.

`Elliptical trainer` was moved the other way, from source `intermediate` to `beginner`:
it is a low impact machine and is one of the few options we can offer a user with a knee
or ankle injury.

## Exclusions

Olympic weightlifting, strongman and stretching entries were filtered out of the candidate
pool before selection, along with anything judged unsafe for an unsupervised beginner.

Two exceptions were made in the `carry` pattern. The source files every loaded carry under
`strongman`, so a blanket exclusion would have left that movement pattern empty.
`Farmer's walk` and `Rickshaw carry` were kept because both are ordinary loaded walks.
`Yoke walk` was still excluded as genuinely unsuitable for unsupervised training.
