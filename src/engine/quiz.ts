import { WORDS, type Word } from '../data/words'
import { KANA_ROMAJI } from '../data/kana'
import type { Lesson } from '../data/lessons'
import { pickWord } from './selector'

export interface Question {
  word: Word
  options: string[]
  answerIndex: number
  // Only character questions underline a single kana within the word.
  targetIndex?: number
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
function pickDistractors(word: Word, words: Word[]): string[] {
  const others = words.filter((w) => w.en !== word.en)
  const scored = others.map((w) => {
    let score = Math.random()
    if (Math.abs(w.kana.length - word.kana.length) <= 1) score += 1
    if (w.kana[0] === word.kana[0]) score += 1.5
    return { w, score }
  })
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, 3).map((s) => s.w.en)
}

interface Quiz {
  question: Question
  recent: string[]
}

// Practice and Sprint alternate character and meaning questions on pair pages.
// Starting without a previous quiz resets both the sequence and recent words.
export function nextQuiz(lesson?: Lesson, previous?: Quiz): Quiz {
  const words = lesson?.words ?? WORDS
  const pair = lesson?.pair
  const recent = previous?.recent ?? []
  // Pick the character first so the many words with ン don't crowd out ソ.
  const target = pair?.[Math.floor(Math.random() * 2)]
  const pool = target ? words.filter((w) => w.kana.includes(target)) : words
  const word = pickWord(pool, new Set(recent))

  let question: Question
  if (pair && target && previous?.question.targetIndex === undefined) {
    question = {
      word,
      targetIndex: word.kana.indexOf(target),
      options: pair.map((ch) => KANA_ROMAJI[ch]),
      answerIndex: pair.indexOf(target),
    }
  } else {
    const options = shuffle([word.en, ...pickDistractors(word, words)])
    question = { word, options, answerIndex: options.indexOf(word.en) }
  }
  return { question, recent: [...recent, word.kana].slice(-12) }
}
