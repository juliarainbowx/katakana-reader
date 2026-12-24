import { BASE_KANA } from './kana'
import { WORDS, type Word } from './words'

export interface Lesson {
  slug: 'beginners' | 'shi-vs-tsu' | 'so-vs-n'
  label: string
  title: string
  description: string
  words: Word[]
  pair?: readonly [string, string]
}

function pairLesson(pair: readonly [string, string], meta: Omit<Lesson, 'words' | 'pair'>): Lesson {
  return {
    ...meta,
    pair,
    words: WORDS.filter(({ kana }) => pair.some((ch) => kana.includes(ch))),
  }
}

export const lessons: Lesson[] = [
  {
    slug: 'beginners',
    label: 'Beginner words',
    title: 'Katakana Reading Practice for Beginners',
    description: 'Start with short Japanese words written in two or three basic katakana. Read at your own pace or try a 60-second sprint.',
    words: WORDS.filter(({ kana }) =>
      kana.length >= 2 && kana.length <= 3 && [...kana].every((ch) => BASE_KANA.includes(ch)),
    ),
  },
  pairLesson(['シ', 'ツ'], {
    slug: 'shi-vs-tsu',
    label: 'シ vs ツ',
    title: 'シ vs ツ (Shi vs Tsu) Katakana Practice',
    description: 'Learn to tell シ (shi) and ツ (tsu) apart by their strokes. Spot the kana in real Japanese words, then test yourself on their meanings.',
  }),
  pairLesson(['ソ', 'ン'], {
    slug: 'so-vs-n',
    label: 'ソ vs ン',
    title: 'ソ vs ン (So vs N) Katakana Practice',
    description: 'See the difference between ソ (so) and ン (n). Practice recognizing each character in Japanese words with a free quiz and a timed sprint.',
  }),
]

export const basePath = import.meta.env.BASE_URL
export const homePath = import.meta.env.DEV ? basePath : basePath.slice(0, -1)

export function lessonFromPath(path: string) {
  const normalized = path.replace(/\/(index\.html)?$/, '')
  return lessons.find(({ slug }) => normalized === basePath + slug)
}

export function pageTitle(lesson?: Lesson) {
  return `${lesson?.title ?? `Katakana Reading Practice — ${WORDS.length} Words`} | Katakana Reader`
}
