import type { Question } from '../engine/quiz'
import { recordAnswer } from '../engine/stats'

export interface QuestionCardOpts {
  question: Question
  /** Called after the user picks an option and stats are recorded. */
  onAnswered: (correct: boolean) => void
}

/**
 * Renders one question into `host`: big kana word + four meaning buttons.
 * After a pick, shows correct/wrong colors and the romaji reveal.
 * Keyboard: 1-4 pick an option. Returns a cleanup function.
 */
export function renderQuestion(host: HTMLElement, opts: QuestionCardOpts): () => void {
  const { question, onAnswered } = opts
  let answered = false

  host.innerHTML = `
    <div class="kana-word">${question.word.kana}</div>
    <div class="reveal" hidden>
      <span class="reveal-romaji"></span>
      <span class="reveal-en"></span>
    </div>
    <div class="options"></div>
  `
  const optionsEl = host.querySelector('.options') as HTMLElement
  const revealEl = host.querySelector('.reveal') as HTMLElement

  const buttons = question.options.map((text, i) => {
    const btn = document.createElement('button')
    btn.className = 'option'
    btn.innerHTML = `<span class="option-num">${i + 1}</span>${text}`
    btn.addEventListener('click', () => pick(i))
    optionsEl.appendChild(btn)
    return btn
  })

  function pick(i: number) {
    if (answered) return
    answered = true
    const correct = i === question.answerIndex
    recordAnswer(question.word.kana, correct)

    buttons[question.answerIndex].classList.add('correct')
    if (!correct) buttons[i].classList.add('wrong')
    buttons.forEach((b) => (b.disabled = true))
    ;(revealEl.querySelector('.reveal-romaji') as HTMLElement).textContent = question.word.romaji
    ;(revealEl.querySelector('.reveal-en') as HTMLElement).textContent = question.word.en
    revealEl.hidden = false

    onAnswered(correct)
  }

  function onKey(e: KeyboardEvent) {
    const n = parseInt(e.key, 10)
    if (n >= 1 && n <= 4) pick(n - 1)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
}
