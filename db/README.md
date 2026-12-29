# SQLite storage for one Questbook player

This migration is ready for a backend. The static app still uses quests.json
and questbook.local.v1 in localStorage. Run `node db/check.mjs` with Node 24+
to exercise the schema in memory against the sample and the board engine.

## Proposed connection

Serve public/ and /api from one Node process using node:sqlite. In Docker,
mount a persistent local directory at /data and open /data/questbook.sqlite
outside the web root. Keep the existing loopback binding until access control
is in place. Everyone reaching the API would share one board.

Enable foreign keys on every connection. On a new database apply 001.sql
once and check PRAGMA user_version on later starts. Import definitions in
one transaction, inserting prerequisites last. Reject cycles before committing.
Use array indexes for position and map quest.goal to objective. Expand
omitted days to 0 through 6 and preserve empty arrays as zero rows.
Seed only once so restarts preserve edits.

## Proposed JSON contract

- GET /api/board?day=2026-01-04 returns {definitions, completions}.
  Rebuild definitions in quests.json format ordered by position, including
  explicit days and requires arrays. Return completions as a map from
  progress_key to true for persistent quests and the requested local day.
  Use the browser's dayKey and reload on rollover or tab focus.
- PUT /api/completions accepts {"id":"desk","localDay":"2026-01-04","done":true}.
  Send null for localDay for a quest. Validate the payload and use a write
  transaction to read current state and check the schedule or blockers
  with public/engine.js before a new completion. Use the supplied calendar
  date in local time, avoiding UTC date parsing. Allow undo even if blocked.
  Bind parameters, ignore duplicate progress keys and delete only the
  matching key on undo. Return the updated snapshot. On a stale blocked
  write return 409 and have the client reload.

In public/app.js replace the initial fetch and localStorage calls with a
small fetch adapter. Keep completion-change and board() intact. Disable a
pending checkbox until the server responds and restore the last confirmed
state on failure. Offer a one-time, explicit import of existing true keys
after matching definitions, retaining the browser copy. Never silently
switch storage on a network error.

See the [glossary](../docs/glossary.md) for XP, availability and Next up.
These stay derived. Multi-player support would require player identity
and uniqueness per player and progress key before accepting shared traffic.
