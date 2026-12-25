# The playable SwoleBound

- Normal game: https://claude.ai/artifact/Q67fMVrDSHSNMf9ASCccVF
- Test version (admin panel): https://claude.ai/artifact/LjfBfqDkF74zXmhMCRjGdw
- Both are private pages, built from the same code. Keep these links: update them, never make new ones.

## Build
- `python3 build.py <folder>` makes the normal game, `python3 build.py <folder> --test` the test version. It takes the screens from the other folders, see `parts.json`.
- `python3 build.py <folder> --real` makes the contest version: Hevy sign-in, no made-up workouts, real clock, `privacy.html`. It needs our server, so its files go to `rules/server/public` when it is put online. It warns while the privacy page has open fields such as [NAME].
- `node standin.mjs <folder built with --real>` runs the contest version on this machine at http://localhost:4172 with our real server code and a stand-in for Hevy. The top of the file says how to log a workout or move the clock.
- `node serve.js` builds and serves it on this machine.
- `SCREENS.md` says how a screen plugs in. Change a screen in its own folder, then build again.
- Both pages declare `{"downloads":true,"ui":{"claims":"all"}}`: saving the picture and no button row on top.
- Updating a page: send only the changed files with the page's live version.

## First screen and demo (25 Dec 2026)
- First screen = `S.connect` in `settings.js`: white "Connect with Hevy" with our own dumbbell, "Try the demo" as a stone board. No Hevy logo, not even redrawn: their terms (clause 11) want written approval, and juraj won't ask.
- Demo, juraj's wish: the regular game from hero creation on, all gear unlocked, preset workouts in the Today window, "Next day" as often as wanted, no test tools. A strip on top says Demo and leads back to the first screen. In the contest version it has its own save in the browser (`swolebound-demo-1`) and never touches the server. The normal link is always the demo.
- Preview picture for shared links: `logo/share/make.cjs`, juraj chose `words-b`. `build.py --real` puts it in with the address from `rules/server/wrangler.toml`.

- The three heroes on it are a finished picture, `src/heroes.png`: `node game/heroes.cjs` draws it again after the bodies change. `logo/share/make.cjs` does the same for the preview picture.

## 12 muscle groups (25 Dec 2026)
- `Rules.MUSCLES` = `PixelChar.MUSCLES`, in the same order; names in `Rules.NAMES`. Only Hevy's main muscle of an exercise counts. Icons: `node day-screen/build/muscleicons.js 24|32 out.png`, flexing poses: `day-screen/play/poses.js`, which muscle lies under a pixel: `day-screen/play/zones.js`.
- Old saves: finished weeks are rewritten when the save is read (`to12` in `rules.js`), the running week is worked out again anyway. Checked with a save made by the version before, through the real server code.

## In src
- `shell.js` screens, hero drawing with two workers and a queue (what is on the screen goes first), caches. `setup.js` save, clock, made-up workouts. The day screen lives in `day-screen/play` now; `src/day.js` is the old one, unused. `intro.js`, `signs.js`, `ui.js` (canvas of art size, enlarged by CSS), `sound.js`, `settings.js` (settings and the Connect screen), `admin.js` (test version only).

## Checked on 2026-12-24
- Whole weeks by pressing buttons, all three classes, won and lost, progress after closing. All 18 bosses, a finished fight each. 390x844, 360x640 and 320x568. A processor slowed down 4 times: about 60 pictures a second on every screen.
- Contest version against the stand-in: sign-in, first sync, a workout arriving by itself, reload, disconnect.
- 25 Dec: contest version, a whole week in kg and in lbs with messy workouts (bodyweight, assisted, cardio, 18 exercises with 162 sets, foreign letters, emoji, deleted exercise, empty workout), and the same save on a second device. The whole demo week in Chromium and in WebKitGTK (Safari's engine on Linux). juraj's own phone works.
- Not checked: a real Hevy account, an iPhone, how the sounds feel.
