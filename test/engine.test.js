import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {board} from '../public/engine.js'

const data = JSON.parse(readFileSync(new URL('../public/quests.json',import.meta.url)))
const sunday = new Date(2026,0,4,23,59)
test('local midnight resets routines but keeps campaign progress',()=>{
  const saved = {'2026-01-04/desk':true,'quest/observe':true}
  const first = board(data,saved,sunday)
  assert.deepEqual(first.stats(first.daily),{count:1,total:3,xp:10})
  const second = board(data,saved,new Date(2026,0,5))
  assert.deepEqual(second.stats(second.daily),{count:0,total:2,xp:0})
  assert.equal(second.stats(second.quests).xp,15)
})
test('one next step per line and undo',()=>{
  const saved = {}
  const view = ()=>board(data,saved,sunday).next.map(q=>q.id)
  assert.deepEqual(view(),['observe','record'])
  saved['quest/observe']=true
  assert.deepEqual(view(),['build','record'])
  saved['quest/observe']=false
  assert.deepEqual(view(),['observe','record'])
})
test('multiple prerequisites must all be complete',()=>{
  const copy = structuredClone(data)
  copy.lines[0].steps[1].requires.push('record')
  const b=board(copy,{'quest/observe':true},sunday)
  assert.deepEqual(b.missing(b.quests[1]),['Capture a discovery'])
})
