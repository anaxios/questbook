import {board, dayKey} from './engine.js'

const $ = s => document.querySelector(s)
const tabs = [...document.querySelectorAll('nav button')]
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;')
const storage = 'questbook.local.v1'
let tab = 0, date, data, saved = {}
try { saved = JSON.parse(localStorage.getItem(storage)) || {} } catch {}

function render() {
  const now = new Date()
  const b = board(data,saved,now)
  date = b.day
  const {count,total,xp} = b.stats(tab ? b.quests : b.daily)
  $('section').dataset.tab = tab
  const title = ['Daily quests','Next up','Questlines'][tab]
  $('#stats').innerHTML = `<small>${now.toLocaleDateString('en-US',{dateStyle:'full'})}</small>
    <h1>${title}</h1>${count} of ${total} done · <b class="gold">${xp} XP</b>
    <progress value="${count}" max="${total||1}" aria-label="Completion"></progress>`
  tabs.forEach((button,i)=>button.setAttribute('aria-pressed',tab===i))

  function card(q) {
    const done = b.done(q)
    const waiting = done ? [] : b.missing(q)
    return `<article class="${done?'complete':''}">
      <div class="meta"><span>${escape(q.group)}</span>
      <span>${q.minutes?escape(q.minutes)+' min · ':''}<b class="gold">${escape(q.xp)} XP</b></span></div>
      <label><input type="checkbox" data-key="${escape(q.key)}" ${done?'checked':''} ${waiting.length?'disabled':''}>
      <b>${escape(q.name)}</b></label><p>${escape(q.goal)}</p>
      ${waiting.length?'<small>Requires '+escape(waiting.join(', '))+'</small>':''}</article>`
  }

  const open = new Set([...document.querySelectorAll('details[open]')].map(el=>el.id))
  const list = $('#list')
  if (tab===2) {
    list.innerHTML = b.lines.map((line,i)=>{
      const progress = b.stats(line.steps)
      return `<details id="line${i}" ${open.has('line'+i)?'open':''}>
        <summary>${escape(line.name)} · ${progress.count}/${progress.total}</summary>
        <p>${escape(line.goal)}</p>${line.steps.map(card).join('')}</details>`
    }).join('')
  } else {
    list.innerHTML = (tab ? b.next : b.daily).map(card).join('') || 'No available quests.'
  }
}

tabs.forEach((button,i)=>button.onclick=()=>{ if(data){tab=i; render(); window.scrollTo(0,0)} })
$('#list').onchange = event => {
  const key = event.target.dataset.key
  saved[key] = event.target.checked
  try { localStorage.setItem(storage,JSON.stringify(saved)) }
  catch { $('#note').textContent = 'Checks last only until you reload.' }
  render()
  document.querySelector('input[data-key="'+CSS.escape(key)+'"]')?.focus({preventScroll:true})
}

try {
  const response = await fetch('quests.json',{cache:'no-store'})
  if (!response.ok) throw Error(response.status)
  data = await response.json()
  render()
  setInterval(()=>{ if(dayKey(new Date())!==date) render() },30000)
} catch (error) {
  $('#note').textContent = 'Could not load quests. Check quests.json and reload.'
  console.error(error)
}
