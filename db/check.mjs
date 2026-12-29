// Run with Node 24+. Keep the static app's npm test compatible with Node 20.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { board } from '../public/engine.js'

const db = new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('./001.sql', import.meta.url), 'utf8'))
const data = JSON.parse(readFileSync(new URL('../public/quests.json', import.meta.url)))
const add = db.prepare('INSERT INTO definitions VALUES (?, ?, ?, ?, ?, ?, ?)')
function define(q, line, position) {
  add.run(q.id, line, position, q.name, q.goal, q.minutes, q.xp)
}
data.daily.forEach((q, i) => {
  define(q, null, i)
  for (const day of q.days ?? [0,1,2,3,4,5,6])
    db.prepare('INSERT INTO daily_days VALUES (?, ?)').run(q.id, day)
})
data.lines.forEach((line, i) => {
  db.prepare('INSERT INTO questlines VALUES (?, ?, ?, ?)').run(i, line.name, line.goal, i)
  line.steps.forEach((q, j) => define(q, i, j))
})
for (const q of data.lines.flatMap(line => line.steps))
  for (const id of q.requires ?? [])
    db.prepare('INSERT INTO prerequisites VALUES (?, ?)').run(q.id, id)

const complete = db.prepare('INSERT INTO completions VALUES (?, ?) ON CONFLICT(progress_key) DO NOTHING')
complete.run('observe', null)
complete.run('observe', null)
complete.run('desk', '2026-01-04')
for (const [id, day] of [['desk', null], ['observe', '2026-01-04'], ['desk', '2026-02-30'], ['unknown', null]])
  assert.throws(() => complete.run(id, day), /constraint/i)
assert.throws(() => db.exec("INSERT INTO prerequisites VALUES ('observe','desk')"), /FOREIGN KEY/)
assert.throws(() => db.exec("INSERT INTO daily_days VALUES ('observe',0)"), /FOREIGN KEY/)

function saved() {
  return Object.fromEntries(db.prepare('SELECT progress_key FROM completions').all()
    .map(row => [row.progress_key, true]))
}
assert.deepEqual(saved(), {'quest/observe': true, '2026-01-04/desk': true})
const today = board(data, saved(), new Date(2026, 0, 4))
assert.equal(today.stats(today.daily).count, 1)
assert.equal(today.next[0].id, 'build')
db.exec("DELETE FROM completions WHERE progress_key = 'quest/observe'")
assert.deepEqual(saved(), {'2026-01-04/desk': true})
db.close()
