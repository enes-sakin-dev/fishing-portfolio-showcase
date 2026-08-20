import { Container, Graphics, Sprite, Texture, TilingSprite } from 'pixi.js'
import type { GameLayers } from '../renderer/Layers'
import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH } from '../config/world.config'

interface CloudParticle {
  sprite: Sprite
  speed: number
  baseY: number
  amplitude: number
  phase: number
  drift: number
}

interface GlintParticle {
  sprite: Sprite
  baseX: number
  baseY: number
  drift: number
  speed: number
  phase: number
  baseAlpha: number
}

interface FireflyParticle {
  glow: Sprite
  core: Sprite
  baseX: number
  baseY: number
  radius: number
  speed: number
  phase: number
  twinkleSpeed: number
}

export class WaterSystem {
  private readonly midgroundLayer: Container
  private readonly waterLayer: Container
  private readonly fxLayer: Container

  private readonly waterTop = Math.round(VIEWPORT_HEIGHT * 0.43)
  private readonly waterHeight = VIEWPORT_HEIGHT - this.waterTop

  private readonly waterMask: Graphics
  private readonly waveA: TilingSprite
  private readonly waveB: TilingSprite
  private readonly reflection: Sprite
  private readonly reflectionSweep: Sprite
  private readonly skyHalo: Sprite

  private readonly clouds: CloudParticle[] = []
  private readonly glints: GlintParticle[] = []
  private readonly fireflies: FireflyParticle[] = []

  private readonly waveTexture: Texture
  private readonly cloudTexture: Texture
  private readonly beamTexture: Texture
  private readonly glowTexture: Texture

  private sunX = VIEWPORT_WIDTH * 0.44
  private sunY = VIEWPORT_HEIGHT * 0.34
  private destroyed = false
  private lastElapsed = 0

  constructor(layers: GameLayers) {
    this.midgroundLayer = layers.midground
    this.waterLayer = layers.water
    this.fxLayer = layers.fx

    this.waveTexture = WaterSystem.createWaveTexture()
    this.cloudTexture = WaterSystem.createCloudTexture()
    this.beamTexture = WaterSystem.createBeamTexture()
    this.glowTexture = WaterSystem.createGlowTexture(160)

    this.waterMask = new Graphics()
    this.drawWaterMask()
    this.waterMask.alpha = 0
    this.waterLayer.addChild(this.waterMask)

    this.waveA = new TilingSprite({
      texture: this.waveTexture,
      width: VIEWPORT_WIDTH,
      height: this.waterHeight,
    })
    this.waveA.y = this.waterTop
    this.waveA.alpha = 0.22
    this.waveA.blendMode = 'screen'
    this.waveA.tileScale.set(1.15, 1.0)
    this.waveA.mask = this.waterMask
    this.waterLayer.addChild(this.waveA)

    this.waveB = new TilingSprite({
      texture: this.waveTexture,
      width: VIEWPORT_WIDTH,
      height: this.waterHeight,
    })
    this.waveB.y = this.waterTop
    this.waveB.alpha = 0.14
    this.waveB.blendMode = 'add'
    this.waveB.tileScale.set(1.65, 1.25)
    this.waveB.mask = this.waterMask
    this.waterLayer.addChild(this.waveB)

    this.reflection = new Sprite(this.beamTexture)
    this.reflection.anchor.set(0.5, 0)
    this.reflection.width = 300
    this.reflection.height = this.waterHeight + 30
    this.reflection.x = this.sunX
    this.reflection.y = this.waterTop - 10
    this.reflection.alpha = 0.2
    this.reflection.blendMode = 'add'
    this.reflection.mask = this.waterMask
    this.waterLayer.addChild(this.reflection)

    this.reflectionSweep = new Sprite(this.beamTexture)
    this.reflectionSweep.anchor.set(0.5, 0)
    this.reflectionSweep.width = 130
    this.reflectionSweep.height = this.waterHeight + 25
    this.reflectionSweep.x = this.sunX
    this.reflectionSweep.y = this.waterTop - 8
    this.reflectionSweep.alpha = 0.15
    this.reflectionSweep.blendMode = 'screen'
    this.reflectionSweep.mask = this.waterMask
    this.waterLayer.addChild(this.reflectionSweep)

    this.skyHalo = new Sprite(this.glowTexture)
    this.skyHalo.anchor.set(0.5)
    this.skyHalo.width = 430
    this.skyHalo.height = 230
    this.skyHalo.tint = 0xffda8a
    this.skyHalo.blendMode = 'screen'
    this.skyHalo.alpha = 0.16
    this.skyHalo.position.set(this.sunX, this.sunY)
    this.midgroundLayer.addChild(this.skyHalo)

    this.spawnClouds()
    this.spawnWaterGlints()
    this.spawnFireflies()
    this.detectSunFromBackground()
  }

  update(elapsed: number) {
    if (this.destroyed) return

    const dtMs = this.lastElapsed > 0 ? Math.min(60, Math.max(8, elapsed - this.lastElapsed)) : 16.67
    this.lastElapsed = elapsed
    const dt = dtMs / 1000
    const t = elapsed * 0.001

    this.waveA.tilePosition.x -= 32 * dt
    this.waveA.tilePosition.y = Math.sin(t * 0.7) * 6
    this.waveA.alpha = 0.2 + Math.sin(t * 1.25) * 0.045

    this.waveB.tilePosition.x += 21 * dt
    this.waveB.tilePosition.y = Math.cos(t * 0.48) * 8
    this.waveB.alpha = 0.13 + Math.sin(t * 1.7 + 1.2) * 0.04

    const reflectionSway = Math.sin(t * 0.65) * 24
    this.reflection.x = this.sunX + reflectionSway
    this.reflection.alpha = 0.17 + Math.sin(t * 2.2) * 0.055
    this.reflectionSweep.x = this.sunX + Math.sin(t * 1.45) * 88
    this.reflectionSweep.alpha = 0.08 + (0.5 + 0.5 * Math.sin(t * 3.4)) * 0.16

    this.skyHalo.x = this.sunX + Math.sin(t * 0.3) * 12
    this.skyHalo.y = this.sunY + Math.sin(t * 0.42) * 5
    this.skyHalo.alpha = 0.13 + Math.sin(t * 1.1 + 0.8) * 0.035

    for (const cloud of this.clouds) {
      cloud.sprite.x += cloud.speed * dt
      cloud.sprite.y = cloud.baseY + Math.sin(t * cloud.drift + cloud.phase) * cloud.amplitude

      if (cloud.sprite.x - cloud.sprite.width * 0.5 > VIEWPORT_WIDTH + 180) {
        cloud.sprite.x = -220 - Math.random() * 260
        cloud.baseY = 45 + Math.random() * 190
        cloud.speed = 8 + Math.random() * 16
        cloud.amplitude = 5 + Math.random() * 14
        cloud.phase = Math.random() * Math.PI * 2
      }
    }

    for (const glint of this.glints) {
      const wx = Math.sin(t * glint.speed + glint.phase)
      const wy = Math.cos(t * glint.speed * 0.8 + glint.phase)
      glint.sprite.x = glint.baseX + wx * glint.drift
      glint.sprite.y = glint.baseY + wy * 5
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.9 + glint.phase * 2.2))
      glint.sprite.alpha = glint.baseAlpha * twinkle
    }

    for (const bug of this.fireflies) {
      const orbit = t * bug.speed + bug.phase
      const x = bug.baseX + Math.cos(orbit) * bug.radius + Math.sin(orbit * 0.57) * (bug.radius * 0.42)
      const y = bug.baseY + Math.sin(orbit * 0.9) * (bug.radius * 0.8) + Math.cos(orbit * 0.31) * 7
      bug.glow.position.set(x, y)
      bug.core.position.set(x, y)

      const blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * bug.twinkleSpeed + bug.phase * 1.9))
      bug.glow.alpha = 0.07 + blink * 0.33
      bug.core.alpha = 0.25 + blink * 0.75
    }
  }

  destroy() {
    if (this.destroyed) return
    this.destroyed = true

    this.waveA.destroy()
    this.waveB.destroy()
    this.reflection.destroy()
    this.reflectionSweep.destroy()
    this.skyHalo.destroy()
    this.waterMask.destroy()

    for (const cloud of this.clouds) cloud.sprite.destroy()
    for (const glint of this.glints) glint.sprite.destroy()
    for (const firefly of this.fireflies) {
      firefly.glow.destroy()
      firefly.core.destroy()
    }

    this.waveTexture.destroy(true)
    this.cloudTexture.destroy(true)
    this.beamTexture.destroy(true)
    this.glowTexture.destroy(true)
  }

  private spawnClouds() {
    const count = 8

    for (let i = 0; i < count; i++) {
      const sprite = new Sprite(this.cloudTexture)
      const scale = 0.52 + Math.random() * 0.78
      sprite.anchor.set(0.5)
      sprite.scale.set(scale)
      sprite.x = -200 + Math.random() * (VIEWPORT_WIDTH + 420)
      sprite.y = 45 + Math.random() * 190
      sprite.alpha = 0.055 + Math.random() * 0.08
      sprite.tint = 0xffddc0
      sprite.blendMode = 'screen'
      this.midgroundLayer.addChild(sprite)

      this.clouds.push({
        sprite,
        speed: 8 + Math.random() * 16,
        baseY: sprite.y,
        amplitude: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        drift: 0.3 + Math.random() * 0.75,
      })
    }
  }

  private spawnWaterGlints() {
    const count = 36
    for (let i = 0; i < count; i++) {
      const sprite = new Sprite(this.glowTexture)
      sprite.anchor.set(0.5)
      const size = 9 + Math.random() * 25
      sprite.width = size
      sprite.height = size * (0.45 + Math.random() * 0.55)
      sprite.tint = 0xffdca0
      sprite.blendMode = 'add'
      sprite.alpha = 0.12 + Math.random() * 0.2
      sprite.mask = this.waterMask

      const baseX = 130 + Math.random() * (VIEWPORT_WIDTH - 180)
      const baseY = this.waterTop + 12 + Math.random() * (this.waterHeight - 20)
      sprite.position.set(baseX, baseY)
      this.waterLayer.addChild(sprite)

      this.glints.push({
        sprite,
        baseX,
        baseY,
        drift: 8 + Math.random() * 20,
        speed: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.12 + Math.random() * 0.22,
      })
    }
  }

  private spawnFireflies() {
    const count = 30
    for (let i = 0; i < count; i++) {
      const glow = new Sprite(this.glowTexture)
      glow.anchor.set(0.5)
      const glowSize = 14 + Math.random() * 20
      glow.width = glowSize
      glow.height = glowSize
      glow.tint = 0xfff1a8
      glow.blendMode = 'add'

      const core = new Sprite(Texture.WHITE)
      core.anchor.set(0.5)
      const coreSize = 1.6 + Math.random() * 2.7
      core.width = coreSize
      core.height = coreSize
      core.tint = 0xfff8cc
      core.blendMode = 'add'

      const cluster = Math.random()
      let baseX = 0
      let baseY = 0

      if (cluster < 0.68) {
        // Main dock cluster (left side after mirrored background)
        baseX = 40 + Math.random() * 360
        baseY = 330 + Math.random() * 250
      } else if (cluster < 0.9) {
        // Right dock posts / ropes
        baseX = VIEWPORT_WIDTH - 220 + Math.random() * 170
        baseY = 380 + Math.random() * 200
      } else {
        // A few near-water fireflies close to dock edge
        baseX = 430 + Math.random() * 210
        baseY = 320 + Math.random() * 170
      }

      glow.position.set(baseX, baseY)
      core.position.set(baseX, baseY)
      this.fxLayer.addChild(glow, core)

      this.fireflies.push({
        glow,
        core,
        baseX,
        baseY,
        radius: 6 + Math.random() * 17,
        speed: 0.8 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 2.2 + Math.random() * 2.4,
      })
    }
  }

  private drawWaterMask() {
    const horizonY = this.waterTop - 2
    const rightShelfY = VIEWPORT_HEIGHT * 0.867
    const rightNotchY = VIEWPORT_HEIGHT * 0.883
    const leftEdgeY = VIEWPORT_HEIGHT * 0.758

    this.waterMask.clear()
    this.waterMask
      .moveTo(0, horizonY)
      .lineTo(VIEWPORT_WIDTH, horizonY)
      .lineTo(VIEWPORT_WIDTH, rightShelfY)
      .lineTo(VIEWPORT_WIDTH * 0.93, rightNotchY)
      .lineTo(VIEWPORT_WIDTH * 0.875, VIEWPORT_HEIGHT)
      .lineTo(VIEWPORT_WIDTH * 0.44, VIEWPORT_HEIGHT)
      .lineTo(VIEWPORT_WIDTH * 0.395, VIEWPORT_HEIGHT * 0.933)
      .lineTo(VIEWPORT_WIDTH * 0.32, VIEWPORT_HEIGHT * 0.867)
      .lineTo(VIEWPORT_WIDTH * 0.22, VIEWPORT_HEIGHT * 0.808)
      .lineTo(0, leftEdgeY)
      .closePath()
      .fill({ color: 0xffffff })
  }

  private detectSunFromBackground() {
    const img = new Image()
    img.src = '/bg_shore.png'

    img.onload = () => {
      if (this.destroyed) return

      const scanWidth = 360
      const scanHeight = 220
      const canvas = document.createElement('canvas')
      canvas.width = scanWidth
      canvas.height = scanHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const sampledSourceHeight = Math.floor(img.height * 0.62)
      ctx.drawImage(img, 0, 0, img.width, sampledSourceHeight, 0, 0, scanWidth, scanHeight)
      const pixels = ctx.getImageData(0, 0, scanWidth, scanHeight).data

      let bestScore = Number.NEGATIVE_INFINITY
      let bestX = scanWidth * 0.5
      let bestY = scanHeight * 0.52

      for (let y = 0; y < scanHeight; y++) {
        for (let x = 0; x < scanWidth; x++) {
          const idx = (y * scanWidth + x) * 4
          const r = pixels[idx]
          const g = pixels[idx + 1]
          const b = pixels[idx + 2]
          const a = pixels[idx + 3]
          if (a < 16) continue

          const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
          const warmth = r * 0.62 + g * 0.33 - b * 0.18
          const horizonBias = 1 - Math.abs(y / scanHeight - 0.56)
          const score = luminance * 0.8 + warmth * 0.55 + horizonBias * 28

          if (score > bestScore) {
            bestScore = score
            bestX = x
            bestY = y
          }
        }
      }

      const normalizedX = bestX / (scanWidth - 1)
      const normalizedY = bestY / (scanHeight - 1)
      this.sunX = (1 - normalizedX) * VIEWPORT_WIDTH
      this.sunY = (0.1 + normalizedY * 0.55) * VIEWPORT_HEIGHT

      this.reflection.x = this.sunX
      this.reflectionSweep.x = this.sunX
      this.skyHalo.position.set(this.sunX, this.sunY)
    }
  }

  private static createWaveTexture(): Texture {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (!ctx) return Texture.WHITE

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let i = 0; i < 24; i++) {
      const baseY = 6 + i * 5 + Math.random() * 4
      const waveLen = 30 + Math.random() * 110
      const amp = 1 + Math.random() * 4
      const alpha = 0.08 + Math.random() * 0.2
      const warm = 205 + Math.floor(Math.random() * 45)
      const cool = 195 + Math.floor(Math.random() * 45)
      ctx.strokeStyle = `rgba(255, ${warm}, ${cool}, ${alpha.toFixed(3)})`
      ctx.lineWidth = 0.8 + Math.random() * 1.9
      ctx.beginPath()
      for (let x = 0; x <= canvas.width; x += 8) {
        const y = baseY + Math.sin((x / waveLen) * Math.PI * 2 + i * 0.6) * amp
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    for (let i = 0; i < 170; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const size = 0.7 + Math.random() * 1.8
      ctx.fillStyle = `rgba(255, 238, 210, ${(0.05 + Math.random() * 0.18).toFixed(3)})`
      ctx.fillRect(x, y, size, size * 0.7)
    }

    return Texture.from(canvas)
  }

  private static createCloudTexture(): Texture {
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    if (!ctx) return Texture.WHITE

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const puffs = [
      { x: 72, y: 86, r: 48, a: 0.42 },
      { x: 132, y: 70, r: 56, a: 0.5 },
      { x: 190, y: 86, r: 50, a: 0.42 },
      { x: 248, y: 94, r: 40, a: 0.33 },
    ]

    for (const puff of puffs) {
      const gradient = ctx.createRadialGradient(
        puff.x,
        puff.y,
        puff.r * 0.1,
        puff.x,
        puff.y,
        puff.r,
      )
      gradient.addColorStop(0, `rgba(255, 220, 185, ${puff.a.toFixed(3)})`)
      gradient.addColorStop(0.56, `rgba(255, 205, 170, ${(puff.a * 0.45).toFixed(3)})`)
      gradient.addColorStop(1, 'rgba(255, 200, 170, 0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2)
      ctx.fill()
    }

    return Texture.from(canvas)
  }

  private static createBeamTexture(): Texture {
    const canvas = document.createElement('canvas')
    canvas.width = 240
    canvas.height = 840
    const ctx = canvas.getContext('2d')
    if (!ctx) return Texture.WHITE

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const horizontal = ctx.createLinearGradient(0, 0, canvas.width, 0)
    horizontal.addColorStop(0, 'rgba(255, 245, 205, 0)')
    horizontal.addColorStop(0.46, 'rgba(255, 238, 195, 0.9)')
    horizontal.addColorStop(0.54, 'rgba(255, 238, 195, 0.9)')
    horizontal.addColorStop(1, 'rgba(255, 245, 205, 0)')
    ctx.fillStyle = horizontal
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.globalCompositeOperation = 'destination-in'
    const verticalFade = ctx.createLinearGradient(0, 0, 0, canvas.height)
    verticalFade.addColorStop(0, 'rgba(255,255,255,0.9)')
    verticalFade.addColorStop(0.22, 'rgba(255,255,255,0.72)')
    verticalFade.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = verticalFade
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.globalCompositeOperation = 'source-over'

    return Texture.from(canvas)
  }

  private static createGlowTexture(size: number): Texture {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return Texture.WHITE

    const r = size / 2
    const gradient = ctx.createRadialGradient(r, r, 0, r, r, r)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.28, 'rgba(255,255,255,0.72)')
    gradient.addColorStop(0.66, 'rgba(255,255,255,0.2)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(r, r, r, 0, Math.PI * 2)
    ctx.fill()

    return Texture.from(canvas)
  }
}
