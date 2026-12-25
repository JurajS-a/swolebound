# SwoleBound: shared data format (version 2, after juraj's first play)

Written by the game rules thread, 24 Dec 2026. What changed in version 2 is at the end. Only that thread edits this folder. Need a field? Message it.
Everything is plain JavaScript, no libraries, no build step. Files are in `rules/site/`. Load in this order; each adds one global and also loads in Node:

    character-creation/site/rewards.js   Rewards  what achievements unlock (owned by the character creation thread, read by the rules)
    rules/site/rules.js                  Rules    the whole game logic, no screens
    rules/site/hevy.js                   Hevy     reads workouts from Hevy's API
    rules/site/demo.js                   Demo     made-up workouts in Hevy's format, for testing

## Use it

    const source = Demo.source({now})          // later: Hevy.source({...}); same two methods
    const game = Rules.create({source, now})   // now: () => Date. The rules never read the clock themselves, so test controls can skip days
    await game.load()                          // reads the save and the workouts
    const s = game.state()                     // everything a screen needs. Read only, call it again after any change

| Call | What it does |
|---|---|
| `game.quests({type, cls})` | the three quests the week will have, for the quest window: `[{id, title, text, have:0, need, gives:{title:{id,name}, pose:{id,name}}}]`. All three run during the week, nothing has to be chosen. (`reward` is always null now) |
| `game.start({type, hero, boss})` | starts a week. `type` chill, grinding or beast. `hero` as saved by character creation (`cls` in it). `boss` optional id. `quest` (an id of the three) only puts that one first |
| `game.pick(weekId, {pose, title})` | after a WON fight: the pose and title that stay with this battle, ids from `week.prizes`. Works for the running week and for past ones, can be changed any time. `null` takes one off, a left out one stays. Returns the state. Errors: `not-won`, `not-earned` |
| `game.offer({type, cls})` | `{quests, boss}` a week would get |
| `game.dress({head, shorts, shoes, extra, scheme, hair})` | changes the running week's hero until the fight; left out fields stay, class, sex and skin are ignored. Returns the state. Errors: `no-week`, `already-fought`, `locked-gear` |
| `game.rest(true or false)` | the rest day button for today; false takes it back. On day 7 it ends the week |
| `game.fight()` | settles the week. Returns `{outcome:'won' or 'lost', unlocked:[reward names], week}`. Call it when the battle STARTS, then play it for that outcome |
| `game.watched(weekId)` | the player has now seen the battle of a week that settled itself |
| `await game.refresh()` | reads workouts again |
| `game.news()` | what happened since `game.seen()` was last called, see News |
| `game.seen()` | marks the news as shown |
| `game.unlockAll(true or false)` | test control: every reward counts as owned and wearable; kept in the save |
| `game.reset()` | wipes the save (test control only) |

`start`, `rest` and `fight` throw an Error with `.code` when not allowed: `week-running`, `fight-first`, `too-early`, `not-ready`, `no-week`, `already-fought`, `trained-today`, `locked-gear`, `unknown-quest`, `unknown-type`, `unknown-class`, `unknown-boss`.

## State

    {
      today:'2026-12-24',
      phase:'new' | 'travel' | 'boss' | 'over',
      canStart:true, startFrom:'2026-12-24',   // startFrom: first date a new week may start
      week: Week | null,                       // the running week; null in phase 'new'
      past: [Week],                            // finished weeks, newest first
      counts:{knight:{bosses,weeks,beast,grinding,chill,prs}, elf:{...}, pirate:{...}, streak, weeks, run, quests, lost},
      achievements:[Achievement],              // all of Rewards.LIST with progress
      owned:['knight/shoes/spiked'], isNew:[], wearable:[],   // reward names, see Rewards
      unlockAll:false, unit:'kg' | 'lbs', user:{name} | null,
      problem: null | 'offline' | 'signed-out' | 'busy' | 'hevy-error',   // reading workouts went wrong; the game still opens
      saveProblem: null | text
    }

- `new`: no week is running, show "Start the week".
- `travel`: days 1 to 6. `boss`: day 7. `over`: fought, but it is still day 7; the next week can start tomorrow.

### Week (running and past weeks have the same shape)

    {
      id:'2026-12-21', start:'2026-12-21', end:'2026-12-27', tz:'Europe/Zagreb',
      day:4,                       // 1 to 7, stays 7 afterwards
      type:'grinding', cls:'knight',
      hero:{cls,sex,skin,hair,head,shorts,shoes,extra,scheme},
      boss:{id:'dumbbell-ogre', name:'Dumbbell Ogre', cls:'knight'},
      goal:{type, name:'Grinding', need:3, max:4, done:2, left:1, met:false, possible:true},
      days:[7 x Day],
      trained:{chest:1, ...},      // how many days each area was trained, not capped at 3
      levels:{chest:1, shoulders:1, biceps:2, triceps:1, forearms:0, core:0, upperback:1, lowerback:0, glutes:0, quads:0, hamstrings:0, calves:0},   // muscle stages 0 to 3
      muscles:{chest:{times, sets, reps, kg, top:{title,kg,reps} | null, days:[1,3]}, ...},
      workouts:[WorkoutSummary], prs:[PR],
      tooLate:[WorkoutSummary],    // forgotten workouts logged on day 7 or later: they do not count
      quests:[Quest x3], secret:Quest,   // quest = the first unfinished one of the three, only for older code
      prizes:{titles:[{id,name}], poses:[{id,name}]},  // earned by finished quests (the secret one too), empty after a lost fight
      pick:null or {pose:id or null, title:id or null}, title:null or {id,name}, pose:null or id,  // what the player picked for this battle
      turns:[Turn],                // the replay, one per day trained
      stats:{workouts, days, sets, reps, kg, minutes, prs, best:{title,kg,reps} | null},
      fight:{ready:false, outcome:null | 'won' | 'lost', expected:'won' | 'lost', bossLeft:0-1, watched:true},
      earned:['knight/shoes/spiked']   // reward names unlocked in this week, wearable at once
    }

A week is 7 days from the day it is started (day 1 = that date, in the player's time zone). It is NOT always Monday to Sunday: use `start` and `end` for dates.
`goal.possible` is false once the goal cannot be reached any more. The boss result depends ONLY on `goal.met`. `goal.done` of `goal.need` is the "5 of 3 workouts".
How a week ends:
1. On day 7 the player trains or presses rest day. `fight.ready` turns true and the battle can be played.
2. Or they do nothing. After midnight the week settles itself and is in `state.past` with its outcome and `fight.watched:false`, so the battle can still be shown from there. A lost week waits until 6 in the morning, because a workout from the last evening may still arrive; until then `fight.ready` is true.
`expected` is the outcome if the battle started now. `bossLeft` is how much health the boss keeps when the week is lost. The next week can start the day after day 7.

### Day

    {day:1, date:'2026-12-21', status:'trained' | 'rest' | 'missed' | 'open' | 'future', auto:false, scene:'knight-day1',
     workouts:[id], late:false, levels:{...}}

- `trained` is a completed day. `open`: today, nothing logged and no rest pressed.
- `rest`: pressed, or an empty day that the goal leaves room for (grinding has room for 4 rest days, beast mode for 2, chill for 6). `auto` tells the second kind.
- `missed`: an empty day beyond that room. A lost week therefore shows as many missed days as workouts were missing. A late log can turn it into `trained`.
- `late`: counted through a late log.
- `scene`: the folder in backgrounds/moving/scenes (bosses/scenes for day 7, `<class>-day7`). Rest days get the rest camp by themselves.
- `levels`: muscle stages at the end of that day, so a hero can be drawn as they were on any day.

### WorkoutSummary, Turn, PR

    {id, title:'Push', start:'2026-12-21T17:00:00Z', day:1, minutes:62, sets:18, reps:160, kg:7420, muscles:['chest','shoulders','triceps'], late:false, prs:1,
     exercises:[{title, sets, kg, reps, seconds, meters, volume, text:'80 kg x 8', muscles:['chest'], pr:null | {kind, text:'82.5 kg x 6'}}]}
                                            // kg, reps and text: the best set. volume: kilos lifted in all sets. muscles: the one its main muscle belongs to, none for cardio, full body and other
    Turn: {day:1, date, title:'Push', kg:7420, sets:18, prs:1, exercises:[the same exercises]}   // two workouts on one day are one turn, so turns.length is goal.done
    {workout:id, day:1, exercise:'Bench Press (Barbell)', kind:'weight' | 'strength' | 'reps' | 'time' | 'distance' | 'help', text:'100 kg x 5', kg, reps, seconds, meters, before:{kg, reps, seconds, meters}, late:false, counts:true}

`counts:false` marks a record from a late-logged workout: show it, but it counts for no quest or achievement. `Rules.weight(kg, unit)` gives text such as "82.5 kg".

### Quest

    {status:'hidden' | 'open' | 'done' | 'missed' | 'none', id, title:'One more rep', text:'Do one more rep than last time on any exercise, with the same weight or more.', have:0, need:1}

`week.secret` is `{status:'hidden'}` until the first of the three quests is done, then becomes a normal quest with a rare title. `none`: the first one was finished too late in the week to get a secret one.

Every quest has `gives:{title:{id,name}, pose:{id,name}}`, drawn at random when the week is offered. They belong to that week only and change nothing in the fight. Pose ids are clips of PixelChar (`win_biceps`, `win_lats` ...), names have at most 16 letters. `gives` is null in weeks from before 24 December. All of them: `Rules.POSES`, `Rules.TITLES`, `Rules.RARE`.

`state.user.name` is the player's Hevy username, or `state.user` is null.

### Achievements and unlocks
What each achievement gives is `Rewards.LIST` in `character-creation/site/rewards.js`; reward names are written `knight/shoes/spiked` and `scheme/gold`.
`state.achievements` is that list with progress: `{...entry, have:2, done:false, isNew:false}`.
- `owned`: everything earned so far. `isNew`: earned in the running week. `wearable`: the same as `owned`, new gear can be worn at once. `start` and `dress` refuse locked gear with `locked-gear`; anything not in `Rewards.LIST` is free.
- `counts.<class>.bosses`: weeks won with the class. `beast`: beast mode weeks WON. `prs`: records set in time during weeks with that class, also in lost weeks.
- `counts.streak`: longest run of wins without a loss, breaks between weeks are fine. `counts.weeks`: longest run of wins in weeks that follow each other (at most 3 days between two weeks). `counts.run`: the current run of wins.
- `counts.quests`: quests done, first and secret ones together.

### News
A list of `{kind, ...}`, in the order to show it: `day` {day}, `late` {workout}, `workout` {workout}, `level` {muscle, from, to}, `pr` {pr}, `quest` {quest}, `secret-open` {quest}, `secret` {quest}, `goal` {goal}, `unlock` {reward} (its name).

The order inside a list: what happened first comes first.

## Fixed lists
- `Rules.CLASSES` elf, knight, pirate. `Rules.MUSCLES` the 12 muscle groups above, `Rules.NAMES` their names in lower case, `Rules.AREA` which of Hevy's groups belongs to which. Only an exercise's main muscle counts, once a day. Weeks saved with the 8 areas of before 25 December are rewritten when the save is read. `Rules.TYPES` names and counts of the week types.
- `Rules.BOSSES`: `{id, name, cls}`. Pass `bosses:[ids]` to `Rules.create` with the ones that are drawn; only those get picked.
  - knight: dumbbell-ogre, deadlifter, count-repula, dragon-flye, sir-skipsalot, skull-crusher
  - elf: bearbell, abracadabs, treeceps, calf-raiser, hamstringer, wyrm-up
  - pirate: kraken-a-sweat, captain-peg-day, crabs-of-steel, hammerhead-curl, rest-day-siren, moby-thicc

## Test controls
    Demo.source({now, key})                 3 months of made-up workouts. key: remember them, and logged ones, in this browser
    Demo.source({now, preset:'empty'})      a player who never logged anything
    source.log('push', {pr:true})           a workout now. Kinds: push, pull, legs, upper, lower, full, cardio. pr: true or how many records
    source.log('legs', {daysAgo:1})         logged late, for yesterday
    source.log('push', {quest:week.quest})  does what the quest asks (picks its own kind if needed; "areas" can take three)
    source.remove(id)

    const d = await Demo.save({now, day:4, type, cls, hero, boss, rest, prs, goal, levels, past, week, key})
    const game = Rules.create({...d, now})  d is {source, save}: a player in exactly that situation, every option may be left out
- `day` 1 to 7. Day 7 is ready for the battle (rest day pressed): `goal:'met'` (default) wins, `goal:'missed'` loses, `rest:false` leaves the day open. `rest:true` makes today a rest day. `quest` is a quest id. `prs` records this week. `levels:{chest:3}` forces muscle stages.
- `past:false` no finished weeks, `week:false` no running week. With `past`, there are 6 finished weeks, one of them lost.
- A `save` given to `Rules.create` replaces the stored one.
After `log` or a skipped day call `game.refresh()`. To go to the next day, make `now` return a date 24 hours later.

## Saving
`Rules.create({store})` takes any `{read(), write(text)}` (either may be async). Default: the browser, key `swolebound-save-1`; `Rules.create({key:'swolebound-test-1'})` keeps a second, separate save. Hevy keeps the workouts; the save holds only choices and finished weeks.

## With real Hevy accounts
    const source = Hevy.source({onProgress: x => ...})     // 0 to 1, only during the very first reading
    const game = Rules.create({source, store: Hevy.store(), now, onChange})
    await game.load()
- The server in `rules/server` gets a message from Hevy for every saved workout and fetches it, so `load` has it at once. While the game is open, new workouts come in within a minute and call `onChange`. Nothing else to do, and no button for it.
- Connect is a plain link to `/auth/start`. The player comes back to `/?hevy=connected` or `/?hevy=failed`.
- `state.problem`: `signed-out` means show Connect. `offline`, `busy`, `hevy-error`: a small sign is enough, the remembered workouts are used.
- Hevy's terms ask for: a line before Connect (what is read and why), a Disconnect button in the settings (`await source.leave()`, deletes everything, ask once before), a link to the privacy page, and "Not made or endorsed by Hevy" somewhere small. Texts: `rules/entry/`.
- No manual workouts in this version: no Demo, no `source.log`.

## Tests
    cd rules/test && node --test rules.test.js server.test.mjs

## Changed in version 2
- Quests, records and muscles give nothing in the fight: `week.powers` is now always empty and will be removed, `power` and `fight.finish` are gone. New: `week.turns` for the replay.
- Three quests run at once, each gives a title and a victory pose: `game.quests`, `week.quests`, `week.prizes`, `game.pick`.
- New day status `missed`. Day 7 ends by workout, rest day or by itself; `game.watched`.
- `Rules.create({onChange: state => ...})`: called when a workout arrived by itself. With Hevy that happens without the player doing anything; `Demo` does the same after `source.log`. Use it with `game.news()` to animate what came in.
