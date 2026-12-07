# FitApp: design

Read this for any screen design or UI build.

## Canvas

PWA canvas (current): "FitApp PWA screens", https://claude.ai/artifact/EJrM5gJQ8SGxEhrxZvRqXU. New screens go here, one at a time. Done so far: welcome slides 1 to 4, Profile questions, Sign in, Welcome back, Enter code, Age gate, Install guide, App loading, End of onboarding (When will you train, You're set), Home (Loaded, Loading skeleton, Empty, Error, Offline, Monday recap, Quick log open, Busy, One row failed), Nav options, Injuries list (Loaded, Loading, Empty, Error, Offline), Log pain (area and severity, Picked, Severe, No area, Saved), Injury detail (Healing, Active, Offline), Injury detail edit note, Injury cleared share card, Goals (Loaded, Loading, Empty, Offline; no error page, goals work offline).

Next in order: Injury detail states still open (Active, Loading, Error, Offline) then plan library, session logger, Groups, Fasting, Food, Progress, Menu, shared states.

Old canvas (reference only): "FitApp screens": https://claude.ai/artifact/1TGBuboFMJ4wVfoTJXXnZE. 35 phone screens (390 x 844) in rows: Exercises, Plans and sessions, Groups, Fasting, Food, Progress and quick log, Menu. Screens link to each other in Play mode. Still in the old fonts and the old round back button.

Status: Main, Filters, Detail reviewed. The other 32 were made by sub-agents from a shared brief, pass automated checks (format, palette, weights, no em dashes, contrast basics), and are NOT yet reviewed by eye. Not yet designed: dark mode and the rest of the old-canvas screens in the new look.

## Navigation (decided 27 Nov, Ehimen picked option B)

| Part | Rule |
|---|---|
| Bar | Floating cream pill (Card fill, 1px Border, 28px radius, 56px tall), 20px from the left and bottom edges. Not full width |
| Active tab | Icon only in a 44px dark ink circle (#1F1A15) with a cream icon. No tab name beside it: the page heading names the tab (Ehimen, 2 Dec) |
| Other tabs | Icon only, secondary colour, 44px tap target, with an aria-label |
| Icons | Familiar line icons, not invented ones (Ehimen: invented icons were unreadable): house for Home, dumbbell for Plans, two people for Social, line chart for Progress, three lines for Menu |
| Quick log | Separate 56px ox-blood circle with a plus, right side, same baseline as the bar. The only ox-blood in the nav. Opens the Quick log sheet: Food, Water, Weight, Pain or injury, Goal |
| Motion | The dark circle slides to the new tab in 200 ms ease-out when switching. Quick log sheet grows from the plus (origin bottom right), plus turns into a close cross |

## Home (designed 27 Nov, reworked after Ehimen found it too many cards)

Order: date, hero number ("2 of 3 this week"), week strip, one line under it ("Consistency and persistence conquer all.", 2 Dec), session card (the only ox-blood button), then ONE "Today" list card made of one-line rows. Home scrolls; the floating nav sits over the content.

| Part | Rule |
|---|---|
| Today list rows | Morning crew check-in, Food (with a small bar), Water (plus), Any pain today? (Log pain button, outlined and darker), finished goals. Finished rows fade with a green tick |
| List footer | "+ New goal" and "All goals". Users must always be able to create a goal from Home (Ehimen, 27 Nov) |
| Safety cards | Above the list, only when relevant. Amber fasting card with check-in chips (Good, Okay, Dizzy, Unwell) and End fast. Amber injury card with See swap and Log pain |
| Injury logging | Must be easy to notice: never a small text link. Log pain is outlined, not ox-blood, so Start session stays the one main action |
| One row fails | Only that row shows its own Try again; the rest of the list stays |
| Empty, no plan yet | "Your week starts here" on one line (40px), empty week strip, Browse plans and Build my own |
| Error, nothing saved | Centred card, 18px title and 14px line centred, Try again inside the card. No icon (Ehimen found the error icon odd) |
| Offline | Works offline, see the Offline section |

Row targets still to design: Food, Water, Group check-in, each opens its own screen.

## Injuries (designed 27 Nov)

Reached from Home (See swap, Log pain, injury card) and Menu. Back arrow, title "Injuries" (large condensed), a body figure with amber pulsing dots for active injuries (R and L labels, 11px), injury cards (area, side, severity, status), a Cleared section for resolved ones, and a sticky ox-blood Log pain button. States: Loaded, Loading skeleton, Empty, Error (centred card), Offline. Injuries are strictly private. Footer note: "Guidance, not medical advice." Tapping a Now card opens Injury detail.

## Injury detail (designed 27 Nov, Healing state)

| Part | Rule |
|---|---|
| Header | Small body figure with one amber pulsing dot, the area name (large condensed), and a hero day count since the injury was logged ("9 days since 18 Nov") |
| Status | Two-way switch: Active or Healing. Selected side uses the Accent tint with ox-blood text. Helper line "Swaps stay on while it heals." |
| Cleared | NOT on the switch. It is the one sticky ox-blood button, "Mark as cleared", so ending an injury is a deliberate moment that leads into the Injury cleared share card |
| List card | One card of two rows: In your training (count of swapped exercises, opens the list) and How bad is it (severity tag, opens the same Mild, Moderate, Severe choice as Log pain) |
| Note for yourself | Card with a lock and "Only you see this", an Edit link with a 44px tap area. Private, never shared |
| History | Rows with a dot, the change and its date, newest first (Moved to Healing, Logged as Moderate). Data: injury_status_history |
| Edit note | In place, no sheet. The note card becomes a text box with an ox-blood border, Edit turns into Cancel, and "Save note" sits above the keyboard, grey until the note changes. Saving returns to the detail with a success toast "Note saved." |
| Active (2 Dec) | Switch on Active, helper "Switch to Healing once it starts to ease.", In your training shows "Warns on 5" (active warns, healing swaps), history only "Logged as Mild" |
| Offline | Same screen with "Offline" on the back arrow row; everything still works and syncs later |
| No Loading or Error | Injuries live on the phone, so the detail always opens from the local copy |

## Log pain (designed 27 Nov)

| Part | Rule |
|---|---|
| Body map | Front and Back switch. Tappable rings (40px hit areas) set the area and the side. The picked ring turns amber. The figure on the canvas is a PLACEHOLDER: the real body mapper already exists in the React Native app (Ehimen, 27 Nov) and replaces it at build time. Keep the same behaviour |
| Side | Left, Right, Both control, hidden when the area has no side |
| Other | "Not on the map? Other" is plain underlined text under the figure, no pill or background (Ehimen, 27 Nov). Opens a free text field "Where is it? For example, left thumb", then the usual severity. Other injuries give a general caution only, no automatic exercise flags (PRD) |
| Severity | Mild (Warns you), Moderate (Suggests swaps), Severe (Blocks exercises). Severe shows an amber note to see a doctor |
| Private note | Optional "Note for yourself" textarea with a lock and "Only you see this". Editable later on the injury detail |
| Save | Ox-blood Save when area and severity are set, otherwise a grey button that says "Tap where it hurts" when tapped |
| After save | Injuries list with a success toast: "Saved. Sessions adjusted." |

## Goal icons (decided 27 Nov; Habits renamed Goals on screen)

Built-in goals (water, protein, steps, sleep, training, calories) have their own line icons. Custom goals get an icon in three ways:

| Way | Rule |
|---|---|
| 1. Pick on create | When making a goal, the user picks from about 16 line icons in the same style as the built-in ones, for example stretch, book, walk, fruit, pills, phone down, meditate and bed |
| 2. Auto-suggest from the name | FitApp pre-selects an icon when the name matches a keyword, so most people never have to choose. "Stretch before bed" pre-picks the stretch icon. The user can still change it |
| 3. Fallback | If nothing matches and they skip the picker, the goal shows its first letter in the same 36px round circle (a big "S" for Stretch), in the condensed display font. Never a broken or blank icon |

## Plans tab (designed 2 Dec, modelled on Fitbod, Nike Training Club and Strong)

| Part | Rule |
|---|---|
| Your plan | Card with plan name, "Week 2 of 8", sessions done of total, progress bar. Opens the plan |
| This week | One card of session rows; done ones fade with a green tick, today's says "Today" |
| Main action | "Start Upper body" (today's session), the one ox-blood button |
| Find a plan | Three suggested plans with level and length; See all opens the library. "Build my own plan" link |
| Offline | "Offline" at the top. Your plan, this week and starting a session work. Saved starter plans tagged "Saved"; others greyed with "Needs connection"; See all becomes "Connect to see all" |
| Loading | None for your plan (on the phone). The library gets its own skeleton |
| Empty, no plan yet | "Picked for you": one plan chosen from the onboarding answers, ticked chips showing why it fits (goal, days, level), "Start this plan" as the one ox-blood button; the card opens a preview. Then Find a plan and Build my own plan. Offline: picked plan and saved starter plans work, others greyed |

## Plan detail (designed 2 Dec)

| Part | Rule |
|---|---|
| Header | Plan name 32px, "8 weeks, 3 days a week, gym", three-dot menu (Change days, Restart plan, End plan) |
| Progress | Big "5 of 24 sessions done" and the bar |
| Weeks | Row of 44px week circles: done weeks green with a tick, this week ringed, the picked one dark. Tapping shows that week's sessions |
| Sessions | One card of rows: day, name, length; done fade with a tick; today says "Today" |
| Injury row | Amber row only when an injury changes the plan ("3 swaps for your left shoulder"), opens the injury |
| Main action | Sticky "Start Upper body" |
| Offline | "Offline" on the back row; everything works. No Loading or Error |
| No injury | The amber row is gone and nothing replaces it, online and offline |

## Session logger (designed 2 Dec, modelled on Strong and Hevy)

| Part | Rule |
|---|---|
| Top | Minimise arrow (session keeps running), elapsed time, Finish as a dark pill |
| Exercise card | Name, target sets and rest, three-dot menu (swap, notes, remove). Columns Set, Previous, kg, Reps, tick. W is the warm-up, working sets count from 1 |
| Sets | Current set: ox-blood boxes and ring. Later sets: last time's numbers in grey. Ticking turns the row green and starts rest. Add set under the rows |
| Entering kg and reps | Tap a box: FitApp's own number pad slides up (not the phone keyboard). Keys 0 to 9, decimal (kg only), delete, minus and plus 2.5 kg or 1 rep, Next (kg to reps), Done on reps. The box turns ox-blood tint, the first digit replaces the value, the pad shows "Last time 60 x 8". Opening it hides the rest timer |
| Where numbers come from | Each set starts with last time's kg and reps; tick to accept, tap to change |
| What if: weight goes up | Every working set hit the top of the range last time: suggestion is plus 2.5 kg, reps back to the bottom of the range, and a small ox-blood tint card: "Time to go heavier", "You did all 10 reps last time, so today try 62.5 kg." (3 Dec, Ehimen: the short line was confusing) |
| First time copy-down | Reps from the plan, kg empty. Typing kg or reps on a set copies it to the sets below that weren't changed by hand (never to or from the warm-up). Bodyweight exercises have no kg column |
| Add set | Adds a numbered row filled with the last set's kg and reps; tap to change. Swipe left to delete |
| Up next | The rest of the session as rows |
| Rest | Dark block at the bottom: time left, minus 15, plus 15, Skip, a draining bar. Never covers the set you are on |
| What if: injury swap | Amber row at the top of the card: "Swapped for your left shoulder. Instead of overhead press", opens the injury |
| What if: no previous | Previous says "New" in grey when there is nothing from last time (first time on an exercise, or a set added beyond last time). Never left blank. First time: the weight box shows "kg" until typed |
| What if: sets not ticked at Finish | Sheet: "Finish workout?", "2 sets aren't ticked. They won't count.", Finish, Keep going, Discard workout (ox-blood text) |
| What if: app closed | Session kept on the phone, reopens where you left off |
| Offline | "Offline" beside Finish; everything works and syncs later |

## Exercise options (designed 3 Dec, modelled on Strong and Hevy)

| Part | Rule |
|---|---|
| Sheet | From the three dots on the exercise card: name and sets done, Swap exercise, Add a note, How to do it, Rest time (90 s), then Remove from today in ox-blood text, set apart |
| Swap | Full screen "Swap bench press", "Works the same muscles", search, Suggested list with equipment and last time (or New), radio pick, switch "Every Upper body session" (default off, only today), button grey until picked then "Swap for dumbbell bench press" |
| What if: injury | Amber "Easiest on your left shoulder first"; exercises that load it go last with "Loads your left shoulder" |
| Note | "Note for bench press", "Shows every time you do this exercise.", Save note |
| Rest time | 60 s, 90 s, 2 min, 3 min, Off; for this exercise every session |
| Remove | Sets ticked: sheet "Remove bench press?", "2 sets are ticked. They'll be deleted from today.", Remove, Keep it. Nothing ticked: removed at once with an Undo toast |
| Offline | All of it works; the exercise library is on the phone |

## Exercise detail (designed 3 Dec, modelled on Hevy and Fitbod)

Opened from "How to do it" in exercise options. Name 32px, equipment, then two tabs in a sliding pill: How to (short video, "Works" chips with the main muscle dark, numbered one-sentence steps) and History ("Your best" as the big number, bar chart of the heaviest set over the last 6 sessions with the latest in ox-blood, then each session's sets). What if no history: "No history yet", "Your sets show here after your first session." What if it loads an injury: amber "Loads your left shoulder" with See swaps. Offline: everything works except the video, which shows a still and "Video plays when you're online". No Loading or Error: it all lives on the phone.

## Session done (designed 2 Dec)

Green tick draws in, "Session done", the session name, one big number (minutes), then sets, kg lifted and exercises. Green "New best" row when a lift beats the record. "This week, 3 of 3" with the week strip (starts Sunday). Share (outlined) and Done (ox-blood, to Home). No new best: the row is gone. Offline: "Offline" at the top, everything including Share works from the phone.

Share card (3 Dec, modelled on Strava and Hevy): Share opens a preview of a 9:16 story card with three styles: Session (ink: session name, huge minutes, sets, kg lifted, exercises), Week (ox-blood: "3 for 3", the week strip), New best (cream: exercise, "62.5 kg for 8 reps", "Up from 60 kg last month"). Save to photos or Share to the phone's share sheet. The user's result is the hero; FitApp is a small word at the bottom. No new best: only two styles. Works offline. Never body weight, meals, calories, fasting or injuries.

## Plan library (designed 3 Dec, modelled on Fitbod, Nike Training Club and Strong)

| Part | Rule |
|---|---|
| Top | "Find a plan" 32px, search, filter chips that scroll sideways: Gym, Home, Running, Beginner, Some experience, Experienced, 3 days, 4 days. Same level words as onboarding. Chips in one group mean either, across groups mean both |
| For you | Two plans from the onboarding answers, only when no filter is on |
| All plans | Count, then rows: gym, home or running icon, name, "3 days, 8 weeks, beginner" on one line. Build my own plan at the bottom |
| What if: no match | Card "No plans match", "Try fewer filters.", Clear filters |
| Loading, slow, error | Skeleton rows; "Taking longer than usual" above the skeleton; "Couldn't load plans" card with Try again |
| Offline | Full offline card (the library needs a connection), then "On this phone" (saved and starter plans, they work) and "Needs a connection" (greyed) |

## Plan preview (designed 3 Dec)

Name 32px, chips (place, days a week, length, level), one line on what the plan does, Each week (days and sessions), Day 1 exercises, sticky "Start this plan". What if an injury changes it: amber "2 swaps for your left shoulder" and "Instead of overhead press" under the swapped exercise. What if you already have a plan: sheet "Switch plans?", "You're on week 2 of Strength foundations. Your sessions so far stay in your history.", "Switch to Build muscle", "Keep my current plan". Offline: saved and starter plans open and start.

## Build my own plan (designed 3 Dec, modelled on Strong routines and Hevy)

| Part | Rule |
|---|---|
| Top | "New plan" 32px, Name (placeholder "For example, Push and pull") |
| Training days | Su to Sa circles, pre-picked from onboarding, count on the right |
| Length | 4 weeks, 8 weeks (default), 12 weeks, Ongoing |
| Day cards | One per picked day: day, suggested session name (pencil to rename), exercises with drag handle and sets, Add exercises |
| Save | Grey and says what is missing ("Add exercises to Wednesday", "Pick your training days"); ox-blood "Save plan" once every day has an exercise |
| Add exercises | "Add to Sunday", search, muscle chips, checkbox rows with muscle and equipment, "Add 2 exercises". New ones start at 3 sets of 10 |
| What if: no days | Count turns ox-blood "Pick at least one day", dashed hint box |
| What if: leave | Sheet "Leave without saving?", "Your plan won't be kept.", Leave, Keep editing |
| What if: injury | In Add exercises: "Ones that load your left shoulder are last" and the tag on those |
| Offline | Works fully, syncs later |

## Social: groups (designed 3 Dec, modelled on Strava clubs and Streaks; PRD 3.7)

| Part | Rule |
|---|---|
| Title | "Groups" 40px, then "Checked in to 1 of 3 today" |
| Group card | Ring around the group letter that fills as members show up, name, "4 of 6 showed up today". Under it: faces of only those who checked in (never who didn't), what counts for this group, and Check in (ox-blood) or "You're in" with a green tick (tap again to undo) |
| Bottom | Create a group, Join with a code |
| What if: no groups | "No groups yet", "Up to 10 people. Each day you show up, you check in.", Create a group, Join with a code |
| What if: 5 groups | Buttons replaced by "You're in 5 groups. That's the most you can be in. Leave one to create or join another." |
| Offline | Saved list, Check in works with a clock line "Counts when you're back online" (counts for the day tapped). Join greys out: "Joining needs a connection" |
| Loading, error | Skeleton cards; "Couldn't load your groups" |
| Never | Ranking, who didn't check in, weight, food, fasting, injuries |

## Join a group (designed 3 Dec)

"Join a group", "Type the code the group owner sent you." One big 6-character code box (no 0, O, 1 or I). Invite links open it filled in. Find group grey until 6 characters. Group found: letter, name, member count and owner, then What counts, Shared (who checked in each day), Never shared (weight, food, fasting, injuries), "Join Morning crew". What if wrong code: box shakes in ox-blood, "No group has that code. Check it with the owner." What if full: "This group is full", Create my own group. Offline: offline card with Try again.

## Group page and create a group (designed 3 Dec)

| Part | Rule |
|---|---|
| Top | Back, Invite, three dots. Name 32px, members and what counts |
| Hero | "4 of 6 showed up today" |
| Your check-in | "Check in for today" (ox-blood) or green "You're in today", "Your streak here: 12 days", Undo. Only you see your streak |
| Today | Only people who checked in, with the time. Then "2 more to go today" (no names) and Nudge them: once per day, fixed message, then "Nudge sent" |
| This week | Group total per day as bars, today ox-blood, Share week |
| Members | In join order, owner tagged |
| Three dots | Invite people, Mute nudges from this group, "Leave Morning crew?", "Your past check-ins stay in the group's history.", Leave group |
| Invite | Code, spots left, Share invite link, Copy code |
| What if | Not checked in; just you (new group shows the invite first); offline (check in works, nudge needs a connection) |
| Create | Name, what counts (Trained, Logged my meals, Hit a goal, Walked or ran; any one counts), what's shared and never shared, Create group grey with the reason until ready. Offline: needs a connection |

## Progress tab (designed 3 Dec, modelled on Strong, Hevy and Apple Fitness; PRD 3.11)

| Part | Rule |
|---|---|
| Top | "Progress" 40px, range pill 4 weeks, 3 months, Year, big sessions number with time and sets |
| Calendar | The month, week starts Sunday, trained days ox-blood, today ringed, paused days (injury, rest, planned fast) dashed amber, never "missed" |
| Body weight | Latest number, one neutral line ("Down 1.8 kg in 8 weeks"), weekly line chart with the latest dot ox-blood, Log |
| Your lifts | Best set per lift and how much it rose since a month, opens the exercise History, See all |
| Food (4 Dec) | Average kcal a day vs target, daily bars with a dashed target line (over days amber), protein days hit, carbs a day, when you eat most, days logged, Most eaten top 3. No food logged: "No food logged yet", Log food |
| Fasting (4 Dec) | Fasts finished and average length, marked Private, only for people who fast |
| Recaps | Last week and the month as two cards |
| Log weight | Sheet: big number with minus and plus (0.1 kg), tap to type, Save. Weekly, not daily |
| What if | Already logged this week ("This replaces it"); no weight yet; nothing logged at all ("Nothing here yet", Start today's session) |
| Offline | Works fully, no Loading or Error |

## Recaps (designed 3 Dec)

Weekly (Sunday, from Progress and Home): "Last week" with dates, huge "3 for 3", "Every session you planned, done.", week strip, sessions, time, sets, New best and the group line, Share and Start this week. What if a day was paused: left out of the count ("2 for 2"), dashed amber day, "Paused days never count against you." What if the week was quiet: "A fresh week", "Last week was quiet. Your plan picks up right where you left off.", no numbers, no share.

Monthly (1st of the month, Wrapped style): 7 full-screen pages, tap right for next and left for back, segments at the top: Your November, You trained 11 times, You're a morning person, Most worked, Biggest jump, Most logged meal, then "November, done" with Share my November. Never body weight, calories or fasting. Under 2 sessions in a month: no story. Both work offline.

## Menu tab (designed 3 Dec)

| Part | Rule |
|---|---|
| Menu | "Menu" 40px, profile card, Your stuff (Goals, Injuries, Fasting, Food, Exercise library), Settings (Notifications, Units, Install FitApp, Health sync "Phone app only", Privacy and data, Help), Account (Sign out, Delete account in ox-blood text), version and "Guidance, not medical advice" |
| Profile | About you and Training and food rows, each opens the onboarding picker. Changes apply from today; past days keep their calorie target. Works offline |
| Notifications | Switches: workout reminders, group check-ins and nudges, weekly recap, goal reminders, streak at risk (off by default). Fasting check-ins locked on. Quiet hours 10 pm to 7 am. iPhone: only once installed |
| What if blocked | "Notifications are blocked" card with Show me how, switches greyed |
| Sign out | "Sign out?" sheet. What if unsynced: "Some of it isn't saved", Wait and connect first, Sign out and delete them |
| Delete account | What's deleted, groups keep check-ins as "Deleted user", Download my data first, confirmed with an email code. Offline: needs a connection |
| Health sync | A PWA can't read Health Connect or Apple Health, so it waits for the native app |

## Fasting (designed 3 Dec, PRD 3.6)

Getting there (4 Dec): Start a fast in Quick log, a Fasting row in Home's Today list for people who fast ("16:8, next fast starts 8 pm", Start), the amber card while a fast runs, and Menu. Pick a type (16:8, 18:6, One meal a day, Longer fast, Religious fast), last fasts, private note (never shared, no dry fasting). Active: ring with time fasted of the goal, Started (editable) and Ends, End fast in two taps (End fast, then Keep going or Yes, end it). What if long (over 20 h): amber "How do you feel?" check-in (Good, Okay, Dizzy, Unwell), always sent. What if dizzy or unwell: "Break your fast now", what to eat, get help for fainting, chest pain, confusion, racing heart or trouble breathing (call 112), End my fast now. Longer fast: four yes or no safety questions on the phone; any yes turns longer fasts off. Religious: suhoor and iftar times, training moved after iftar, no restriction framing, missed days never counted. Ended: time fasted, start light, no share card. Works offline.

## Food (designed 3 Dec, PRD phase 6)

Today: big kcal of the target, ox-blood bar, kcal left, then protein and carbs as two small bars (4 Dec); the portion screen shows protein and carbs for the amount picked, meals by eating style with Add to each. Search: results with usual portion and kcal, amber "Community estimate" tag on community foods, recent chips. Portion: kcal updates live with amount (halves), unit (Cooking spoon, Small plate, Big plate, Grams) and how it was made (extra oil, fried plantain, chicken). What if: nothing logged; over target (amber bar, "One day over doesn't change much. Your week is what counts."); fasting ("Paused while you fast"); no match ("Add abacha", community estimate until checked). Offline: Nigerian list on the phone works; community foods and adding need a connection. kcal values are placeholders until verified data is in.

## Food library (designed 4 Dec, PRD 3.4)

| Part | Rule |
|---|---|
| Search | "Add to lunch", "Search Nigerian foods", tabs All, My foods, Meals. Before typing: Recent, Nigerian categories (Swallows, Soups, Rice, Beans and yam, Snacks, Drinks), Create a food |
| Results order | Verified (green tick) first, then Community estimate (amber, with how many logged it), then the user's own ("Only you") |
| Portion | "Measure with" picture tiles: the food's own units, hand portions (palm, fist, cupped hand, thumb) and grams. Oil Light, Normal, Heavy. Eaten with None, Chicken, Fish, Beef. kcal, protein, carbs update live |
| Hand size | Asked once, the first time a hand portion is picked: "Fists come in sizes", Small, Medium, Large, "Not sure? Pick Medium." Changed in Profile (Hand portions) |
| Create a food | Name, measured by (Palm, Fist, Plate, Wrap, Ladle, Piece, Cup), kcal, protein, carbs for one ("Your best guess is fine"). Private by default; "Share with the community" makes it a Community estimate. Offline saves privately |
| Community food | Amber "Added by a FitApp user", "Logged by 23 people. FitApp checks it once 50 people use it." Report a problem: calories wrong, duplicate, not a real food |
| Verified | The person who added it sees "Your Ofada stew was verified by FitApp" in My foods and a notification |
| Meals | Saved combos added in one tap, saved from any meal on the Food page. Empty: "No saved meals yet" |
| Food today | Empty meals show suggested kcal (daily target split by eating style) |
| Later | Admin review (Supabase until v1.1), recipes, barcode, fat |

## New goal (designed 2 Dec, modelled on Streaks and Habitify)

| Part | Rule |
|---|---|
| Name | Field with a live icon preview on the left; placeholder "For example, stretch before bed" |
| Icon | 16 line icons in two rows of 8 (stretch, walk, water, train, sleep, read, fruit, vegetables, pills, breathe, phone down, cycle, morning, heart, journal, cook). The name picks one by keyword; tapping another overrides it; no match shows the first letter |
| How often | Every day or Some days; Some days shows day chips Su to Sa |
| Track it by | Done or not, or A number. A number opens a "Target a day" card: the amount (type it or use minus and plus; steps go up in 500s), a unit chip (Times, Minutes, Glasses, Pages, Steps, km) picked from the name, and a summary line like "8 glasses a day" |
| Remind me | Switch with a time |
| Save | Sticky "Add goal", grey until there is a name. Back on Goals the new row rises in and a toast says "Goal added." |
| Offline | Works fully offline; no extra states |
| Opened from | New goal on Goals and Home, Add a goal in Quick log |

## Loading and refresh (decided 27 Nov, Ehimen's rule)

| Situation | What shows |
|---|---|
| App start (checking sign-in, profile gate) | Full-screen FitApp word loader |
| A screen is fetching its data and has nothing saved on the phone yet | Full-screen skeleton (Ehimen's reference, 27 Nov): the screen's real layout with every content part as a flat block |
| A screen opens with saved data on the phone (most opens, even offline) | The saved data straight away, updated quietly in the background |
| Pull to refresh | Every screen with data can be pulled down to refresh. Content stays on screen; a small ox-blood loader shows at the top while it reloads. If it fails, an error toast with Try again |
| Onboarding screens | No pull to refresh (no data to reload) |
| Buttons that send something | Answer the tap at once with a spinner and a verb: "Sending code", "Checking code", "Saving your answers" |

Skeleton rules: blocks in the Border colour (#E8DFD0) on the Background, 16px corners for cards, 8px for text lines, sized and placed exactly like the real content so nothing jumps when it arrives. The screen title, back arrow, tab bar and the main button stay real (the button disabled until data is in). Flat: no shimmer sweep, no gradient; all blocks pulse together between 100% and 60% opacity on a slow 1.4 s loop. Show only if loading passes 400 ms. Real content fades in over 200 ms, top to bottom, 30 ms apart. Reduced motion: no pulse, static blocks. Designed with each screen.

Full-screen word loader: the narrow "FitApp" word on the Background ground, a short ox-blood bar sweeping a 72px track under it. One motion. Only shown if the wait passes 400 ms, then stays at least 600 ms so it never flashes. Reduced motion: the bar pulses instead.

Pull to refresh in the PWA: an installed PWA doesn't give a reliable pull to refresh of its own, so FitApp builds its own and turns off the browser's (overscroll behaviour), so there's never a double refresh. The pull stretches a little past the top (rubber banding), the loader appears once the pull passes about 64px, and lets go into the refresh.

Native later: Reanimated. Lottie stays parked for v1.1 per the PRD.

## What if screens (rule, 2 Dec)

Every screen is designed with its what if versions, each with an offline version: empty (no data yet), optional parts missing (no injury, no new best), first time, and leaving or finishing early.

## Online and offline (rule, 2 Dec)

FitApp is a PWA for people on patchy data. The rule: anything that is about you and today works offline; anything that needs other people or a big catalogue needs a connection, but never blocks what you already have. Anything opened before shows its saved copy straight away. Design every screen for both columns below.

### Feature by feature

| Feature | Offline | Online only |
|---|---|---|
| Opening the app | App shell, fonts, welcome slides, install guide are precached | Updates to the app itself |
| Onboarding questions | Work fully; answers kept on the phone for 24 h | |
| Sign in, Welcome back, Enter code | Offline banner, buttons off, no error | Sending and checking the code, Google, Apple |
| Home | Saved week, today's session, Today list, with the quiet "Offline" line at the top | Pull to refresh, first load with nothing saved |
| Sessions (start, log sets, finish) | Work fully; sets save on the phone, session done screen and share card shown from local data | Syncing to the account |
| My plans (started, saved or opened once) | Saved on the phone, work fully | |
| Starter plans (the few "Browse plans" suggests after onboarding) | Shipped with the app, so a new user can start offline | |
| Global plan library (browse, search, new plans) | Shows "Connect to browse all plans" with the saved and starter plans still listed | Browsing, searching, downloading a new plan |
| Exercise library | Saved on the phone after the first load (small), including the ones in your plans | First download, new exercises |
| Food logging | Nigerian food list ships with the app; logging and the calorie bar work | Community foods search, adding a new community food |
| Water, weight, goals | Work fully. Goals live on the phone: seeing, adding and ticking them never needs a connection, and built-in goals ship with the app, so Goals never shows a full-page error (Moni, 2 Dec). A failed sync shows the toast "Couldn't sync your goals" with Try again over the list | Syncing |
| Fasting timer and check-ins | Work fully; safety warnings run on the phone | |
| Injuries (log pain, status, note, mark as cleared) | Work fully; swaps and exercise flags update at once from the local copy | |
| Group check-in | Saves with the time you tapped; shows "Counts when you're back online" | Group feed, members' check-ins, joining or leaving a group |
| Group streak | Shows the last synced count, marked as last synced | Counting it. On sync, an offline check-in counts for the day it was tapped, not the day it synced, so bad data never breaks a streak |
| Your own streaks and weekly count | Counted on the phone, checked again on sync | |
| Progress, weekly and monthly recap | Built from data on the phone | Data from other devices |
| Share cards | Built and shared from local data (session done, injury cleared, weekly recap) | The link in the card opens only online |
| Reminders | Set and stored on the phone | Push delivery (Web Push needs the server; on iPhone only once installed) |
| Profile and settings edits | Save on the phone, sync later | Email change, account deletion, data export |

### Patterns

| Pattern | Rule |
|---|---|
| Quiet offline line | On screens that work fully offline (Home, Injuries, Goals and other lists): the word "Offline" in grey 13px with a small offline icon, at the top. No card, no button. On Home it sits above the date; on pushed screens it sits on the back arrow row, right side. Disappears when the connection returns (2 Dec, Ehimen: the big banner made Home look broken) |
| Offline banner | Only where being offline stops something (Sign in, Enter code, plan library): card with a 24px icon, "You're offline" in 16px, one grey line saying what can't happen yet, Try again pill on the right. Never an error colour |
| Saved offline | Toast "Saved on this phone" the first time something saves offline in a session, not on every tap |
| Waiting to sync | Items made offline that other people will see (group check-ins) carry a small grey clock and "Counts when you're back online" until they sync |
| Back online | Queue syncs in order by itself; toast "Back online, synced" once it clears. Nothing is ever lost because the user was offline |
| Online-only actions | The button stays visible but turns grey with a short reason ("Connect to browse all plans"), never hidden, never an error toast |
| Conflicts | Logged sets, meals, water and check-ins only add, so they never clash. For edits (a note, a setting), the latest change wins |
| Nothing saved yet and offline | The screen's error card: "You're offline. This shows once you connect." with Try again |

## When something goes wrong (2 Dec)

Users never see error codes. Most failures share one message; only cases that need a different action get their own screen. Canvas row: Shared error states.

| Case | What shows |
|---|---|
| Offline, nothing saved yet | "You're offline", "Your week shows once you connect." No button; loads by itself when the connection returns |
| Offline with saved data | No error, just the word "Offline" at the top |
| Server error or crash | Centred card: "Couldn't load your week", "Something went wrong on our side.", Try again. Other screens use the same card with their own title |
| Slow, no answer after about 10 s | Skeleton stays, "Taking longer than usual" with a small spinner at the top. Then the server error card if it still fails |
| Session expired | No error, straight to Sign in (profile gate) |
| Planned maintenance | Full screen, no tab bar, "FitApp is being updated", reloads by itself. With saved data the app works as if offline instead |
| App too old for the server | Full screen, "A new version of FitApp is ready", Update reloads the PWA |

## Toasts (designed 26 Nov, resized 30 Nov)

| Part | Rule |
|---|---|
| Position | Top of the screen, 44px from the top edge, full width inside the 20px side padding (Ehimen, 30 Nov, after the Stedy reference). It covers the back arrow while it shows. Top, not bottom, because the keyboard covers the bottom on form screens |
| Size and shape | 64px tall, 20px corners, 1px border, flat, no shadow. 34px icon circle, 16px text |
| Success | Success tint fill (#E6EBD6), border #C9D3AE, text #4F5C2A, success-green circle with a cream tick |
| Error | Card fill, Border, ox-blood text, ox-blood outline circle with "!". Action (Try again, Send new) on the right, no divider line, 48px tap target, primary text |
| Amber | Only for safety toasts (injury, fasting), never for generic warnings |
| Text | 16px, weight 500, short: "Code sent. Check your email." |
| Lifetime | Success leaves after about 4 s. Errors stay until the user acts or types again. One toast at a time |
| Motion (ux-motion) | Grows from the top edge (origin awareness), overshoots 3px and settles in 420 ms (follow through), the tick draws in as it lands (secondary action), leaves in 150 ms ease-in (fast closing). Swipe up to dismiss early, with a little stretch at the edge (rubber banding). Reduced motion: a 150 ms fade |

## Design system (hard rules)

Flat: no gradients, shadows or blur. Font weights 400 and 500 only. Sentence case. No em or en dashes in copy. 16px card corners. Touch targets 44px+. No emoji.

The colours below are settled. Use them as they are; don't reopen them when designing screens.

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | #F2EDE4 | #16110F | Ground |
| Card | #FBF7EF | #221C1A | Cards, inputs, nav |
| Border | #E8DFD0 | #332A28 | Borders, tracks, skeleton blocks |
| Primary text | #1F1A15 | #F2EDE4 | Also the active nav circle |
| Secondary text | #78685A | #A0907D | Never on Border fills |
| Accent (ox-blood) | #6B2737 | #B04F62 | Buttons, selected, progress, Quick log button |
| Accent tint | #EDDEE2 | #2E2024 | Selected chips |
| Amber | #E89A2B | #F0AA3C | Safety signal dot/icon only |
| Amber tint / border / text | #FBEBD3 / #F0C98A / #8A5410, #5E390A | tbd | Safety cards and tags |
| Success | #6B7A3E, text #4F5C2A, tint #E6EBD6, border #C9D3AE | #8A9A52 | Done, verified, resolved, success toasts, goal done tick |
| Sheet scrim | #8C8079 | tbd | Flat ground behind bottom sheets |

Amber is for safety only (injury flags, fasting warnings, calorie overshoot, community-estimate food badge). Ox-blood and amber never mix on one element. No red; destructive = ox-blood text.

## The FitApp look

1. Type: Archivo is the one font family. Chosen 26 Nov 2026; the earlier heading and body fonts read as generic.
   - Display (titles, section headings, hero numbers, big background numerals): Archivo Condensed Medium with tight tracking. 104px hero numbers, 40px tab page titles, 32px pushed screen and form titles, and section headings
   - Heading sizes (2 Dec, Ehimen: headers were too big and broke onto two lines): question and form screens (sign in, enter code, profile questions, install guide, age gate, schedule, you're set) 32px at -0.6px, line height 1.05. A heading stays on one line unless it truly has too many words; shorten the wording before letting it wrap. App page titles (Home empty, Injuries, Goals) 40px. Welcome slide headlines 50px. System screens (maintenance, update) 32px
   - Body and UI: Archivo. 15 body, 13 secondary, 12 captions, 11 minimum. Weights 400 and 500 only, bundled with the app in assets/fonts/
   - Native later: check the condensed width is available in the font package before building
2. Hero numbers: one key number per screen at 104px in the display face, tabular figures, small unit beside it
3. Adire motif: small geometric mark (concentric circles, diamond, concentric circles). Ehimen rejected it on the You're set screen (27 Nov): FitApp should feel like fitness, not a cultural pattern. Don't use it on new screens; whether to drop it entirely is open. Milestones use fitness visuals instead (the booked week strip, big numbers)
4. Voice: plain, warm, direct, like a steady friend. No hype, no guilt, no exclamation marks. Direct about the user's habits, neutral about others, never comparative. Health screens carry "Guidance, not medical advice."
5. Short copy (Ehimen, 26 Nov): a screen is the question or title, at most one short helper line, and the answers. Option subtitles only when they add real examples. No explanatory paragraphs. Don't invent copy Ehimen didn't ask for
6. Restraint: 20px side padding, one primary button per screen, no filler. Prefer one list card of rows over many separate cards (Ehimen, 27 Nov)
7. Icons: familiar line icons that people recognise. Uniqueness comes from shapes and layout (the floating nav, the week strip), not from invented icons. Food icons match the food (rice mound for jollof, a lump for eba, a skewer for suya)

## Font loading in the PWA (rule, 26 Nov)

FitApp is a PWA, so the font must work offline and on bad data, not only when Google's servers answer.

| Rule | What it means |
|---|---|
| Ship Archivo with the app | Self-host four static Archivo files (Regular and Medium, normal and condensed) in assets/fonts/. Do not load it from Google Fonts at runtime. The service worker precaches it with the app shell, so it shows offline |
| Text shows straight away | Use swap: text renders at once in the fallback font, then switches to Archivo when it is ready. Never blank text while the font loads |
| Fallback font | The phone's own font: Roboto on Android, San Francisco on iPhone, Segoe UI on Windows, then any sans-serif |
| Fallback is size-adjusted | Give the fallback a size adjustment that matches Archivo's width and height, so the layout doesn't jump when Archivo swaps in |
| Known loss on fallback | System fonts have no condensed width, so headlines and big numerals come out wider and may wrap onto more lines. Layouts must still fit when that happens: no fixed heights on headline boxes |
| Only what we use | Ship the 400 and 500 weights and the 75 and 100 widths only, to keep the file small |

## Structure

Five tabs: Home, Plans, Social, Progress, Menu, in the floating nav (see Navigation). The Quick log plus sits beside the nav on the right. Exercise library, fasting and food are reached from Plans. Pushed screens: plain back arrow (no circle, no fill), 22px icon in an invisible 44px tap area pulled left so the arrow lines up with the 20px text edge; sticky bottom button. Sheets: scrim, rounded top, grab handle.

## Onboarding (decided 30 Nov to 2 Dec)

- Order (matches the built app): welcome slides, profile questions, Sign in, Enter code, profile gate saves the answers, When will you train, You're set. Answers are kept on the phone for 24 h until sign-in. Under 18 sees the age gate after sign-in and is signed out
- Welcome slides: four feature cards over a pale numeral, big icons, headline only, all four slide in from the right the same way. Get started opens the profile questions; slide 4 also has "I already have an account"
- Profile questions: no step count and no progress bar, so users don't see how many screens are left. Train (Cardio, not Cardio and running), Goal (Lose weight, Maintain weight, Build muscle, Get stronger, Get fitter), Days a week (just the number, no "You're becoming" line), Experience ("How experienced are you?": Beginner, Some experience, Experienced, 2 Dec), Sex ("What's your sex?": Male, Female, Prefer not to say with "We'll use an average", 2 Dec), About you (date of birth, height and weight on one screen, no helper or age line), Eating style ("How do you eat?": Balanced, High protein, Low carb (less rice, yam, bread and swallow), Pescatarian, Vegetarian, Vegan; modelled on Lifesum and MyFitnessPal diet types, check against the built app, 2 Dec), Activity ("What's your activity level?": Sedentary, Moderately active, Very active, each with job examples). All questions work offline the same as online, so they need no extra states. The old Saving and Save failed screens were removed (2 Dec); answers save after sign-in
- Sign in (new users): "Sign in with your email", email code only, no Google or Apple
- Welcome back ("I already have an account"): email code, Google and Apple. The only place Google and Apple appear
- Signing you in (/auth-callback, 2 Dec): after Google or Apple. FitApp word with the App loading sweep bar and "Signing you in" (only past 400 ms, at least 600 ms). Failed: "Couldn't sign you in", Try again and Use email instead, back to Welcome back. Offline: "Offline" at the top, "You're offline", "We'll finish signing you in once you connect.", continues by itself
- Enter code: "Sent to" plus the email and Change. Under the boxes, No code? with Send a new one, then a lock note: Keep this code to yourself. FitApp will never call or message you to ask for it, not even our staff
- When will you train: week starts on Sunday, days pre-picked from days a week, reminder time cards plus an "Or set your own time" field, Start today or Start Sunday. Day labels Su, M, Tu, We, Th, F, Sa (only Monday and Friday single letters)
- You're set (2 Dec): "Built from your answers". Their goal, training days, focus and activity tick in one by one, then "So your plan starts with" and the plan, then the week strip. See your plan goes to Home
- Install guide: "Install FitApp on your home screen", iPhone only, no Done button (a page can't tell when Add was tapped); Not now shows it again at most once a week

## Choices made while designing (confirm or change)

- Exercise library lives under Plans
- Injured exercises stay in lists with an amber "Loads your knee" tag by default; hiding them is an opt-in switch
- Filter chips use muscle/region names; joints matter only for injury matching
- Session logger: rest timer is a normal bottom block (can't cover the active set), warm-up row "W", working sets numbered from 1
- Groups list members in join order, never ranked
- Quick log: Start session is the one ox-blood tile
- Welcome slides: Skip on slides 1 to 3 goes to slide 4 (Get started); slide 4 has no Skip
- Enter code: the built app submits by itself on the 6th digit; the canvas keeps a Continue button only because Play can't navigate on its own
- End of onboarding needs profiles.training_days and profiles.reminder_time, and the notification permission prompt after Set my week (on iPhone only once installed)
- Week strips (2 Dec, Ehimen): every week strip starts on Sunday and uses Su, M, Tu, We, Th, F, Sa everywhere: Home and all its states, You're set, When will you train, New goal day chips, Session done

## Group posts (4 Dec)

From Session done, a "Show your crew" card opens Post to your groups. The post carries the session card, an optional photo and an optional line. Groups the session counts for are ticked by default; a group that counts something else stays unticked and says the post won't check you in. The button counts the groups (Post to 2 groups), or reads Pick a group when none are ticked. Photos show "Gone in 7 days", delete after 7 days, and only the group sees them; the post itself stays. In the group, the three dots let you delete your own post or photo early, or report someone else's photo.

What if: no photo posts the card alone; a photo older than 7 days shows "Photo gone after 7 days"; offline queues the post ("Post when back online") and checks you in once back.

Screens: SessionPost, SessionPostPhoto, SessionPostOffline, GroupPost, GroupPostExpired. Tab bars on every Home version and Plans now link to Plans, Social, Progress and Menu.

## Exercise library (4 Dec, modelled on Hevy and Strong)

From Menu and Progress (Your lifts, See all). "Exercises" 32px, search 240 exercises, muscle chips (All, Chest, Back, Legs, Shoulders, Arms, Core, Cardio), Recent with last time's best set, then the list (equipment icon, name, muscle and equipment), rows open Exercise detail. Injury: amber "Hide what loads your shoulder" switch, off by default; tagged rows say "Loads your left shoulder". "Create your own exercise": name, main muscle, equipment, log it by (kg and reps, reps only, time, distance and time); only you see it; the button names what's missing. What if: no injury (no switch, no tags); no match ("No exercise called battle ropes", Create battle ropes); offline (works, it lives on the phone); offline before it ever downloaded (offline card, only your plan's exercises).

## Food: edit and saved meals (4 Dec, modelled on MyFitnessPal)

Tap a logged food: big kcal, protein and carbs, how much, measure with, meal chips to move it. Save grey ("No changes yet") until something changes; moving reads "Move to dinner". "Remove from lunch" in ox-blood text, away from Save, removes at once with an Undo toast. Three dots on a meal with food: Save as a meal, Clear lunch (Undo toast). Save as a meal: name, foods, total, Save meal, toast "Saved to your meals". What if no name: "Name your meal" grey. All of it works offline.

## Water (4 Dec, reworked)

From Home (Water row) and Quick log. Big count in what you drink from, of the goal, litres under it. Tiles show that container (glass, sachet, bottle); tap one to fix a mistake. This week bars against 2 L. One button names the container (Add a glass, Add a sachet). Top right opens "Drinking from": Glass 25 cl, Sachet water 50 cl, Bottle 75 cl, Big bottle 1.5 L, and the daily goal in that container (4 sachets, 2 L a day). Picking one changes the count, tiles and button at once; the goal is kept in litres so switching never loses what was drunk. What if: nothing yet ("Log my first glass"); goal hit (green, "Topped up for today"); religious fast ("Paused until iftar"); offline works.

## Settings (4 Dec)

Units: weight, height, distance, water, two-way switches, past entries switch too. Privacy and data: what groups see and never see, community foods you shared, crash reports switch (off by default), Download my data (emailed, toast), Delete account; offline greys download and delete. Help: search, top questions (answers on the phone), WhatsApp chat (needs a connection), Report a bug (sends later offline); answers end with "Did this help?". Hand portions in Profile: Small, Medium, Large fist tiles, "Not sure? Keep Medium.", counts from today. All work offline.

Home: the Fasting row is now on Home, Offline, One row failed and Monday; the Water plus opens Water. Quick log (the plus beside the nav) now opens over the current Home; Water there reads "Glass, sachet or bottle".

## Motion: Quick log and nav (decided 4 Dec, for the build)

Quick log opens where you are. It is one overlay shared by every tab, never its own page; tapping the plus never navigates.

| Part | Rule |
|---|---|
| Open | The plus turns 45° into an X (same button, 220 ms ease-out). The menu unfolds out of the button: origin at the button's centre, scale 0.05 to 1 with the corners going from round to 16px, 300 ms ease-out. Rows rise in from the bottom up, 30 ms apart. Scrim fades in over 200 ms |
| Close (Ehimen, 4 Dec: tucked back into the X) | Tap the X, the scrim, or pick an item. Rows drop away top first (18 ms apart, 120 ms), then the menu folds back into the button (scale to 0.05, corners rounding, 240 ms ease-in) while the X turns back into a plus. Still a little faster than opening |
| Nav tab change | In the app the nav is one persistent component: the dark circle slides to the tapped tab in 200 ms ease-out (shared layout animation), the icon under it crossfades grey to cream, and on arrival the circle and icon give one clear bounce (circle overshoots to 1.18 then settles; icon dips, rises 5px, settles, about 500 ms) and then stay still. No idle or looping motion on the active tab |
| Press | Every nav icon and the plus scale to 0.97 on press, 100 ms |
| Reduced motion | No scale, slide or bounce: a 150 ms fade only |
| Canvas note | The canvas can't slide the circle between tab screens (each is its own page), so it fakes it with a pop and bounce on arrival. Build the real slide |

Build hints: React (PWA) with Motion (`layoutId` on the circle, `AnimatePresence` for the Quick log exit); React Native later with Reanimated layout transitions.

## Food categories and meal sheet (4 Dec)

The Nigerian foods tiles on search (Swallows, Soups and stews, Rice, Beans and yam, Snacks, Drinks) open their category: chips at the top switch category in place, each food shows its usual portion and kcal with Verified or Community estimate, tap to pick a portion, "Not here? Create it" at the end. Offline: verified foods work, community ones are hidden with "Community foods show once you're back online." Stews sit with soups.

The three dots on any meal with food open the meal sheet on the Food page itself (no new screen): Save as a meal (opens with that meal's foods) and Clear breakfast. Clearing hides the meal, updates the big number and shows an Undo toast. Same rule as Quick log: options open where you tapped.

## Branching onboarding (7 Dec, replaces the old profile questions; modelled on Lose It)

Four parts: You, Training, Food, Fasting. Single-choice answers move on the moment you tap; Continue only on forms, multi-picks and milestones. The section name sits top right; no step counter. Each part ends on a milestone: icon, what was set, one big result (one line), one short line, and the 4-node track where the new node pops and its tick draws in.

You: goal (Lose weight branches to Pick your pace: Steady 0.25, Balanced 0.5 recommended, Faster 0.75 kg a week, never below a safe minimum), why start today, sex, About you (the original date of birth, height and weight screen), activity level (the original screen, now tappable). Training: where you train (Home branches to what's at home; Running branches to longest run lately and skips level), training level, how many days, your circle (Not many healthy habits opens Find your crew; Yes, help me makes Groups open as "Let's find your crew" after sign-up), any pain (Yes branches to where it hurts and severity, milestone shows swaps). Food: how you like to eat, how often you eat, hand portions with fist size asked once. Fasting: health (style, one meal a day runs the safety check, any yes opens Long fasts are off), faith (each fast gets its own screen: Ramadan asks suhoor and iftar; Lent asks when you break the fast, 12 noon, 3 pm or 6 pm, and which days, Sunday free by default; another fast asks its end time and days), or not now (milestone ticks as Fasting off). Then how did you find us, Sign in, When will you train, You're set. Welcome slide 4 Get started opens it.
