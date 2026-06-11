import { useState } from 'react'
import { Eye, EyeOff, Flame, Timer, Zap, BarChart3, BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { WORDS } from '@/data/words'
import { loadSettings, saveSettings } from '@/engine/settings'
import { getSummary } from '@/engine/stats'
import type { Screen } from '@/App'

export function Menu({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [hideAnswers, setHideAnswers] = useState(() => loadSettings().hideAnswers)
  const { streak, totalAnswered } = getSummary()

  function toggleHideAnswers(on: boolean) {
    setHideAnswers(on)
    saveSettings({ hideAnswers: on })
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-10 text-center">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          <span className="font-kana text-destructive">ア</span> Katakana Reader
        </h1>
        <p className="text-muted-foreground">Read real words. Get fast.</p>
      </div>

      {streak > 0 && (
        <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-sm">
          <Flame className="size-4 text-orange-500" />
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
        <Button size="lg" variant="ghost" className="gap-2" onClick={() => onNavigate('stats')}>
          <BarChart3 className="size-4" /> Stats
        </Button>
      </div>

      <Card className="w-full max-w-sm">
        <CardContent className="flex items-center gap-3 py-1">
          {hideAnswers ? (
            <EyeOff className="size-5 shrink-0 text-muted-foreground" />
          ) : (
            <Eye className="size-5 shrink-0 text-muted-foreground" />
          )}
          <div className="flex-1 text-left">
            <p className="text-sm font-medium">Hide answers until ready</p>
            <p className="text-xs text-muted-foreground">
              Options stay blurred until you reveal them — read the word first, honestly.
            </p>
          </div>
          <Switch checked={hideAnswers} onCheckedChange={toggleHideAnswers} aria-label="Hide answers until ready" />
        </CardContent>
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Timer className="size-3.5" />
        {WORDS.length} words · {totalAnswered} read so far
      </p>
    </div>
  )
}
