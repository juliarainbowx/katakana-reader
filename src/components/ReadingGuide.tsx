import { ChevronDown } from 'lucide-react'

const examples = [
  {
    word: 'ケーキ',
    reading: 'keeki',
    meaning: 'cake',
    tip: (
      <>
        The long vowel mark <span lang="ja">ー</span> adds a beat. Hold the <em>e</em> in <em>ke</em> for
        two beats, then say <em>ki</em>.
      </>
    ),
  },
  {
    word: 'カップ',
    reading: 'kappu',
    meaning: 'cup',
    tip: (
      <>
        The small <span lang="ja">ッ</span> doubles the next consonant. Say <em>ka</em>, hold your lips
        closed for one beat, then say <em>pu</em>.
      </>
    ),
  },
  {
    word: 'シャツ',
    reading: 'shatsu',
    meaning: 'shirt',
    tip: (
      <>
        The small <span lang="ja">ャ</span> joins the character before it. Read <span lang="ja">シャ</span>{' '}
        as <em>sha</em> in one beat, then add <em>tsu</em>.
      </>
    ),
  },
]

export function ReadingGuide() {
  return (
    <section aria-labelledby="reading-guide" className="mx-auto max-w-sm pb-16 pt-6">
      <h2 id="reading-guide" className="text-lg font-semibold tracking-tight">How to read katakana words</h2>
      <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">
        Japanese often uses katakana for borrowed words. Read each one aloud, then open it to check your reading.
      </p>
      <div className="divide-y border-y">
        {examples.map(({ word, reading, meaning, tip }) => (
          <details key={word} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3 [&::-webkit-details-marker]:hidden">
              <span lang="ja" className="font-kana text-lg font-semibold text-brand">{word}</span>
              <ChevronDown className="size-4 text-muted-foreground group-open:rotate-180" aria-hidden />
            </summary>
            <div className="space-y-1 pb-4 text-sm leading-relaxed">
              <p className="font-medium">{reading} · {meaning}</p>
              <p className="text-muted-foreground">{tip}</p>
            </div>
          </details>
        ))}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        For the same challenge in Practice, turn on <span className="text-foreground">Hide answers until ready</span>.
      </p>
    </section>
  )
}
