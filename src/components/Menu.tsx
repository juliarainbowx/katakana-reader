import { useEffect, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, Eye, EyeOff, Flame, Timer, Zap, BarChart3, BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { WORDS } from '@/data/words'
import { KANA_ROMAJI } from '@/data/kana'
import { basePath, homePath, type Lesson } from '@/data/lessons'
import { loadSettings, saveSettings } from '@/engine/settings'
import { getSummary } from '@/engine/stats'
import type { Screen } from '@/App'

const STREAK_SEEN_KEY = 'katakana-reader-streak-seen-v1'
const subscribe = () => () => {}

function MenuHeading({ lesson }: { lesson?: Lesson }) {
  if (lesson?.pair) {
    return (
      <div className="space-y-3">
        <h1 className="flex items-start justify-center gap-6">
          {lesson.pair.map((ch, index) => (
            <span key={ch} className="contents">
              {index === 1 && <span className="self-start pt-5 text-muted-foreground">vs</span>}
              <span className="flex flex-col items-center gap-1">
                <span lang="ja" className="font-kana text-6xl font-semibold">{ch}</span>
                <span className="font-medium text-brand">{KANA_ROMAJI[ch]}</span>
              </span>
            </span>
          ))}
        </h1>
        <p className="text-muted-foreground">Spot the kana. Read the word.</p>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <img src={`${basePath}icon-192.png`} alt="" width={72} height={72} className="mx-auto mb-3 size-18 rounded-[22%]" />
      <h1 className="text-3xl font-bold tracking-tight">{lesson ? 'Beginner katakana' : 'Katakana Reader'}</h1>
      <p className="text-muted-foreground">
        {lesson ? 'Two or three basic kana per word.' : 'Read real words. Get fast.'}
      </p>
    </div>
  )
}

export function Menu({ lesson, onNavigate }: { lesson?: Lesson; onNavigate: (s: Screen) => void }) {
  // Match the static menu during hydration, then show this device's saved data.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const [hidden, setHideAnswers] = useState(() => !import.meta.env.SSR && loadSettings().hideAnswers)
  const hideAnswers = ready && hidden
  const { streak, totalAnswered } = getSummary()
  // Celebrate once: only on the first menu visit after the streak grows.
  const [streakGrew] = useState(() => streak > 0 && streak > Number(localStorage.getItem(STREAK_SEEN_KEY) ?? 0))
  useEffect(() => {
    localStorage.setItem(STREAK_SEEN_KEY, String(streak))
  }, [streak])

  function toggleHideAnswers(on: boolean) {
    setHideAnswers(on)
    saveSettings({ hideAnswers: on })
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-10 text-center md:pt-0">
      <MenuHeading lesson={lesson} />

      {ready && streak > 0 && (
        <Badge
          variant="secondary"
          className={cn(
            'gap-1.5 px-3 py-1 text-sm',
            streakGrew && 'motion-safe:animate-badge-in motion-reduce:animate-fade',
          )}
        >
          <Flame className={cn('size-4 text-orange-500', streakGrew && 'motion-safe:animate-flame')} />
          {streak}-day streak
        </Badge>
      )}

      <div className="flex w-full max-w-sm flex-col gap-3">
        <Button size="lg" className="h-auto flex-col gap-0.5 py-4" onClick={() => onNavigate('practice')}>
          <span className="flex items-center gap-2 text-base font-semibold">
            <BookOpen className="size-4" /> Practice
          </span>
          <span className="text-xs font-normal opacity-80">read at your own pace</span>
        </Button>
        <Button
          size="lg"
          variant="secondary"
          className="h-auto flex-col gap-0.5 py-4"
          onClick={() => onNavigate('sprint')}
        >
          <span className="flex items-center gap-2 text-base font-semibold">
            <Zap className="size-4" /> Sprint
          </span>
          <span className="text-xs font-normal opacity-80">60 seconds — how many can you read?</span>
        </Button>
      </div>

      <Card className="w-full max-w-sm">
        <CardContent className="flex items-center gap-3 py-1">
          <label htmlFor="hide-answers" className="flex flex-1 cursor-pointer items-center gap-3 py-2">
            {hideAnswers ? (
              <EyeOff className="size-5 shrink-0 text-muted-foreground" />
            ) : (
              <Eye className="size-5 shrink-0 text-muted-foreground" />
            )}
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">Hide answers until ready</p>
              <p id="hide-answers-hint" className="text-xs text-muted-foreground">
                Options stay blurred until you reveal them.
              </p>
            </div>
          </label>
          <Switch
            id="hide-answers"
            checked={hideAnswers}
            onCheckedChange={toggleHideAnswers}
            aria-label="Hide answers until ready"
            aria-describedby="hide-answers-hint"
          />
        </CardContent>
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Timer className="size-3.5" />
        {lesson ? `${lesson.words.length} words · Progress saved on this device` : (
          <>{WORDS.length} words · {ready ? totalAnswered : 0} read so far</>
        )}
      </p>

      <div className="flex items-center gap-2">
        {lesson && (
          <Button size="lg" variant="ghost" asChild>
            <a href={homePath}><ArrowLeft /> All katakana</a>
          </Button>
        )}
        <Button size="lg" variant="ghost" className="gap-2" onClick={() => onNavigate('stats')}>
          <BarChart3 className="size-4" /> Stats
        </Button>
      </div>
    </div>
  )
}
