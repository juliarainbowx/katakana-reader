import { useEffect, useRef, useState } from 'react'
import { Menu } from '@/components/Menu'
import { ReadingGuide } from '@/components/ReadingGuide'
import { Practice } from '@/components/Practice'
import { Sprint } from '@/components/Sprint'
import { StatsView } from '@/components/StatsView'
import { pageTitle, type Lesson } from '@/data/lessons'

export type Screen = 'menu' | 'practice' | 'sprint' | 'stats'

export default function App({ lesson }: { lesson?: Lesson }) {
  const [screen, setScreen] = useState<Screen>('menu')
  const goMenu = () => setScreen('menu')
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // Screen swaps don't reload the page, so update the title and move focus
  // to the new screen. Practice and Sprint focus their own first answer.
  useEffect(() => {
    const mode = { menu: '', practice: 'Practice', sprint: 'Sprint', stats: 'Stats' }[screen]
    document.title = mode ? `${mode} · ${lesson?.label ?? 'Katakana Reader'}` : pageTitle(lesson)
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (screen === 'menu' || screen === 'stats') {
      const heading = mainRef.current?.querySelector('h1')
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    }
  }, [screen, lesson])

  return (
    <main ref={mainRef} className="mx-auto max-w-xl px-4 [&_h1]:outline-none">
      <div className="flex min-h-svh flex-col py-6 md:justify-center">
        {screen === 'menu' && <Menu lesson={lesson} onNavigate={setScreen} />}
        {screen === 'practice' && <Practice lesson={lesson} onExit={goMenu} />}
        {screen === 'sprint' && <Sprint lesson={lesson} onExit={goMenu} />}
        {screen === 'stats' && <StatsView lesson={lesson} onExit={goMenu} onPractice={() => setScreen('practice')} />}
      </div>
      {screen === 'menu' && <ReadingGuide lesson={lesson} />}
    </main>
  )
}
