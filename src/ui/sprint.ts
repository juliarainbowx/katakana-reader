import { buildQuestion } from '../engine/quiz'
import { getSummary, recordSprintScore } from '../engine/stats'
import { renderQuestion } from './question'

const SPRINT_SECONDS = 60
const FEEDBACK_MS = 700
const RECENT_LIMIT = 12

export function renderSprint(container: HTMLElement, onExit: () => void) {
  container.innerHTML = `
    <div class="screen">
      <div class="topbar">
        <button class="ghost back">← Menu</button>
        <span class="sprint-score">0</span>
        <span class="sprint-time">${SPRINT_SECONDS}</span>
      </div>
      <div class="timebar"><div class="timebar-fill"></div></div>
      <div class="card"></div>
    </div>
  `
  const card = container.querySelector('.card') as HTMLElement
  const scoreEl = container.querySelector('.sprint-score') as HTMLElement
  const timeEl = container.querySelector('.sprint-time') as HTMLElement
  const fillEl = container.querySelector('.timebar-fill') as HTMLElement

  let score = 0
  let ended = false
  const recent: string[] = []
  let cleanupQuestion = () => {}
  let feedbackTimer = 0

  const startedAt = performance.now()
  const ticker = window.setInterval(() => {
    const elapsed = (performance.now() - startedAt) / 1000
    const left = Math.max(0, SPRINT_SECONDS - elapsed)
    timeEl.textContent = String(Math.ceil(left))
    fillEl.style.width = `${(left / SPRINT_SECONDS) * 100}%`
    if (left <= 0) finish()
  }, 100)

  function nextQuestion() {
    if (ended) return
    cleanupQuestion()
    const q = buildQuestion(new Set(recent))
    recent.push(q.word.kana)
    if (recent.length > RECENT_LIMIT) recent.shift()
    cleanupQuestion = renderQuestion(card, {
      question: q,
      onAnswered: (correct) => {
        if (correct) score++
        scoreEl.textContent = String(score)
        feedbackTimer = window.setTimeout(nextQuestion, FEEDBACK_MS)
      },
    })
  }

  function finish() {
    if (ended) return
    ended = true
    cleanup()
    recordSprintScore(score)
    const best = getSummary().sprintBest
    container.innerHTML = `
      <div class="screen center">
        <h2>Time!</h2>
        <div class="sprint-result">${score}</div>
        <p class="muted">${score >= best && score > 0 ? 'New best! 🎉' : `Best: ${best}`}</p>
        <button class="primary again">Run it again</button>
        <button class="ghost back">← Menu</button>
      </div>
    `
    ;(container.querySelector('.again') as HTMLElement).addEventListener('click', () =>
      renderSprint(container, onExit),
    )
    ;(container.querySelector('.back') as HTMLElement).addEventListener('click', onExit)
  }

  function cleanup() {
    clearInterval(ticker)
    clearTimeout(feedbackTimer)
    cleanupQuestion()
  }

  ;(container.querySelector('.back') as HTMLElement).addEventListener('click', () => {
    ended = true
    cleanup()
    onExit()
  })

  nextQuestion()
}
