import { baseCharsOf } from '../data/kana'

export interface CharStat {
  attempts: number
  misses: number
}

interface SaveData {
  chars: Record<string, CharStat>
  totalAnswered: number
  sprintBest: number
  lessonBests?: Record<string, number>
  streak: number
  lastPracticeDay: string // YYYY-MM-DD local
}

const STORAGE_KEY = 'katakana-reader-v1'

function emptySave(): SaveData {
  return { chars: {}, totalAnswered: 0, sprintBest: 0, streak: 0, lastPracticeDay: '' }
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...emptySave(), ...JSON.parse(raw) }
  } catch {
    // corrupted save — start fresh
  }
  return emptySave()
}

const data = import.meta.env.SSR ? emptySave() : load()

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function yesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function getCharStat(char: string): CharStat | undefined {
  return data.chars[char]
}

/** Pass just the tested kana for identification, or the entire word for meaning. */
export function recordAnswer(kana: string, correct: boolean) {
  for (const ch of baseCharsOf(kana)) {
    const s = (data.chars[ch] ??= { attempts: 0, misses: 0 })
    s.attempts++
    if (!correct) s.misses++
  }
  data.totalAnswered++

  const t = today()
  if (data.lastPracticeDay !== t) {
    data.streak = data.lastPracticeDay === yesterday() ? data.streak + 1 : 1
    data.lastPracticeDay = t
  }
  persist()
}

export function recordSprintScore(score: number, slug?: string) {
  if (score <= getSummary(slug).sprintBest) return
  if (slug) {
    data.lessonBests ??= {}
    data.lessonBests[slug] = score
  } else data.sprintBest = score
  persist()
}

export function getSummary(slug?: string) {
  // Streak shows 0 if the chain is broken (last practice before yesterday).
  const active = data.lastPracticeDay === today() || data.lastPracticeDay === yesterday()
  return {
    totalAnswered: data.totalAnswered,
    sprintBest: slug ? data.lessonBests?.[slug] ?? 0 : data.sprintBest,
    streak: active ? data.streak : 0,
  }
}
