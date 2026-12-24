import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { QuestionCard } from '@/components/QuestionCard'
import type { Lesson } from '@/data/lessons'
import { nextQuiz } from '@/engine/quiz'
import { loadSettings } from '@/engine/settings'
import { getSummary, recordSprintScore } from '@/engine/stats'

const SPRINT_SECONDS = 60
const FEEDBACK_MS = 700

export function Sprint({ lesson, onExit }: { lesson?: Lesson; onExit: () => void }) {
  const hideAnswers = useRef(loadSettings().hideAnswers).current
  const [quiz, setQuiz] = useState(() => nextQuiz(lesson))
  const { question } = quiz
  const [score, setScore] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(SPRINT_SECONDS)
  const [finished, setFinished] = useState(false)
  const [result, setResult] = useState({ best: 0, isNewBest: false })
  const resultRef = useRef<HTMLHeadingElement>(null)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Countdown: when it hits zero, record the score and show results.
  // scoreRef avoids restarting the timer on every answer.
  const scoreRef = useRef(0)
  scoreRef.current = score
  useEffect(() => {
    const startedAt = performance.now()
    const ticker = setInterval(() => {
      const left = SPRINT_SECONDS - (performance.now() - startedAt) / 1000
      setSecondsLeft(Math.max(0, left))
      if (left <= 0) {
        clearInterval(ticker)
        clearTimeout(advanceTimer.current)
        const previousBest = getSummary(lesson?.slug).sprintBest
        recordSprintScore(scoreRef.current, lesson?.slug)
        setResult({
          best: Math.max(previousBest, scoreRef.current),
          isNewBest: scoreRef.current > previousBest,
        })
        setFinished(true)
      }
    }, 100)
    return () => {
      clearInterval(ticker)
      clearTimeout(advanceTimer.current)
    }
  }, [lesson])

  useEffect(() => {
    if (finished) resultRef.current?.focus({ preventScroll: true })
  }, [finished])

  if (finished) {
    return (
      <div className="flex flex-col items-center gap-4 pt-16 text-center md:pt-0">
        <h1
          ref={resultRef}
          tabIndex={-1}
          className="text-2xl font-bold outline-none motion-safe:animate-rise motion-reduce:animate-fade"
        >
          Time!<span className="sr-only"> You read {score} {score === 1 ? 'word' : 'words'}.</span>
        </h1>
        <div
          className="text-7xl font-bold tabular-nums text-primary motion-safe:animate-rise motion-reduce:animate-fade"
          style={{ animationDelay: '60ms' }}
          aria-hidden="true"
        >
          {score}
        </div>
        <p
          className="flex items-center gap-1.5 text-muted-foreground motion-safe:animate-rise motion-reduce:animate-fade"
          style={{ animationDelay: '120ms' }}
        >
          <Trophy
            className={result.isNewBest ? 'size-4 motion-safe:animate-pop' : 'size-4'}
            style={result.isNewBest ? { animationDelay: '300ms' } : undefined}
          />
          {result.isNewBest ? 'New best!' : `Best: ${result.best}`}
        </p>
        <Button
          size="lg"
          className="mt-2 gap-2"
          onClick={() => {
            setScore(0)
            setSecondsLeft(SPRINT_SECONDS)
            setQuiz(nextQuiz(lesson))
            setFinished(false)
          }}
        >
          <RotateCcw className="size-4" /> Run it again
        </Button>
        <Button variant="ghost" className="min-h-11 gap-1.5 text-muted-foreground" onClick={onExit}>
          <ArrowLeft className="size-4" /> Menu
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">Sprint</h1>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="min-h-11 gap-1.5 text-muted-foreground" onClick={onExit}>
          <ArrowLeft className="size-4" /> Menu
        </Button>
        <span className="text-xl font-bold tabular-nums text-primary">{score}</span>
        <span className="text-sm tabular-nums text-muted-foreground">{Math.ceil(secondsLeft)}s</span>
      </div>

      <Progress value={(secondsLeft / SPRINT_SECONDS) * 100} className="h-1.5" />

      <QuestionCard
        key={question.word.kana}
        question={question}
        pairDrill={!!lesson?.pair}
        hideAnswers={hideAnswers}
        onAnswered={(correct) => {
          if (correct) setScore((s) => s + 1)
          advanceTimer.current = setTimeout(() => setQuiz(nextQuiz(lesson, quiz)), FEEDBACK_MS)
        }}
      />
    </div>
  )
}
