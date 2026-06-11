import { KANA_GRID, KANA_ROMAJI } from '../data/kana'
import { getCharStat, getSummary } from '../engine/stats'

// Accuracy → cell color. Unseen stays neutral; seen runs red→green.
function cellColor(attempts: number, misses: number): string {
  if (attempts === 0) return 'var(--cell-unseen)'
  const acc = (attempts - misses) / attempts
  const hue = acc * 120 // 0 = red, 120 = green
  return `hsl(${hue} 65% 42%)`
}

export function renderStats(container: HTMLElement, onExit: () => void) {
  const { totalAnswered, sprintBest, streak } = getSummary()

  const rows = KANA_GRID.map((row) => {
    const cells = row
      .map((ch) => {
        if (!ch) return '<div class="cell empty"></div>'
        const s = getCharStat(ch)
        const attempts = s?.attempts ?? 0
        const misses = s?.misses ?? 0
        const acc = attempts ? Math.round(((attempts - misses) / attempts) * 100) : null
        const title = attempts
          ? `${ch} (${KANA_ROMAJI[ch]}) — ${acc}% of ${attempts}`
          : `${ch} (${KANA_ROMAJI[ch]}) — not seen yet`
        return `<div class="cell" style="background:${cellColor(attempts, misses)}" title="${title}">
          <span class="cell-kana">${ch}</span><span class="cell-romaji">${KANA_ROMAJI[ch]}</span>
        </div>`
      })
      .join('')
    return `<div class="grid-row">${cells}</div>`
  }).join('')

  container.innerHTML = `
    <div class="screen">
      <div class="topbar">
        <button class="ghost back">← Menu</button>
      </div>
      <div class="stat-chips">
        <div class="chip"><b>${streak}</b><span>day streak 🔥</span></div>
        <div class="chip"><b>${totalAnswered}</b><span>words read</span></div>
        <div class="chip"><b>${sprintBest}</b><span>sprint best ⚡</span></div>
      </div>
      <h3 class="grid-title">Character accuracy</h3>
      <div class="kana-grid">${rows}</div>
      <p class="muted small">Gray = not practiced yet. Hover a cell for details. Weak characters automatically show up more often in practice.</p>
    </div>
  `
  ;(container.querySelector('.back') as HTMLElement).addEventListener('click', onExit)
}
