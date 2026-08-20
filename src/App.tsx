import { GameCanvas } from './ui/components/GameCanvas'
import { MusicPlayer } from './ui/components/MusicPlayer'
import { BackgroundSwitcher } from './ui/components/BackgroundSwitcher'
import { ScrollModal } from './ui/components/ScrollModal'
import { useGameStore } from './store/gameStore'

export default function App() {
  const bgMode = useGameStore((s) => s.backgroundMode)
  const bg = bgMode === 'pixel'
    ? 'linear-gradient(180deg, #2f2320 0%, #3f312d 32%, #6f808a 62%, #4d6670 76%, #2d5868 100%)'
    : '#1a2840'

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: bg }}>
      <GameCanvas />
      <MusicPlayer />
      <BackgroundSwitcher />
      <ScrollModal />
    </div>
  )
}
