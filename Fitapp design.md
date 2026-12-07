# FitApp: design

Read this for any screen design or UI build.

## Canvas

"FitApp screens": https://claude.ai/artifact/1TGBuboFMJ4wVfoTJXXnZE. 35 phone screens (390 x 844) in rows: Exercises, Plans and sessions, Groups, Fasting, Food, Progress and quick log, Menu. Screens link to each other in Play mode.

Status: Main, Filters, Detail reviewed. The other 32 were made by sub-agents from a shared brief, pass automated checks (format, palette, weights, no em dashes, contrast basics), and are NOT yet reviewed by eye. Not yet designed: dark mode, empty/loading/offline states, and the already-built screens (onboarding, sign-in, Home, injuries, habits, intentions) in the new look.

## Design system (hard rules)

Flat: no gradients, shadows or blur. Font weights 400 and 500 only. Sentence case. No em or en dashes in copy. 16px card corners. Touch targets 44px+. No emoji.

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | #F2EDE4 | #16110F | Ground |
| Card | #FBF7EF | #221C1A | Cards, inputs, nav |
| Border | #E8DFD0 | #332A28 | Borders, tracks |
| Primary text | #1F1A15 | #F2EDE4 | |
| Secondary text | #78685A | #A0907D | Never on Border fills |
| Accent (ox-blood) | #6B2737 | #B04F62 | Buttons, selected, progress, active nav |
| Accent tint | #EDDEE2 | #2E2024 | Selected chips |
| Amber | #E89A2B | #F0AA3C | Safety signal dot/icon only |
| Amber tint / border / text | #FBEBD3 / #F0C98A / #8A5410, #5E390A | tbd | Safety cards and tags (new) |
| Success | #6B7A3E, text #4F5C2A, tint #E6EBD6 | #8A9A52 | Done, verified, resolved (new text/tint) |
| Sheet scrim | #8C8079 | tbd | Flat ground behind bottom sheets (new) |

Amber is for safety only (injury flags, fasting warnings, calorie overshoot, community-estimate food badge). Ox-blood and amber never mix on one element. No red; destructive = ox-blood text.

## The FitApp look

1. Type: `Archivo` is the one family. Display is Archivo Condensed Medium with tight tracking (104px hero numbers, 40px tab page titles, 32px pushed screen and form titles; section headings). Body is Archivo (15 body, 13 secondary, 12 captions, 11 min). Weights 400 and 500, bundled in `assets/fonts/`
2. Hero numbers: one key number per screen at 104px in the display face, tabular figures, small unit beside it
3. Adire motif: small geometric mark (concentric circles, diamond, concentric circles) inspired by adire cloth. Once per screen max, only on empty states, milestone/completion moments and hero cards
4. Voice: plain, warm, direct, like a steady friend. No hype, no guilt, no exclamation marks. Direct about the user's habits, neutral about others, never comparative. Health screens carry "Guidance, not medical advice."
5. Restraint: 20px side padding, one primary button per screen, no filler

## Structure

Five tabs: Home, Plans, Social, Progress, Menu. Floating plus between Social and Progress opens Quick log. Exercise library, fasting and food are reached from Plans. Pushed screens: round 44px back button, sticky bottom button. Sheets: scrim, rounded top, grab handle.

## Choices made while designing (confirm or change)

- Exercise library lives under Plans
- Injured exercises stay in lists with an amber "Loads your knee" tag by default; hiding them is an opt-in switch
- Filter chips use muscle/region names; joints matter only for injury matching
- Session logger: rest timer is a normal bottom block (can't cover the active set), warm-up row "W", working sets numbered from 1
- Groups list members in join order, never ranked
- Quick log: Start session is the one ox-blood tile