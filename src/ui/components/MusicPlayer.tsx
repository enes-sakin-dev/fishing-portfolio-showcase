import { useEffect, useRef, useState } from 'react'
import { audioManager } from '../../audio/audioManager'

const TRACKS = [
  { file: '/dream-protocol-fishing-village-moody-ambient-cello-111188.mp3', name: 'Fishing Village' },
  { file: '/thatlofishow-fishing-with-loops-323221.mp3',                    name: 'Fishing with Loops' },
  { file: '/the_mountain-lofi-lofi-music-496553.mp3',                      name: 'The Mountain' },
]

const INFO_TEXT = [
  { label: 'Pixabay Music', url: 'https://pixabay.com/music', note: 'Search "fishing" or "ocean ambient" · Free, no attribution needed' },
  { label: 'Kevin MacLeod / Incompetech', url: 'https://incompetech.com', note: '"Flowing Rocks", "Wallpaper" · Free with a credit line' },
]

function IconVolume() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  )
}

function IconMuted() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  )
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const [visible, setVisible] = useState(false)

  const loadTrack = (index: number, autoplay: boolean) => {
    const a = audioRef.current
    if (!a) return
    a.src = TRACKS[index].file
    a.load()
    if (autoplay) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    else setPlaying(false)
  }

  useEffect(() => {
    const audio = new Audio(TRACKS[0].file)
    audio.loop = false
    audio.volume = 0.45
    audioRef.current = audio
    audioManager.init(audio)

    audio.addEventListener('ended', () => {
      setTrackIndex((prev) => {
        const next = (prev + 1) % TRACKS.length
        loadTrack(next, true)
        return next
      })
    })

    const tryPlay = () => {
      audioManager.ensureContext()
      audio.play()
        .then(() => { setPlaying(true); setVisible(true) })
        .catch(() => {})
    }
    tryPlay()
    window.addEventListener('pointerdown', () => { tryPlay(); setVisible(true) }, { once: true })
    window.addEventListener('keydown',     () => { tryPlay(); setVisible(true) }, { once: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') setMuted((prev) => {
        const next = !prev
        if (audioRef.current) audioRef.current.muted = next
        return next
      })
    }
    window.addEventListener('keydown', onKey)

    return () => { audio.pause(); audio.src = ''; window.removeEventListener('keydown', onKey) }
  }, [])

  const togglePlay = () => {
    const a = audioRef.current
    if (!a) return
    if (playing) { a.pause(); setPlaying(false) }
    else { a.play().then(() => setPlaying(true)) }
  }

  const toggleMute = () => {
    const a = audioRef.current
    if (!a) return
    a.muted = !muted
    setMuted(!muted)
  }

  const nextTrack = () => {
    const next = (trackIndex + 1) % TRACKS.length
    setTrackIndex(next)
    loadTrack(next, playing)
  }

  if (!visible) return null

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      right: 20,
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: 8,
      fontFamily: 'Caveat, cursive',
    }}>
      {showInfo && (
        <div style={{
          background: 'rgba(10, 20, 40, 0.92)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 12,
          padding: '14px 16px',
          maxWidth: 280,
          backdropFilter: 'blur(10px)',
          color: '#c8dff0',
          fontSize: 15,
          lineHeight: 1.6,
        }}>
          <div style={{ color: '#fff', fontSize: 17, marginBottom: 10 }}>Free music sources</div>
          {INFO_TEXT.map((src) => (
            <div key={src.label} style={{ marginBottom: 10 }}>
              <a href={src.url} target="_blank" rel="noopener noreferrer"
                style={{ color: '#7ec8e3', textDecoration: 'none', fontSize: 16 }}>
                {src.label} ↗
              </a>
              <div style={{ color: '#8aa8c0', fontSize: 14, marginTop: 2 }}>{src.note}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'rgba(10, 20, 40, 0.78)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 999,
        padding: '6px 14px',
        backdropFilter: 'blur(12px)',
        color: '#e0eef8',
        fontSize: 17,
        userSelect: 'none',
      }}>
        <span style={{ opacity: 0.6, fontSize: 13 }}>♪</span>
        <span style={{ whiteSpace: 'nowrap', marginRight: 4, fontSize: 16 }}>
          {TRACKS[trackIndex].name}
        </span>

        <Btn title={playing ? 'Pause' : 'Play'} onClick={togglePlay}>
          {playing ? '⏸' : '▶'}
        </Btn>

        <Btn title="Next track" onClick={nextTrack}>⏭</Btn>

        <Btn title={muted ? 'Unmute' : 'Mute'} onClick={toggleMute}>
          {muted ? <IconMuted /> : <IconVolume />}
        </Btn>

        <Btn title="Download track" as="a" href={TRACKS[trackIndex].file} download>⬇</Btn>

        <Btn title="Music sources" onClick={() => setShowInfo((v) => !v)} active={showInfo}>ⓘ</Btn>
      </div>
    </div>
  )
}

function Btn({ children, onClick, title, active, as: Tag = 'button', ...rest }: {
  children: React.ReactNode
  onClick?: () => void
  title?: string
  active?: boolean
  as?: 'button' | 'a'
  href?: string
  download?: boolean | string
}) {
  return (
    <Tag
      title={title}
      onClick={onClick}
      {...rest}
      style={{
        background: active ? 'rgba(255,255,255,0.18)' : 'none',
        border: 'none',
        cursor: 'pointer',
        color: '#e0eef8',
        fontSize: 17,
        padding: '2px 5px',
        borderRadius: 6,
        lineHeight: 1,
        textDecoration: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        transition: 'background 0.15s',
      }}
    >
      {children}
    </Tag>
  )
}
