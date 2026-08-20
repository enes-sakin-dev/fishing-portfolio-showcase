import { create } from 'zustand'

export type ZoneId = 'about' | 'projects' | 'skills' | 'contact'
export type FishingState = 'idle' | 'catching' | 'caught'
export type GameState = 'menu' | 'playing'
export type BackgroundMode = 'shore' | 'pixel'

export interface GameStore {
  gameState: GameState
  modalOpen: boolean
  activeZone: ZoneId | null
  boardPage: number
  fishingState: FishingState
  selectedLure: number
  caughtZones: ZoneId[]
  menuIndex: number
  backgroundMode: BackgroundMode

  setGameState: (state: GameState) => void
  openModal: (zone: ZoneId) => void
  closeModal: () => void
  nextPage: (max: number) => void
  prevPage: () => void
  setFishingState: (s: FishingState) => void
  setSelectedLure: (i: number) => void
  addCaughtZone: (zone: ZoneId) => void
  setMenuIndex: (index: number) => void
  setBackgroundMode: (mode: BackgroundMode) => void
}

const initialBackgroundMode: BackgroundMode = Math.random() < 0.5 ? 'shore' : 'pixel'

export const useGameStore = create<GameStore>((set) => ({
  gameState:      'menu',
  modalOpen:       false,
  activeZone:      null,
  boardPage:       0,
  fishingState:    'idle',
  selectedLure:    0,
  caughtZones:     [],
  menuIndex:       0,
  backgroundMode:  initialBackgroundMode,

  setGameState: (state) => set({ gameState: state }),
  openModal:  (zone) => set({ activeZone: zone, modalOpen: true, boardPage: 0 }),
  closeModal: ()     => set({ modalOpen: false, boardPage: 0 }),
  nextPage: (max)    => set((s) => ({ boardPage: Math.min(s.boardPage + 1, max - 1) })),
  prevPage: ()       => set((s) => ({ boardPage: Math.max(s.boardPage - 1, 0) })),

  setFishingState: (s)    => set({ fishingState: s }),
  setSelectedLure: (i)    => set({ selectedLure: i }),
  addCaughtZone:   (zone) => set((s) => ({
    caughtZones: s.caughtZones.includes(zone) ? s.caughtZones : [...s.caughtZones, zone],
  })),
  setMenuIndex: (index) => set({ menuIndex: index }),
  setBackgroundMode: (mode) => set({ backgroundMode: mode }),
}))
