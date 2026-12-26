# What SwoleBound is made of, and its licences

Checked 24 December 2026 against the files that are really in the built game.

| Part | Source | Licence | What it asks of us |
|---|---|---|---|
| All text | Grenze, by The Grenze Project Authors (Omnibus-Type), https://github.com/Omnibus-Type/Grenze | SIL Open Font License 1.1 | Keep the licence text beside the font files (`hub/grenze-LICENSE`). Don't sell the font by itself. `kit/letters.json` is the same font turned into pixel letters. |
| Logo and icons | Drawn over the letters of Pirata One, by Rodrigo Fuenzalida and Nicolas Massi, https://github.com/google/fonts/tree/main/ofl/pirataone | SIL Open Font License 1.1 | Only finished pictures are in the game (`game/src/logo.png`, `tab.png`, `icon-*.png`), not the font. |
| Body shapes of the heroes (`kit/male.json`, `kit/female.json`) | Body data of MakeHuman / MPFB2, https://github.com/makehumancommunity/mpfb2 | CC0 1.0 (public domain) | Nothing. Only the data is used. MPFB's program code is GPL and is not in the game. |
| Heroes, faces, hair, outfits, weapons, helmets | Our own drawing code (`character-creation/site`) | Own work | |
| 18 bosses and the day 7 places | Our own drawing code (`bosses/code`) | Own work | |
| Travel and rest places | Our own drawing code (`backgrounds`) | Own work | |
| Buttons, frames, icons | Our own drawing code | Own work | |
| Sounds | Made in the browser from plain waves (`game/src/sound.js`), no recordings | Own work | |
| Game, server | Our own code, no outside libraries | Own work | |
| Workouts, exercise names, units | The player's own Hevy account, through Hevy's API | Hevy API terms | See `rules/entry` |

"Own work" was made for this project with the help of Claude, an AI assistant. No image generator was used. The contest rules don't say anything about AI help either way.

Not in the game, only used while making it: Python, NumPy, Pillow, gcc, Playwright. The other fonts in `logo/fonts` were only tried out.

Nothing was found that we may not use. "Hevy" is a name of Hevy; the game uses it only to say where the workouts come from.
