import { board, dayKey } from './engine.js'
import { showCards } from './components/quest-card.js'
import './components/questline-panel.js'
import './components/quest-progress.js'

const list = document.querySelector('#list')
const note = document.querySelector('#note')
const progress = document.querySelector('quest-progress')
const buttons = document.querySelectorAll('nav button')
const storageKey = 'questbook.local.v1'

function start(definitions) {
  let view = 'today'
  let currentDay
  let completions = {}
  note.textContent = 'Progress is saved in this browser.'
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    if (stored && typeof stored === 'object') completions = stored
  } catch {
    note.textContent = 'Could not read saved progress.'
  }

  function refresh() {
    const now = new Date()
    const current = board(definitions, completions, now)
    currentDay = current.day
    progress.update(view, current, now)

    if (view === 'lines') {
      current.lines.forEach((questline, index) => {
        // Questlines have no persistent ID. The loaded file order stays fixed.
        if (!list.children[index]) list.append(document.createElement('questline-panel'))
        list.children[index].update(questline, current)
      })
      return
    }

    const quests = view === 'today' ? current.daily : current.next
    if (!quests.length) {
      if (list.contains(document.activeElement)) document.querySelector('nav [aria-pressed=true]').focus()
      list.textContent = 'No available quests.'
      return
    }
    if (!list.childElementCount) list.replaceChildren()
    showCards(list, quests, current)
  }

  for (const button of buttons) {
    button.onclick = () => {
      if (button.value === view) return
      view = button.value
      for (const item of buttons) item.setAttribute('aria-pressed', item === button)
      list.replaceChildren()
      refresh()
      window.scrollTo(0, 0)
    }
  }

  list.addEventListener('completion-change', ({ detail }) => {
    completions[detail.progressKey] = detail.completed
    try {
      localStorage.setItem(storageKey, JSON.stringify(completions))
    } catch {
      note.textContent = 'Checks last only until you reload.'
    }
    refresh()
  })

  refresh()
  setInterval(() => {
    if (dayKey(new Date()) !== currentDay) refresh()
  }, 30000)
}

try {
  const response = await fetch('quests.json', { cache: 'no-store' })
  if (!response.ok) throw Error(response.status)
  start(await response.json())
} catch (error) {
  note.textContent = 'Could not load quests. Check quests.json and reload.'
  console.error(error)
}
