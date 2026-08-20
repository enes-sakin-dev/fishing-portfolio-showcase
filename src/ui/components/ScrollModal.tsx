import { useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import { portfolioContent } from '../../data/portfolio'

// Mirror of GameApp layout constants (canvas space)
const MENU_START_X  = 60
const MENU_START_Y  = 80
const ITEM_SPACING  = 58
const VIEWPORT_W    = 1280
const VIEWPORT_H    = 600
const ZONES         = ['about', 'projects', 'skills', 'contact'] as const
const SCROLL_W      = 540
const SCROLL_H      = 650

function getScrollPos(zoneIndex: number) {
  const vw    = window.innerWidth
  const vh    = window.innerHeight
  const scale = Math.min(vw / VIEWPORT_W, vh / VIEWPORT_H)
  const cx    = (vw - VIEWPORT_W * scale) / 2   // canvas left offset
  const cy    = (vh - VIEWPORT_H * scale) / 2   // canvas top offset

  // Screen Y of the clicked menu item
  const itemY = cy + (MENU_START_Y + zoneIndex * ITEM_SPACING) * scale
  // Screen X of menu area right edge (menu text + generous gap)
  const menuRight = cx + (MENU_START_X + 310) * scale

  let left = menuRight + 24
  let top  = itemY - SCROLL_H / 2

  // Clamp inside viewport with 12px margin
  left = Math.max(12, Math.min(vw - SCROLL_W - 12, left))
  top  = Math.max(12, Math.min(vh - SCROLL_H - 12, top))

  return { left, top }
}

export function ScrollModal() {
  const modalOpen    = useGameStore((s) => s.modalOpen)
  const activeZone   = useGameStore((s) => s.activeZone)
  const closeModal   = useGameStore((s) => s.closeModal)
  const setGameState = useGameStore((s) => s.setGameState)

  const handleClose = () => {
    closeModal()
    setGameState('menu')
  }

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen])

  if (!modalOpen || !activeZone) return null

  const zone      = portfolioContent[activeZone]
  const zoneIndex = ZONES.indexOf(activeZone as typeof ZONES[number])
  const { left, top } = getScrollPos(zoneIndex)

  return (
    <>
      <style>{`
        @keyframes backdropIn {
          from { opacity: 0 } to { opacity: 1 }
        }
        @keyframes scrollUnroll {
          0%   { transform: scaleY(0.04); opacity: 0.6 }
          65%  { transform: scaleY(1.03) }
          100% { transform: scaleY(1);   opacity: 1   }
        }
        @keyframes inkAppear {
          0%, 40% { opacity: 0; transform: translateY(6px) }
          100%    { opacity: 1; transform: translateY(0)   }
        }
        .scroll-content::-webkit-scrollbar { width: 4px }
        .scroll-content::-webkit-scrollbar-track { background: transparent }
        .scroll-content::-webkit-scrollbar-thumb { background: rgba(101,60,20,0.25); border-radius: 2px }
      `}</style>

      {/* Dim backdrop — click anywhere outside scroll to close */}
      <div
        onClick={handleClose}
        style={{
          position:  'fixed',
          inset:     0,
          background: 'rgba(6, 14, 26, 0.52)',
          zIndex:    1000,
          animation: 'backdropIn 0.18s ease',
        }}
      >
        {/* Scroll parchment */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position:        'absolute',
            left,
            top,
            width:           SCROLL_W,
            height:          SCROLL_H,
            backgroundImage: 'url(/paper.png)',
            backgroundSize:  '100% 100%',
            boxSizing:       'border-box',
            /* Padding tuned to keep text inside the parchment writing area,
               clear of the roller ornaments on all four sides */
            padding:         '116px 98px 116px 98px',
            overflow:        'hidden',
            transformOrigin: 'center center',
            animation:       'scrollUnroll 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
            cursor:          'default',
            display:         'flex',
            flexDirection:   'column',
          }}
        >
          {/* Close ✕ — fades in with content */}
          <button
            onClick={handleClose}
            title="Close"
            style={{
              position:        'absolute',
              top:             118,
              right:           104,
              zIndex:          10,
              background:      'none',
              border:          'none',
              fontSize:        19,
              cursor:          'pointer',
              color:           '#5c3317',
              opacity:         0.5,
              fontFamily:      'Caveat, cursive',
              fontWeight:      700,
              lineHeight:      1,
              padding:         0,
              animation:       'inkAppear 0.55s ease',
              animationFillMode: 'both',
            }}
          >
            ✕
          </button>

          {/* Title + body — delayed ink-appear */}
          <div
            style={{
              display:       'flex',
              flexDirection: 'column',
              flex:          1,
              overflow:      'hidden',
              animation:     'inkAppear 0.55s ease',
              animationFillMode: 'both',
            }}
          >
            <h2
              style={{
                fontFamily:    'Caveat, cursive',
                fontSize:      30,
                fontWeight:    700,
                color:         '#3a1c00',
                margin:        '0 0 10px 0',
                textTransform: 'capitalize',
                borderBottom:  '1.5px solid rgba(110,68,26,0.22)',
                paddingBottom: 8,
                letterSpacing: 0.5,
                flexShrink:    0,
              }}
            >
              {zone.title}
            </h2>

            <div
              className="scroll-content"
              style={{
                fontFamily: 'Caveat, cursive',
                fontSize:   17,
                color:      '#3a2100',
                lineHeight: 1.65,
                overflowY:  'auto',
                flex:       1,
                paddingRight: 4,
              }}
            >
              {zone.body}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
