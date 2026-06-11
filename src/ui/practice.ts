import { buildQuestion } from '../engine/quiz'
import { renderQuestion } from './question'

const RECENT_LIMIT = 12

export function renderPractice(container: HTMLElement, onExit: () => void) {
  container.innerHTML = `
    <div class="screen">
      <div class="topbar">
        <button class="ghost back">← Menu</button>
        <span class="session-score"></span>
      </div>
      <div class="card"></div>
      <button class="primary next" hidden>Next →</button>
    </div>
  `
  const card = container.querySelector('.card') as HTMLElement
  const nextBtn = container.querySelector('.next') as HTMLButtonElement
  const scoreEl = container.querySelector('.session-score') as HTMLElement

  let right = 0
  let total = 0
  const recent: string[] = []
  let cleanupQuestion = () => {}

  function updateScore() {
    scoreEl.textContent = total === 0 ? '' : `${right} / ${total}`
  }

  function nextQuestion() {
    cleanupQuestion()
    nextBtn.hidden = true
    const q = buildQuestion(new Set(recent))
    recent.push(q.word.kana)
    if (recent.length > RECENT_LIMIT) recent.shift()
    cleanupQuestion = renderQuestion(card, {
      question: q,
      onAnswered: (correct) => {
        total++
        if (correct) right++
        updateScore()
        nextBtn.hidden = false
        nextBtn.focus()
      },
    })
  }

  function onKey(e: KeyboardEvent) {
    if ((e.key === 'Enter' || e.key === ' ') && !nextBtn.hidden) {
      e.preventDefault()
      nextQuestion()
    }
  }
  window.addEventListener('keydown', onKey)

  function exit() {
    cleanupQuestion()
    window.removeEventListener('keydown', onKey)
    onExit()
  }

  nextBtn.addEventListener('click', nextQuestion)
  ;(container.querySelector('.back') as HTMLElement).addEventListener('click', exit)

  nextQuestion()
}
