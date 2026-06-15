import { useState } from 'react'
import { ArrowLeft, BookOpen, Flame, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { KANA_GRID, KANA_ROMAJI } from '@/data/kana'
import { getCharStat, getSummary } from '@/engine/stats'

// Human-readable accuracy line for a single character (works on touch — no hover).
function describe(ch: string): string {
  const s = getCharStat(ch)
  const attempts = s?.attempts ?? 0
  const misses = s?.misses ?? 0
  if (!attempts) return `${ch} (${KANA_ROMAJI[ch]}) — not seen yet`
  const acc = Math.round(((attempts - misses) / attempts) * 100)
  return `${ch} (${KANA_ROMAJI[ch]}) — ${acc}% correct of ${attempts}`
}

// Accuracy → cell color. Unseen stays neutral; seen runs red→green.
function cellColor(attempts: number, misses: number): string | undefined {
  if (attempts === 0) return undefined
  const acc = (attempts - misses) / attempts
  return `hsl(${acc * 120} 65% 42%)`
}

export function StatsView({ onExit }: { onExit: () => void }) {
  const { totalAnswered, sprintBest, streak } = getSummary()
  const [selected, setSelected] = useState<string | null>(null)

  const chips = [
    { icon: Flame, value: streak, label: 'day streak' },
    { icon: BookOpen, value: totalAnswered, label: 'words read' },
    { icon: Zap, value: sprintBest, label: 'sprint best' },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Button variant="ghost" size="sm" className="min-h-11 gap-1.5 text-muted-foreground" onClick={onExit}>
          <ArrowLeft className="size-4" /> Menu
        </Button>
      </div>

      <div className="flex justify-center gap-3">
        {chips.map(({ icon: Icon, value, label }) => (
          <Card key={label} className="flex-1 max-w-36">
            <CardContent className="flex flex-col items-center gap-0.5 px-2 py-0">
              <span className="text-2xl font-bold tabular-nums">{value}</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Icon className="size-3" /> {label}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <h3 className="text-center font-semibold">Character accuracy</h3>

      <div className="flex flex-col items-center gap-1.5">
        {KANA_GRID.map((row, ri) => (
          <div key={ri} className="flex gap-1.5">
            {row.map((ch, ci) => {
              if (!ch) return <div key={ci} className="size-11 sm:size-13" />
              const s = getCharStat(ch)
              const attempts = s?.attempts ?? 0
              const misses = s?.misses ?? 0
              const bg = cellColor(attempts, misses)
              const isSelected = selected === ch
              return (
                <button
                  key={ci}
                  type="button"
                  title={describe(ch)}
                  aria-label={describe(ch)}
                  aria-pressed={isSelected}
                  onClick={() => setSelected((cur) => (cur === ch ? null : ch))}
                  style={bg ? { backgroundColor: bg } : undefined}
                  className={`flex size-11 flex-col items-center justify-center rounded-lg outline-none transition-[transform,box-shadow] [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-ring active:scale-95 sm:size-13 ${
                    bg ? 'text-white' : 'bg-muted text-muted-foreground'
                  } ${isSelected ? 'ring-2 ring-ring ring-offset-2 ring-offset-background' : ''}`}
                >
                  <span className="font-kana text-lg leading-none">{ch}</span>
                  <span className="text-[9px] opacity-75">{KANA_ROMAJI[ch]}</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <p className="min-h-5 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {selected ? describe(selected) : <span className="text-muted-foreground">Tap a character for details</span>}
      </p>

      <p className="text-center text-xs text-muted-foreground">
        Gray = not practiced yet. Weak characters automatically show up more often in practice.
      </p>
    </div>
  )
}
