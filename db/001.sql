-- Apply once to a fresh database. Enable foreign keys on every connection.
PRAGMA foreign_keys = ON;
BEGIN;

CREATE TABLE questlines (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  goal TEXT NOT NULL,
  position INTEGER NOT NULL UNIQUE CHECK (position >= 0)
) STRICT;

-- NULL questline means a daily template. IDs share one namespace.
CREATE TABLE definitions (
  id TEXT PRIMARY KEY CHECK (length(trim(id)) > 0),
  questline_id INTEGER REFERENCES questlines(id),
  position INTEGER NOT NULL CHECK (position >= 0),
  name TEXT NOT NULL,
  objective TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes >= 0),
  xp INTEGER NOT NULL CHECK (xp >= 0),
  kind TEXT GENERATED ALWAYS AS
    (CASE WHEN questline_id IS NULL THEN 'daily' ELSE 'quest' END) STORED,
  UNIQUE (id, kind),
  UNIQUE (questline_id, position)
) STRICT;

CREATE UNIQUE INDEX daily_order ON definitions(position) WHERE questline_id IS NULL;

-- Expand omitted days to seven rows on import. No rows means never.
CREATE TABLE daily_days (
  template_id TEXT NOT NULL,
  kind TEXT GENERATED ALWAYS AS ('daily') STORED,
  weekday INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  PRIMARY KEY (template_id, weekday),
  FOREIGN KEY (template_id, kind) REFERENCES definitions(id, kind)
) STRICT;

CREATE TABLE prerequisites (
  quest_id TEXT NOT NULL,
  requires_id TEXT NOT NULL CHECK (requires_id <> quest_id),
  kind TEXT GENERATED ALWAYS AS ('quest') STORED,
  PRIMARY KEY (quest_id, requires_id),
  FOREIGN KEY (quest_id, kind) REFERENCES definitions(id, kind),
  FOREIGN KEY (requires_id, kind) REFERENCES definitions(id, kind)
) STRICT;

-- Single player. Undo deletes one row. Local dates come from the board.
CREATE TABLE completions (
  definition_id TEXT NOT NULL,
  local_day TEXT CHECK (local_day IS NULL OR (
    local_day GLOB '????-??-??' AND date(local_day, '+0 days') IS local_day
  )),
  kind TEXT GENERATED ALWAYS AS
    (CASE WHEN local_day IS NULL THEN 'quest' ELSE 'daily' END) STORED,
  progress_key TEXT GENERATED ALWAYS AS
    (coalesce(local_day, 'quest') || '/' || definition_id) STORED NOT NULL UNIQUE,
  FOREIGN KEY (definition_id, kind) REFERENCES definitions(id, kind)
) STRICT;

PRAGMA user_version = 1;
COMMIT;
