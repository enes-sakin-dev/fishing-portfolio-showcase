import { useEffect, useRef } from 'react'
import { Application } from 'pixi.js'
import { GameApp } from '../../game/core/GameApp'
import { VIEWPORT_WIDTH, VIEWPORT_HEIGHT } from '../../game/config/world.config'
import { audioManager } from '../../audio/audioManager'
import { useGameStore } from '../../store/gameStore'

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const topFillRef = useRef<HTMLDivElement>(null)
  const bottomFillRef = useRef<HTMLDivElement>(null)
  const resizeRef = useRef<(() => void) | null>(null)
  const bgMode = useGameStore((s) => s.backgroundMode)

  // Audio-reactive CSS background animation (shore mode only)
  useEffect(() => {
    let raf: number
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const bg = bgRef.current
      if (!bg) return
      const { bass, level } = audioManager.last
      const scale  = 1 + bass  * 0.04
      const bright = 1 + level * 0.12
      const sat    = 1 + level * 0.10
      bg.style.transform = `scaleX(-1) scale(${scale.toFixed(4)})`
      bg.style.filter    = `brightness(${bright.toFixed(3)}) saturate(${sat.toFixed(3)})`
    }
    animate()
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const app = new Application()
    let gameApp: GameApp
    let cancelled = false
    let removeResize: (() => void) | undefined

    app.init({
      width:           VIEWPORT_WIDTH,
      height:          VIEWPORT_HEIGHT,
      backgroundAlpha: 0,
      resolution:      window.devicePixelRatio || 1,
      autoDensity:     true,
      antialias:       false,
    }).then(() => {
      if (cancelled) { app.destroy(); return }

      container.appendChild(app.canvas)
      app.canvas.setAttribute('tabindex', '-1')
      app.canvas.style.outline = 'none'

      const resize = () => {
        const scale = Math.min(window.innerWidth / VIEWPORT_WIDTH, window.innerHeight / VIEWPORT_HEIGHT)
        const w = VIEWPORT_WIDTH  * scale
        const h = VIEWPORT_HEIGHT * scale
        const left = (window.innerWidth  - w) / 2
        const top  = (window.innerHeight - h) / 2
        const bottom = Math.max(0, window.innerHeight - (top + h))

        app.canvas.style.transform       = `scale(${scale})`
        app.canvas.style.transformOrigin = 'top left'
        app.canvas.style.position        = 'absolute'
        app.canvas.style.top  = `${top}px`
        app.canvas.style.left = `${left}px`
        app.canvas.style.imageRendering = 'pixelated'

        if (topFillRef.current) {
          topFillRef.current.style.height = `${Math.max(0, top)}px`
        }
        if (bottomFillRef.current) {
          bottomFillRef.current.style.height = `${bottom}px`
        }
      }
      resize()
      resizeRef.current = resize
      window.addEventListener('resize', resize)
      removeResize = () => {
        resizeRef.current = null
        window.removeEventListener('resize', resize)
      }

      gameApp = new GameApp(app)
      gameApp.init()
    })

    return () => {
      cancelled = true
      removeResize?.()
      gameApp?.destroy()
    }
  }, [])

  useEffect(() => {
    resizeRef.current?.()
  }, [bgMode])

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
      <div
        ref={topFillRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 0,
          pointerEvents: 'none',
          display: bgMode === 'pixel' ? undefined : 'none',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(120, 161, 181, 0.95)',
          background: 'linear-gradient(180deg, #78b4d3 0%, #9ecfe3 56%, #c7e8f2 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.28,
            background: 'repeating-linear-gradient(90deg, rgba(126, 181, 205, 0.24) 0 36px, rgba(160, 210, 228, 0.18) 36px 70px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 18,
            background: 'linear-gradient(180deg, rgba(158, 201, 220, 0.45) 0%, rgba(158, 201, 220, 0) 100%)',
          }}
        />
        {[
          { left: '6%', top: 12, width: 104 },
          { left: '28%', top: 24, width: 96 },
          { left: '49%', top: 10, width: 118 },
          { left: '74%', top: 22, width: 102 },
        ].map((cloud, i) => (
          <div
            key={`cloud-${i}`}
            style={{
              position: 'absolute',
              left: cloud.left,
              top: cloud.top,
              width: cloud.width,
              height: 28,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 12,
                width: '100%',
                height: 10,
                background: '#e7f3f8',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '8%',
                top: 8,
                width: '76%',
                height: 8,
                background: '#f4fbfe',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '24%',
                top: 4,
                width: '40%',
                height: 6,
                background: '#ffffff',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '10%',
                top: 22,
                width: '74%',
                height: 2,
                background: '#bdd5df',
              }}
            />
          </div>
        ))}
        {[
          { left: '14%', top: 20, scale: 1 },
          { left: '34%', top: 15, scale: 0.9 },
          { left: '53%', top: 26, scale: 1.1 },
          { left: '72%', top: 18, scale: 1 },
          { left: '86%', top: 23, scale: 0.95 },
        ].map((bird, i) => (
          <div
            key={`bird-${i}`}
            style={{
              position: 'absolute',
              left: bird.left,
              top: bird.top,
              width: 14 * bird.scale,
              height: 6 * bird.scale,
              opacity: 0.8,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 2 * bird.scale,
                width: 7 * bird.scale,
                height: 2,
                background: '#3d6076',
                transform: 'rotate(24deg)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 2 * bird.scale,
                width: 7 * bird.scale,
                height: 2,
                background: '#3d6076',
                transform: 'rotate(-24deg)',
              }}
            />
          </div>
        ))}
      </div>
      <div ref={bgRef} style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'url(/bg_shore.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transform: 'scaleX(-1)',
        transformOrigin: 'center center',
        willChange: 'transform, filter',
        transition: 'transform 0.05s linear, filter 0.05s linear',
        display: bgMode === 'pixel' ? 'none' : undefined,
      }} />
      <div
        ref={bottomFillRef}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 0,
          pointerEvents: 'none',
          display: bgMode === 'pixel' ? undefined : 'none',
          overflow: 'hidden',
          borderTop: '1px solid rgba(188, 217, 227, 0.95)',
          background: '#244d5e',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 74,
            background: 'linear-gradient(180deg, #7b8f99 0%, #6b7f89 52%, #5c707a 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 4,
            background: 'linear-gradient(180deg, #c5d3d9 0%, #98aab2 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 7,
            height: 3,
            background: 'linear-gradient(180deg, #9cb0b9 0%, #738791 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 39,
            height: 3,
            background: 'linear-gradient(180deg, #82949d 0%, #6a7d86 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 52,
            height: 6,
            background: 'linear-gradient(180deg, #6f828b 0%, #5f727b 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 9,
            height: 7,
            background: 'repeating-linear-gradient(90deg, #c2d0d7 0 20px, #b2c2ca 20px 24px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 16,
            height: 45,
            background: 'repeating-linear-gradient(90deg, #95a8b1 0 14px, #7f939d 14px 17px, #95a8b1 17px 31px, #7f939d 31px 34px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 61,
            height: 8,
            background: 'repeating-linear-gradient(90deg, #6f828b 0 20px, #60727b 20px 24px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 74,
            bottom: 0,
            background: 'linear-gradient(180deg, #2d5868 0%, #2a5262 60%, #234a5a 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 74,
            bottom: 0,
            background: 'repeating-linear-gradient(0deg, rgba(178, 236, 227, 0.12) 0 1px, transparent 1px 8px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 74,
            bottom: 0,
            opacity: 0.7,
            background: 'repeating-linear-gradient(90deg, transparent 0 22px, rgba(137, 208, 202, 0.22) 22px 36px, transparent 36px 88px)',
          }}
        />
      </div>
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
    </div>
  )
}
