# Playroom

A small games hub site: a dark indigo landing page with a "Play now" section that embeds a free browser game from [Nite.Games](https://nite.games/game/undertale), and a shelf of placeholder game cards.

Playroom is a working name.

## Deploy to Cloudflare Pages

- Production branch: `main`
- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/`

The site is a single static `index.html`. Do not add a `_headers` file that sets `Cross-Origin-Embedder-Policy`, because that blocks the embedded game from loading.

## Notes

The previous contents of this repository (JARONA, a Pyodide-based Python IDE) are still available in the git history before the commit that introduced Playroom.
