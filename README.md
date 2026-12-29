# Questbook

![Pixel skyline](public/keep.svg)

A mobile-first quest log for real projects. Check off daily routines, pick the next unlocked step in each project, and track XP. The pixel artwork is generated locally.

[Domain glossary](docs/glossary.md) — definitions, progression rules and examples for contributors.

## Run

From the repository root, run `docker compose up --build -d` and open [localhost:8080](http://localhost:8080). Stop with `docker compose down`.

For a quick preview without Docker, run `python -m http.server 8080 --bind 127.0.0.1 --directory public`. On Windows you can use `py` instead of `python`. Serve over HTTP so the browser can fetch the JSON file.

## Customize your quests

Use [public/quests.json](public/quests.json) as a template. Each task has a stable string ID, name, goal, minutes and numeric XP. Keep IDs unique across the file. Changing an ID starts a new progress record.

- **Today** repeats each daily at local midnight. Optional `days` limits it to weekdays numbered 0 (Sunday) through 6 (Saturday).
- **Next up** picks the first unfinished, unlocked step in each line in file order.
- **Questlines** shows every step. A step unlocks once all IDs in `requires` are checked. Avoid dependency cycles.

For personal data, copy the sample to `private/quests.json` and add a local `compose.override.yaml`. Both are ignored by Git.

```yaml
services:
  questbook:
    volumes:
      - ./private/quests.json:/usr/share/nginx/html/quests.json:ro
```

Run `docker compose up -d` again. Anyone with access to the web server can read the served JSON. Keep secrets out of it. The default port is bound to localhost.

## Storage and development

Progress lives in browser local storage, scoped to the site address and browser profile. Clearing site data resets it. This standalone edition has no account system or Baserow sync. The private hosted site is deployed separately.

Node 20+ runs `npm test` and `npm run art` without installing dependencies. The latter regenerates the SVGs. Serve the entire public directory as static files.

See [LICENSE](LICENSE) for the GNU GPL v3 license.

## UI structure

Read the [domain glossary](docs/glossary.md) before changing behavior.

- `public/index.html` owns the page and reusable HTML templates.
- `public/components/` defines the native Web Components. They use light DOM so the shared styles apply to ordinary checkboxes, progress bars and disclosure controls.
- `public/app.js` loads definitions, stores completions and updates the current view when a card emits `completion-change`.
- `public/engine.js` computes the board independently of the DOM and browser storage.

To check the demo, expand The tinker's workshop in Questlines. Complete Find the bottleneck. The panel should stay open, Build a prototype should unlock and progress should increase by 15 XP. Undo to restore the starting state.
