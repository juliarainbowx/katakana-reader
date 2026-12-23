import { useEffect, useRef, useState } from 'react'
import { Menu } from '@/components/Menu'
import { ReadingGuide } from '@/components/ReadingGuide'
import { Practice } from '@/components/Practice'
import { Sprint } from '@/components/Sprint'
import { StatsView } from '@/components/StatsView'

export type Screen = 'menu' | 'practice' | 'sprint' | 'stats'

const TITLES: Record<Screen, string> = {
  menu: import.meta.env.SSR ? '' : document.title,
  practice: 'Practice · Katakana Reader',
  sprint: 'Sprint · Katakana Reader',
  stats: 'Stats · Katakana Reader',
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const goMenu = () => setScreen('menu')
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // Screen swaps don't reload the page, so update the title and move focus
  // to the new screen. Practice and Sprint focus their own first answer.
  useEffect(() => {
    document.title = TITLES[screen]
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (screen === 'menu' || screen === 'stats') {
      const heading = mainRef.current?.querySelector('h1')
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    }
  }, [screen])

  return (
    <main ref={mainRef} className="mx-auto max-w-xl px-4 [&_h1]:outline-none">
      <div className="flex min-h-svh flex-col py-6 md:justify-center">
        {screen === 'menu' && <Menu onNavigate={setScreen} />}
        {screen === 'practice' && <Practice onExit={goMenu} />}
        {screen === 'sprint' && <Sprint onExit={goMenu} />}
        {screen === 'stats' && <StatsView onExit={goMenu} onPractice={() => setScreen('practice')} />}
      </div>
      {screen === 'menu' && <ReadingGuide />}
    </main>
  )
}
