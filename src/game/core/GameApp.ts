import { Application, Ticker, Container, Text, TextStyle } from 'pixi.js'
import { createLayers } from '../renderer/Layers'
import { InputSystem } from '../systems/InputSystem'
import { SceneBuilder } from '../world/SceneBuilder'
import { useGameStore } from '../../store/gameStore'
import { audioManager } from '../../audio/audioManager'

const MENU_START_X = 60
const MENU_START_Y = 80
const ITEM_SPACING = 58
const FONT_SIZE = 78
const NORMAL_SCALE = 0.52
const FOCUSED_SCALE = 1.0
const NORMAL_ALPHA = 0.35
const FOCUSED_ALPHA = 1.0
const LERP = 0.13

export class GameApp {
  private app: Application
  private ticker!: Ticker
  private elapsed = 0
  private layers?: ReturnType<typeof createLayers>
  private sceneAssets?: ReturnType<typeof SceneBuilder.build>
  private menuContainer?: Container
  private menuTexts: Text[] = []
  private currentScales: number[] = []
  private currentAlphas: number[] = []

  constructor(app: Application) {
    this.app = app
  }

  async init() {
    InputSystem.init()
    await document.fonts.load('700 78px Caveat')
    await document.fonts.ready
    this.layers = createLayers(this.app)
    this.sceneAssets = SceneBuilder.build(this.layers)

    this.ticker = new Ticker()
    this.ticker.add((ticker) => {
      this.elapsed += ticker.elapsedMS
      const dtSec = Math.min(ticker.elapsedMS, 100) / 1000

      // Audio tick — results cached in audioManager.last for GameCanvas to read
      const { bass } = audioManager.tick()

      const state = useGameStore.getState()
      const pixel = state.backgroundMode === 'pixel'

      // Toggle shore layers
      if (this.layers) {
        this.layers.midground.visible = !pixel
        this.layers.water.visible     = !pixel
        this.layers.fx.visible        = !pixel
      }

      // Update systems
      if (!pixel) this.sceneAssets?.water.update(this.elapsed)
      if (pixel)  this.sceneAssets?.parallax.update(dtSec, bass)

      // Show/hide parallax
      if (pixel) this.sceneAssets?.parallax.show()
      else       this.sceneAssets?.parallax.hide()

      if (state.gameState === 'menu') {
        this.ensureMenu()
        this.handleMenuInput()
        this.animateMenu()
      } else {
        if (InputSystem.justPressed('Escape')) {
          useGameStore.getState().closeModal()
          useGameStore.getState().setGameState('menu')
          if (this.menuContainer) this.menuContainer.visible = true
        }
      }
      InputSystem.update()
    })
    this.ticker.start()
  }

  private ensureMenu() {
    if (this.menuContainer) return
    this.menuContainer = new Container()
    this.app.stage.addChild(this.menuContainer)

    const zones: ('about' | 'projects' | 'skills' | 'contact')[] = ['about', 'projects', 'skills', 'contact']
    const focusedIndex = useGameStore.getState().menuIndex

    zones.forEach((zone, index) => {
      const focused = index === focusedIndex
      const text = new Text({
        text: zone,
        style: new TextStyle({
          fontFamily: 'Caveat',
          fontWeight: '700',
          fontSize: FONT_SIZE,
          fill: 0xffffff,
          dropShadow: { color: 0x001a33, blur: 8, distance: 3, alpha: 0.7 },
        }),
      })
      text.anchor.set(0, 0.5)
      text.x = MENU_START_X
      text.y = MENU_START_Y + index * ITEM_SPACING
      text.eventMode = 'static'
      text.cursor = 'pointer'
      text.on('mouseover', () => useGameStore.getState().setMenuIndex(index))
      text.on('click', () => {
        const zones2: ('about' | 'projects' | 'skills' | 'contact')[] = ['about', 'projects', 'skills', 'contact']
        useGameStore.getState().openModal(zones2[index])
        useGameStore.getState().setGameState('playing')
      })

      const initScale = focused ? FOCUSED_SCALE : NORMAL_SCALE
      const initAlpha = focused ? FOCUSED_ALPHA : NORMAL_ALPHA
      text.scale.set(initScale)
      text.alpha = initAlpha

      this.currentScales.push(initScale)
      this.currentAlphas.push(initAlpha)

      this.menuContainer!.addChild(text)
      this.menuTexts.push(text)
    })
  }

  private handleMenuInput() {
    const store = useGameStore.getState()
    if (InputSystem.justPressed('ArrowDown')) {
      store.setMenuIndex((store.menuIndex + 1) % 4)
    } else if (InputSystem.justPressed('ArrowUp')) {
      store.setMenuIndex((store.menuIndex - 1 + 4) % 4)
    } else if (InputSystem.justPressed('Enter') || InputSystem.justPressed('Space')) {
      const zones: ('about' | 'projects' | 'skills' | 'contact')[] = ['about', 'projects', 'skills', 'contact']
      store.openModal(zones[store.menuIndex])
      store.setGameState('playing')
    }
  }

  private animateMenu() {
    const focusedIndex = useGameStore.getState().menuIndex
    this.menuTexts.forEach((text, i) => {
      const targetScale = i === focusedIndex ? FOCUSED_SCALE : NORMAL_SCALE
      const targetAlpha = i === focusedIndex ? FOCUSED_ALPHA : NORMAL_ALPHA

      this.currentScales[i] += (targetScale - this.currentScales[i]) * LERP
      this.currentAlphas[i] += (targetAlpha - this.currentAlphas[i]) * LERP

      text.scale.set(this.currentScales[i])
      text.alpha = this.currentAlphas[i]
    })
  }

  destroy() {
    this.ticker?.stop()
    this.ticker?.destroy()
    this.sceneAssets?.water.destroy()
    this.sceneAssets?.parallax.destroy()
    InputSystem.destroy()
    this.app.destroy()
  }
}
