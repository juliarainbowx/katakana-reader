import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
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

  function pick(i: number) {
    if (answered || !revealed) return
    setPicked(i)
    const correct = i === question.answerIndex
    recordAnswer(question.word.kana, correct)
    onAnswered(correct)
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

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-6 py-2">
        <div className="font-kana text-center text-5xl leading-snug tracking-wider sm:text-6xl">
          {question.word.kana}
        </div>

        <div className={cn('flex min-h-6 items-baseline gap-3', !answered && 'invisible')}>
          <span className="font-semibold text-destructive">{question.word.romaji}</span>
          <span className="text-muted-foreground">{question.word.en}</span>
        </div>

        <div className="relative w-full">
          <div
            className={cn(
              'grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 transition-[filter] duration-200',
              !revealed && 'pointer-events-none blur-md select-none',
            )}
            aria-hidden={!revealed}
          >
            {question.options.map((text, i) => (
              <Button
                key={i}
                variant="secondary"
                disabled={answered}
                onClick={() => pick(i)}
                className={cn(
                  'h-auto justify-start gap-2.5 py-3.5 whitespace-normal text-left',
                  answered && i === question.answerIndex &&
                    'bg-success text-success-foreground disabled:opacity-100',
                  answered && i === picked && i !== question.answerIndex &&
                    'bg-destructive text-white disabled:opacity-100',
                )}
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded bg-black/10 text-xs pointer-coarse:hidden dark:bg-white/10">
                  {i + 1}
                </span>
                {text}
              </Button>
            ))}
          </div>

          {!revealed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button onClick={() => setRevealed(true)} className="gap-2 shadow-lg">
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
