# How the screens join into one game
The game is ONE page. Your screen is a plain script that registers itself; the shell (`game/shell.js`) opens and closes it. No iframes, no page loads, no links between pages.

    (window.SwoleScreens = window.SwoleScreens || {}).home = {
      open(root, game, params) {     // root: an empty div that fills the window
        ...build your canvas and buttons inside root, start your loop...
        return function close() { /* stop loop, workers, observers, window listeners */ };
      }
    };

- Only one screen is open at a time, so element ids may be reused. Style rules go in a `<style>` you put in `root`, or inline.
- Never use `location`, `history` or links to move on. Call `game.go(name, params)`.
- `close()` matters: use one `AbortController` for all `window` listeners, `cancelAnimationFrame`, `observer.disconnect()`.
- Phone first: keep the first picture under about 300 ms after `open`. The shell covers the change of screens with a short pixel transition, and takes it away when your `open` has resolved (it may be `async`) or after 1.5 s.

## What `game` gives you
| | |
|---|---|
| `game.go(name, params)` | open another screen |
| `game.rules` | the rules module and the save, exactly as in `/mnt/project-files/rules/DATA.md` |
| `game.today()` | today as `YYYY-MM-DD`, including days skipped with the test controls. Never call `new Date()` for game days |
| `await game.hero(hero, levels, view)` | a finished, coloured canvas of a hero from the ONE shared worker, cached. `view` = `{yaw:24, px, W, H}` plus any extra renderer option such as a pose. Feet at `height - 7`, centred on `width / 2` |
| `await game.shape(hero, levels, view)` | the same before colouring: `{W, H, px}` in marker colours, for `Outfit.recolor` (glints, own effects) |
| `await game.scene('knight-day3')` | a loaded scene for `ScenePlayer.prototype.draw`, cached. Names = folder names in `backgrounds/moving/scenes` and `bosses/scenes` |
| `game.url('file.png')` | address of a file in your own folder's `site/` |
| `game.calm` | true when motion is turned off |

Already loaded before any screen opens: `Frames` with its letters, `Outfit`, `PixelChar`, `ScenePlayer`. Don't ship your own copies.

## Screens
| Name | Owner | Leads to |
|---|---|---|
| `home`, `past`, `week` (`{id}`), `next` stays free | hub/site/hub.js | `create`, `day`, `past`, `week`, `achievements`, `intro` |
| `create` | character-creation/site/screen.js | starts the week in the rules, then `day`; Back on the first step goes `home` |
| `wardrobe` (try on all gear, locked too; `{from}`) | character-creation | `day` |
| `achievements` (`{from}`) | character-creation | whoever opened it |
| `intro`, `day`, test controls | game | `fight` once the week is over |
| `fight` (`{weekId}`) incl. win, lose, share picture | fight | `home` or `week` |

## Test your screen alone
    node /mnt/project-files/game/serve.js            # builds the game from everybody's folders and serves it, prints the address
    http://localhost:PORT/#fight                     # opens one screen directly
Files are taken from `hub/site`, `character-creation/site`, `fight/site`, `rules/site`; every `.js` your screen needs must be listed in `game/parts.json`.
