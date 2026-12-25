# SwoleBound

Your Hevy workouts build a pixel art hero and beat a boss every week. Made for the Hevy Labs contest. Not made or endorsed by Hevy.

- Sign in with Hevy (OAuth, read-only). Every saved workout reaches the game by itself through Hevy's webhook. Nothing is typed in.
- The muscles you train grow on your hero. On day 7 your week is replayed as a fight against a boss.
- The demo on the first screen plays with made-up workouts and needs no account.

## Folders
| Folder | What is in it |
|---|---|
| `rules/server` | Cloudflare Worker with a D1 database: sign-in, webhook, saves. `public/` is the built game |
| `rules/site` | game rules and the reading of Hevy workouts |
| `game`, `hub/site`, `day-screen/play`, `fight/site`, `character-creation/site` | the screens |
| `bosses`, `backgrounds`, `style`, `character-art` | the art and the code that drew it |

## Build and run
    python3 game/build.py rules/server/public --real    # needs Python with Pillow, and Node
    node game/standin.mjs rules/server/public           # http://localhost:4172, with a stand-in for Hevy (Node 22+)
    node --test rules/test/

Cloudflare deploys from `rules/server` (`wrangler deploy`). The database is made on the first deploy. The one secret, `HEVY_CLIENT_SECRET`, is set in the Cloudflare dashboard and is never in this repository.

Licences: [LICENSES.md](LICENSES.md).
