import './style.css'
import { WORDS } from './data/words'
import { getSummary } from './engine/stats'
import { renderPractice } from './ui/practice'
import { renderSprint } from './ui/sprint'
import { renderStats } from './ui/statsView'

const app = document.getElementById('app')!

function renderMenu() {
  const { streak, totalAnswered } = getSummary()
  app.innerHTML = `
    <div class="screen center menu">
      <h1><span class="accent">ア</span>Katakana Reader</h1>
      <p class="muted">Read real words. Get fast.</p>
      ${streak > 0 ? `<div class="chip menu-chip"><b>${streak}</b><span>day streak 🔥</span></div>` : ''}
      <div class="menu-buttons">
        <button class="primary big" data-go="practice">Practice<small>read at your own pace</small></button>
        <button class="primary big sprint-btn" data-go="sprint">Sprint ⚡<small>60 seconds, how many can you read?</small></button>
        <button class="ghost big" data-go="stats">Stats</button>
      </div>
      <p class="muted small">${WORDS.length} words · ${totalAnswered} read so far</p>
    </div>
  `
  app.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const go = btn.dataset.go
      if (go === 'practice') renderPractice(app, renderMenu)
      else if (go === 'sprint') renderSprint(app, renderMenu)
      else if (go === 'stats') renderStats(app, renderMenu)
    }),
  )
}

renderMenu()
