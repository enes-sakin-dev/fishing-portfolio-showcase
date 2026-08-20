import { useGameStore } from '../../store/gameStore'

export function BackgroundSwitcher() {
  const mode = useGameStore((s) => s.backgroundMode)
  const set  = useGameStore((s) => s.setBackgroundMode)

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      left: 20,
      zIndex: 200,
      fontFamily: 'Caveat, cursive',
    }}>
      <button
        title={mode === 'shore' ? 'Switch to pixel art background' : 'Switch to shore background'}
        onClick={() => set(mode === 'shore' ? 'pixel' : 'shore')}
        style={{
          background: 'rgba(10, 20, 40, 0.78)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 999,
          padding: '6px 14px',
          backdropFilter: 'blur(12px)',
          color: '#e0eef8',
          fontSize: 17,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          userSelect: 'none',
        }}
      >
        {mode === 'shore' ? '🌊 Shore' : '🎨 Pixel'}
      </button>
    </div>
  )
}
