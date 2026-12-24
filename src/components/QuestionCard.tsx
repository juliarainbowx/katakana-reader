import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Eye, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Question } from '@/engine/quiz'
import { recordAnswer } from '@/engine/stats'

interface Props {
  question: Question
  pairDrill: boolean
  /** When true, options start blurred and must be revealed first. */
  hideAnswers: boolean
  onAnswered: (correct: boolean) => void
}

/**
 * One question: a word with four meanings, or one marked kana with two names.
 * Keyboard: Space reveals hidden options, 1-4 picks an option.
 * Remount (via key) to move to the next question.
 */
export function QuestionCard({ question, pairDrill, hideAnswers, onAnswered }: Props) {
  const { targetIndex, word } = question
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
    if (answered || !revealed || i < 0 || i >= question.options.length) return
    setPicked(i)
    const isCorrect = i === question.answerIndex
    recordAnswer(targetIndex === undefined ? word.kana : word.kana[targetIndex], isCorrect)
    onAnswered(isCorrect)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setRevealed(true)
        return
      }
      if (/^[1-4]$/.test(e.key)) pick(Number(e.key) - 1)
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
            id="quiz-word"
            lang="ja"
            style={{ '--n': len } as CSSProperties}
            className="font-kana text-center leading-snug tracking-wider whitespace-nowrap text-[min(3rem,calc(100cqi/var(--n)/1.1))] sm:text-[min(3.75rem,calc(100cqi/var(--n)/1.1))]"
          >
            {targetIndex === undefined ? word.kana : (
              <>
                {word.kana.slice(0, targetIndex)}
                <span className="text-brand underline decoration-2 underline-offset-8">{word.kana[targetIndex]}</span>
                {word.kana.slice(targetIndex + 1)}
              </>
            )}
          </div>
        </div>

        <div id="quiz-prompt" role="status" className="flex min-h-6 flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
          {pairDrill && !answered && (
            <span className="text-sm text-muted-foreground">
              {targetIndex === undefined ? 'What does this word mean?' : 'Which kana is underlined?'}
              {targetIndex !== undefined && <span className="sr-only"> Character {targetIndex + 1} of {len}.</span>}
            </span>
          )}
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
              <span className="font-semibold text-brand">{word.romaji}</span>
              <span className="text-muted-foreground">{word.en}</span>
            </>
          )}
        </div>

        <div className="relative w-full">
          <div
            ref={optionsRef}
            className={cn(
              'grid w-full gap-2.5 motion-safe:transition-[filter] motion-safe:duration-200',
              pairDrill ? 'min-h-28 grid-cols-2' : 'grid-cols-1 sm:grid-cols-2',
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
                  aria-describedby={i === 0 ? 'quiz-word quiz-prompt' : undefined}
                  disabled={answered}
                  onClick={() => pick(i)}
                  className={cn(
                    'h-auto justify-start gap-2.5 py-3.5 whitespace-normal text-left',
                    pairDrill && 'min-w-0 gap-1.5 px-2.5 wrap-anywhere',
                    targetIndex !== undefined && 'relative text-center text-lg [&>svg]:absolute [&>svg]:right-3',
                    isAnswer && 'bg-success text-success-foreground disabled:opacity-100',
                    isWrongPick && 'bg-destructive text-destructive-foreground disabled:opacity-100',
                  )}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded bg-black/10 text-xs pointer-coarse:hidden dark:bg-white/10">
                    {i + 1}
                  </span>
                  <span className={targetIndex !== undefined ? 'absolute inset-x-0' : 'flex-1'}>{text}</span>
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
