import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { QuestionCard } from '@/components/QuestionCard'
import type { Lesson } from '@/data/lessons'
import { nextQuiz } from '@/engine/quiz'
import { loadSettings } from '@/engine/settings'

export function Practice({ lesson, onExit }: { lesson?: Lesson; onExit: () => void }) {
  const hideAnswers = useRef(loadSettings().hideAnswers).current
  const [quiz, setQuiz] = useState(() => nextQuiz(lesson))
  const { question } = quiz
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const nextRef = useRef<HTMLButtonElement>(null)

  // Answer buttons switch off once you answer, so hand keyboard focus to Next.
  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true })
  }, [answered])

  function advance() {
    setAnswered(false)
    setQuiz(nextQuiz(lesson, quiz))
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">Practice</h1>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="min-h-11 gap-1.5 text-muted-foreground" onClick={onExit}>
          <ArrowLeft className="size-4" /> Menu
        </Button>
        {score.total > 0 && (
          <span className="text-sm font-semibold tabular-nums">
            {score.right} / {score.total}
          </span>
        )}
      </div>

      <QuestionCard
        key={question.word.kana}
        question={question}
        pairDrill={!!lesson?.pair}
        hideAnswers={hideAnswers}
        onAnswered={(correct) => {
          setAnswered(true)
          setScore((s) => ({ right: s.right + (correct ? 1 : 0), total: s.total + 1 }))
        }}
      />

      <Button ref={nextRef} size="lg" className={answered ? 'mx-auto gap-2 px-10' : 'invisible mx-auto'} onClick={advance}>
        Next <ArrowRight className="size-4" />
      </Button>
    </div>
  )
}
