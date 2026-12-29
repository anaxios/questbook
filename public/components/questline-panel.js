import { showCards } from './quest-card.js'

class QuestlinePanel extends HTMLElement {
  connectedCallback() {
    if (!this.firstElementChild) {
      this.append(document.getElementById('questline-panel').content.cloneNode(true))
    }
  }

  update(questline, board) {
    const { count, total } = board.stats(questline.steps)
    this.querySelector('summary').textContent = questline.name + ' · ' + count + '/' + total
    this.querySelector('.goal').textContent = questline.goal
    showCards(this.querySelector('.steps'), questline.steps, board)
  }
}

customElements.define('questline-panel', QuestlinePanel)
