import { useState } from 'react'
import { Menu } from '@/components/Menu'
import { Practice } from '@/components/Practice'
import { Sprint } from '@/components/Sprint'
import { StatsView } from '@/components/StatsView'

export type Screen = 'menu' | 'practice' | 'sprint' | 'stats'

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const goMenu = () => setScreen('menu')

  return (
    <div className="mx-auto flex min-h-svh max-w-xl flex-col px-4 py-6">
      {screen === 'menu' && <Menu onNavigate={setScreen} />}
      {screen === 'practice' && <Practice onExit={goMenu} />}
      {screen === 'sprint' && <Sprint onExit={goMenu} />}
      {screen === 'stats' && <StatsView onExit={goMenu} />}
    </div>
  )
}
