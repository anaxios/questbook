import { celebrateCompletion } from './confetti.js'

export class QuestCard extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return
    this.append(document.getElementById('quest-card').content.cloneNode(true))
    this.input = this.querySelector('input')
    this.input.addEventListener('change', () => {
      const origin = this.input.checked ? this.input.getBoundingClientRect() : null
      this.dispatchEvent(new CustomEvent('completion-change', {
        bubbles: true,
        detail: { progressKey: this.progressKey, completed: this.input.checked }
      }))
      if (origin) celebrateCompletion(origin)
    })
  }

  update(quest, board) {
    this.progressKey = quest.key
    const completed = board.done(quest)
    const blockers = completed ? [] : board.missing(quest)
    this.input.checked = completed
    this.input.disabled = blockers.length > 0
    this.querySelector('article').classList.toggle('complete', completed)
    this.querySelector('.group').textContent = quest.group
    this.querySelector('.estimate').textContent = quest.minutes ? quest.minutes + ' min · ' : ''
    this.querySelector('.gold').textContent = quest.xp + ' XP'
    this.querySelector('label b').textContent = quest.name
    // The file format calls a quest's objective "goal". See docs/glossary.md.
    this.querySelector('.objective').textContent = quest.goal
    const message = this.querySelector('.blockers')
    message.hidden = !blockers.length
    message.textContent = 'Requires ' + blockers.join(', ')
  }
}

customElements.define('quest-card', QuestCard)

// Keep each checkbox in the DOM while its progress key stays in this view.
export function showCards(container, quests, board) {
  const cards = new Map([...container.children].map(card => [card.progressKey, card]))
  const focused = container.contains(document.activeElement)
  const position = [...container.children].indexOf(document.activeElement?.closest('quest-card'))
  for (const [index, quest] of quests.entries()) {
    const card = cards.get(quest.key) ?? document.createElement('quest-card')
    if (container.children[index] !== card) container.insertBefore(card, container.children[index] ?? null)
    card.update(quest, board)
    cards.delete(quest.key)
  }
  for (const card of cards.values()) card.remove()
  if (focused && !container.contains(document.activeElement)) {
    container.children[Math.min(position, quests.length - 1)]?.input.focus({preventScroll:true})
  }
}
