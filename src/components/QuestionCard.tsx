import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Eye, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Question } from '@/engine/quiz'
import { recordAnswer } from '@/engine/stats'

interface Props {
  question: Question
  /** When true, options start blurred and must be revealed first. */
  hideAnswers: boolean
  onAnswered: (correct: boolean) => void
}

/**
 * One question: big kana word + four meaning buttons.
 * Keyboard: Space reveals hidden options, 1-4 picks an option.
 * Remount (via key) to move to the next question.
 */
export function QuestionCard({ question, hideAnswers, onAnswered }: Props) {
  const [revealed, setRevealed] = useState(!hideAnswers)
  const [picked, setPicked] = useState<number | null>(null)
  const answered = picked !== null
  const correct = picked === question.answerIndex
  const optionsRef = useRef<HTMLDivElement>(null)
  const revealRef = useRef<HTMLButtonElement>(null)

  // Keep keyboard focus inside the card: on the reveal button while answers
  // are hidden, then on the first option. No ring shows for mouse/touch users.
  useEffect(() => {
    const target = revealed ? optionsRef.current?.querySelector('button') : revealRef.current
    target?.focus({ preventScroll: true })
  }, [revealed])

  function pick(i: number) {
    if (answered || !revealed) return
    setPicked(i)
    const isCorrect = i === question.answerIndex
    recordAnswer(question.word.kana, isCorrect)
    onAnswered(isCorrect)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setRevealed(true)
        return
      }
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= 4) pick(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Size the word so it always fits on one line: a split word reads as two.
  const len = [...question.word.kana].length

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-6 py-2">
        <div className="@container w-full">
          <div
            lang="ja"
            style={{ '--n': len } as CSSProperties}
            className="font-kana text-center leading-snug tracking-wider whitespace-nowrap text-[min(3rem,calc(100cqi/var(--n)/1.1))] sm:text-[min(3.75rem,calc(100cqi/var(--n)/1.1))]"
          >
            {question.word.kana}
          </div>
        </div>

        <div role="status" className="flex min-h-6 flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
          {answered && (
            <>
              <span
                className={cn(
                  'flex items-center gap-1 self-center font-semibold',
                  correct ? 'text-success' : 'text-destructive',
                )}
              >
                {correct ? <Check className="size-4" /> : <X className="size-4" />}
                {correct ? 'Correct' : 'Not quite'}
              </span>
              <span className="font-semibold text-brand">{question.word.romaji}</span>
              <span className="text-muted-foreground">{question.word.en}</span>
            </>
          )}
        </div>

        <div className="relative w-full">
          <div
            ref={optionsRef}
            className={cn(
              'grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 motion-safe:transition-[filter] motion-safe:duration-200',
              !revealed && 'pointer-events-none blur-md select-none',
            )}
            inert={!revealed}
          >
            {question.options.map((text, i) => {
              const isAnswer = answered && i === question.answerIndex
              const isWrongPick = answered && i === picked && !isAnswer
              return (
                <Button
                  key={i}
                  variant="secondary"
                  disabled={answered}
                  onClick={() => pick(i)}
                  className={cn(
                    'h-auto justify-start gap-2.5 py-3.5 whitespace-normal text-left',
                    isAnswer && 'bg-success text-success-foreground disabled:opacity-100',
                    isWrongPick && 'bg-destructive text-destructive-foreground disabled:opacity-100',
                  )}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded bg-black/10 text-xs pointer-coarse:hidden dark:bg-white/10">
                    {i + 1}
                  </span>
                  <span className="flex-1">{text}</span>
                  {isAnswer && <Check className="size-4" role="img" aria-label="correct answer" />}
                  {isWrongPick && <X className="size-4" role="img" aria-label="your answer" />}
                </Button>
              )
            })}
          </div>

          {!revealed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button ref={revealRef} onClick={() => setRevealed(true)} className="gap-2 shadow-lg">
                <Eye className="size-4" />
                Show answers
                <kbd className="rounded bg-black/15 px-1.5 text-[10px] pointer-coarse:hidden dark:bg-white/15">space</kbd>
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
