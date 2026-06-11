import { baseCharsOf } from '../data/kana'
import { WORDS, type Word } from '../data/words'
import { getCharStat } from './stats'

// Weight per character: how much this character "needs" practice.
//   unseen        → 0.55 (medium-high: expand coverage naturally)
//   seen, strong  → approaches 0.1 floor
//   seen, weak    → approaches 1.0
// Laplace smoothing keeps early misses from pinning a char to 1.0 forever.
function charWeight(char: string): number {
  const s = getCharStat(char)
  if (!s || s.attempts === 0) return 0.55
  const missRate = (s.misses + 1) / (s.attempts + 2)
  return 0.1 + 0.9 * missRate
}

// Word score: average char weight, plus a bump for the single weakest char so
// words containing a problem character surface even when the rest is easy.
// Long words containing unseen characters get damped — better to meet a new
// character in a 3-char word than an 8-char one.
function wordScore(word: Word): number {
  const chars = baseCharsOf(word.kana)
  if (chars.length === 0) return 0.01
  const weights = chars.map(charWeight)
  const avg = weights.reduce((a, b) => a + b, 0) / weights.length
  const peak = Math.max(...weights)
  let score = 0.6 * avg + 0.4 * peak
  const hasUnseen = chars.some((c) => !getCharStat(c)?.attempts)
  if (hasUnseen && word.kana.length > 5) score *= 0.5
  return score
}

/**
 * Weighted-random pick biased toward words with weak/unseen characters.
 * `exclude` avoids immediate repeats within a session.
 */
export function pickWord(exclude: Set<string> = new Set()): Word {
  const pool = WORDS.filter((w) => !exclude.has(w.kana))
  const candidates = pool.length > 0 ? pool : WORDS
  const scores = candidates.map(wordScore)
  let total = scores.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < candidates.length; i++) {
    r -= scores[i]
    if (r <= 0) return candidates[i]
  }
  return candidates[candidates.length - 1]
}
