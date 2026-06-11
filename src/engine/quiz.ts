import { WORDS, type Word } from '../data/words'
import { pickWord } from './selector'

export interface Question {
  word: Word
  options: string[] // four English meanings, shuffled
  answerIndex: number
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Distractors that are easy to confuse with the answer make the choice a real
// reading test instead of a process of elimination: prefer words of similar
// kana length and words sharing the first character.
function pickDistractors(word: Word): string[] {
  const others = WORDS.filter((w) => w.en !== word.en)
  const scored = others.map((w) => {
    let score = Math.random()
    if (Math.abs(w.kana.length - word.kana.length) <= 1) score += 1
    if (w.kana[0] === word.kana[0]) score += 1.5
    return { w, score }
  })
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, 3).map((s) => s.w.en)
}

export function buildQuestion(exclude?: Set<string>): Question {
  const word = pickWord(exclude)
  const options = shuffle([word.en, ...pickDistractors(word)])
  return { word, options, answerIndex: options.indexOf(word.en) }
}
