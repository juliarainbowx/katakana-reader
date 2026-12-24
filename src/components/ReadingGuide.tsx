import { ArrowRight, ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { KANA_ROMAJI } from '@/data/kana'
import { basePath, lessons, type Lesson } from '@/data/lessons'
import { WORDS } from '@/data/words'

interface Guide {
  heading: string
  intro: ReactNode
  examples: [word: string, tip: ReactNode][]
}

const home: Guide = {
  heading: 'How to read katakana words',
  intro: 'Japanese often uses katakana for borrowed words. Read each one aloud, then open it to check your reading.',
  examples: [
    ['ケーキ', <>
      The long vowel mark <span lang="ja">ー</span> adds a beat. Hold the <em>e</em> in <em>ke</em> for
      two beats, then say <em>ki</em>.
    </>],
    ['カップ', <>
      The small <span lang="ja">ッ</span> doubles the next consonant. Say <em>ka</em>, hold your lips
      closed for one beat, then say <em>pu</em>.
    </>],
    ['シャツ', <>
      The small <span lang="ja">ャ</span> joins the character before it. Read <span lang="ja">シャ</span>{' '}
      as <em>sha</em> in one beat, then add <em>tsu</em>.
    </>],
  ],
}

const guides: Record<Lesson['slug'], Guide> = {
  beginners: {
    heading: 'Your first katakana words',
    intro: 'Read from left to right. Give each character one beat, then say the whole word a little faster. Open each example to check your reading.',
    examples: [
      ['ハム', <>Two beats, <em>ha · mu</em>. The final <em>u</em> can be very light.</>],
      ['トマト', <>Three beats, <em>to · ma · to</em>. The first and last characters sound the same.</>],
      ['レモン', <>Count <em>re · mo · n</em>. The final <span lang="ja">ン</span> gets its own beat, too.</>],
    ],
  },
  'shi-vs-tsu': {
    heading: 'How to tell シ and ツ apart',
    intro: <>
      Look at the two short strokes. In <span lang="ja">シ</span> (shi) they sit along the left and the long
      stroke sweeps up. In <span lang="ja">ツ</span> (tsu) they sit across the top and the long stroke sweeps down.
    </>,
    examples: [
      ['シール', <>Start with <em>shi</em>. The line after it stretches the <em>i</em> for a second beat.</>],
      ['バケツ', <>Look at the last character. Two short strokes across the top give you <em>tsu</em>.</>],
      ['シーツ', <>Both appear here. Start with <em>shi</em>, hold the vowel, then finish with <em>tsu</em>.</>],
    ],
  },
  'so-vs-n': {
    heading: 'How to tell ソ and ン apart',
    intro: <>
      Follow the long stroke. In <span lang="ja">ソ</span> (so) it starts high on the right and sweeps down.
      In <span lang="ja">ン</span> (n) it starts low on the left and sweeps up.
    </>,
    examples: [
      ['ソース', <>The first character is <em>so</em>. Hold the <em>o</em> for two beats, then say <em>su</em>.</>],
      ['メロン', <>Finish <em>me · ro</em> with a beat of <em>n</em>. Notice the shallow angle of the short stroke.</>],
      ['パソコン', <>Both appear here. Read <em>pa · so · ko · n</em> and compare the second and fourth characters.</>],
    ],
  },
}

// White marks are the short strokes. The arrow follows the final stroke.
function StrokeGuide({ pair }: { pair: readonly string[] }) {
  return (
    <div className="mb-5 flex justify-evenly">
      {pair.map((ch) => {
        const down = ch === 'ツ' || ch === 'ソ'
        return (
          <div key={ch} className="flex flex-col items-center gap-1">
            <svg viewBox="0 0 80 80" className="size-16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="6" aria-hidden>
              {ch === 'シ' && <path d="M19 14l16 9M11 33l16 9" />}
              {ch === 'ツ' && <path d="M12 21l7 17M33 14l6 17" />}
              {ch === 'ソ' && <path d="M16 18l9 20" />}
              {ch === 'ン' && <path d="M13 19l18 11" />}
              <g className="text-brand" strokeLinejoin="round">
                {down ? <path d="M65 15Q60 49 27 65m4-14-4 14 14 3" /> : <path d="M15 64Q49 60 66 25m-14 4 14-4 3 14" />}
              </g>
            </svg>
            <span className="text-sm text-muted-foreground"><span lang="ja">{ch}</span> · {KANA_ROMAJI[ch]}</span>
          </div>
        )
      })}
    </div>
  )
}

export function ReadingGuide({ lesson }: { lesson?: Lesson }) {
  const { heading, intro, examples } = lesson ? guides[lesson.slug] : home
  return (
    <div className="mx-auto max-w-sm space-y-10 pt-6 pb-16">
      <section aria-labelledby="reading-guide">
        <h2 id="reading-guide" className="text-lg font-semibold tracking-tight">{heading}</h2>
        <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">{intro}</p>
        {lesson?.pair && <StrokeGuide pair={lesson.pair} />}
        <div className="divide-y border-y">
          {examples.map(([word, tip]) => {
            const { romaji, en } = WORDS.find((w) => w.kana === word)!
            return (
              <details key={word} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between py-3 [&::-webkit-details-marker]:hidden">
                  <span lang="ja" className="font-kana text-lg font-semibold text-brand">{word}</span>
                  <ChevronDown className="size-4 text-muted-foreground group-open:rotate-180" aria-hidden />
                </summary>
                <div className="space-y-1 pb-4 text-sm leading-relaxed">
                  <p className="font-medium">{romaji} · {en}</p>
                  <p className="text-muted-foreground">{tip}</p>
                </div>
              </details>
            )
          })}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {lesson?.pair ? 'In Practice and Sprint, name the underlined kana on one turn and choose the meaning of the whole word on the next.' : (
            <>For the same challenge in Practice, turn on <span className="text-foreground">Hide answers until ready</span>.</>
          )}
        </p>
      </section>

      <nav aria-labelledby="focused-practice">
        <h2 id="focused-practice" className="mb-3 text-lg font-semibold tracking-tight">
          {lesson ? 'More practice' : 'Focused practice'}
        </h2>
        <div className="divide-y border-y">
          {lessons.filter((item) => item.slug !== lesson?.slug).map(({ slug, label, pair }) => (
            <a
              key={slug}
              href={basePath + slug}
              className="flex min-h-13 items-center gap-3 text-sm font-medium hover:text-brand focus-visible:outline-ring"
            >
              <span lang={pair ? 'ja' : undefined} className={pair ? 'font-kana text-base' : undefined}>{label}</span>
              {pair && <span className="font-normal text-muted-foreground">{pair.map((ch) => KANA_ROMAJI[ch]).join(' vs ')}</span>}
              <ArrowRight className="ml-auto size-4 text-muted-foreground" aria-hidden />
            </a>
          ))}
        </div>
      </nav>
    </div>
  )
}
