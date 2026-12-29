const titles = { today: 'Daily quests', next: 'Next up', lines: 'Questlines' }

class QuestProgress extends HTMLElement {
  update(view, board, date) {
    // Next up reports the whole project's progress, including hidden steps.
    const { count, total, xp } = board.stats(view === 'today' ? board.daily : board.quests)
    this.querySelector('section').dataset.view = view
    const time = this.querySelector('time')
    time.dateTime = board.day
    time.textContent = date.toLocaleDateString('en-US', { dateStyle: 'full' })
    this.querySelector('h1').textContent = titles[view]
    this.querySelector('span').textContent = count + ' of ' + total + ' done'
    this.querySelector('.gold').textContent = xp + ' XP'
    const progress = this.querySelector('progress')
    progress.max = total || 1
    progress.value = count
  }
}

customElements.define('quest-progress', QuestProgress)
