import { Container, Sprite, Texture, TilingSprite } from 'pixi.js'
import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH } from '../config/world.config'

interface DriftBand {
  sprite: TilingSprite
  speed: number
  baseY: number
  amplitude: number
  wave: number
  phase: number
}

interface FlickerLight {
  sprite: Sprite
  baseAlpha: number
  flickerSpeed: number
  phase: number
}

interface Firefly {
  glow: Sprite
  core: Sprite
  baseX: number
  baseY: number
  radius: number
  speed: number
  phase: number
  twinkle: number
}

interface SmokePuff {
  sprite: Sprite
  baseX: number
  baseY: number
  drift: number
  speed: number
  phase: number
  life: number
}

interface Boat {
  sprite: Sprite
  anchorX: number
  anchorY: number
  driftWidth: number
  driftSpeed: number
  bob: number
  phase: number
}

const ART_W = 320
const ART_H = 150
const ART_SCALE_X = VIEWPORT_WIDTH / ART_W
const ART_SCALE_Y = VIEWPORT_HEIGHT / ART_H

function pxX(v: number) { return Math.round(v * ART_SCALE_X) }
function pxY(v: number) { return Math.round(v * ART_SCALE_Y) }

export class ParallaxSystem {
  private readonly root: Container
  private readonly generatedTextures: Texture[] = []

  private readonly clouds: DriftBand[] = []
  private readonly waterBands: DriftBand[] = []
  private readonly windowLights: FlickerLight[] = []
  private readonly fireflies: Firefly[] = []
  private readonly smoke: SmokePuff[] = []

  private boat?: Boat
  private elapsed = 0
  private destroyed = false

  constructor(backgroundLayer: Container) {
    this.root = backgroundLayer
    this.root.visible = false
    this.root.sortableChildren = true

    this.createBaseScene()
    this.createCloudBands()
    this.createWaterBands()
    this.createWindowLights()
    this.createBoat()
    this.createFireflies()
    this.createChimneySmoke()
  }

  update(dtSec: number, bass: number) {
    if (this.destroyed) return
    this.elapsed += dtSec

    const speedMul = 1 + bass * 0.35
    const t = this.elapsed

    for (const cloud of this.clouds) {
      cloud.sprite.tilePosition.x -= cloud.speed * speedMul * dtSec
      cloud.sprite.y = cloud.baseY + Math.sin(t * cloud.wave + cloud.phase) * cloud.amplitude
    }

    for (const water of this.waterBands) {
      water.sprite.tilePosition.x -= water.speed * speedMul * dtSec
      water.sprite.y = water.baseY + Math.sin(t * water.wave + water.phase) * water.amplitude
    }

    for (const light of this.windowLights) {
      const pulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * light.flickerSpeed + light.phase))
      light.sprite.alpha = light.baseAlpha * pulse
    }

    for (const fly of this.fireflies) {
      const orbit = t * fly.speed + fly.phase
      const x = fly.baseX + Math.cos(orbit) * fly.radius + Math.sin(orbit * 0.67) * (fly.radius * 0.5)
      const y = fly.baseY + Math.sin(orbit * 0.85) * (fly.radius * 0.7) + Math.cos(orbit * 0.52) * 4
      fly.glow.position.set(x, y)
      fly.core.position.set(x, y)

      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * fly.twinkle + fly.phase * 1.7))
      fly.glow.alpha = 0.08 + twinkle * 0.22
      fly.core.alpha = 0.2 + twinkle * 0.8
    }

    if (this.boat) {
      const bobT = t * this.boat.driftSpeed + this.boat.phase
      this.boat.sprite.x = this.boat.anchorX + Math.sin(bobT) * this.boat.driftWidth
      this.boat.sprite.y = this.boat.anchorY + Math.sin(bobT * 1.7) * this.boat.bob
      this.boat.sprite.rotation = Math.sin(bobT * 1.25) * 0.02
    }

    for (const puff of this.smoke) {
      puff.life += dtSec * puff.speed
      if (puff.life > 1) {
        puff.life -= 1
        puff.phase = Math.random() * Math.PI * 2
      }

      const rise = puff.life * 70
      const drift = Math.sin(t * 1.7 + puff.phase) * puff.drift
      puff.sprite.x = puff.baseX + drift
      puff.sprite.y = puff.baseY - rise
      puff.sprite.alpha = (1 - puff.life) * 0.24
      puff.sprite.scale.set(0.8 + puff.life * 1.2)
    }
  }

  show() {
    this.root.visible = true
  }

  hide() {
    this.root.visible = false
  }

  destroy() {
    if (this.destroyed) return
    this.destroyed = true

    for (const cloud of this.clouds) cloud.sprite.destroy()
    for (const water of this.waterBands) water.sprite.destroy()
    for (const light of this.windowLights) light.sprite.destroy()
    for (const fly of this.fireflies) {
      fly.glow.destroy()
      fly.core.destroy()
    }
    for (const puff of this.smoke) puff.sprite.destroy()
    this.boat?.sprite.destroy()
    this.boat = undefined

    for (const texture of this.generatedTextures) texture.destroy(true)
    this.generatedTextures.length = 0
  }

  private createBaseScene() {
    const tex = this.createTexture(ART_W, ART_H, (ctx) => {
      this.drawBaseScene(ctx)
    })
    const scene = new Sprite(tex)
    scene.width = VIEWPORT_WIDTH
    scene.height = VIEWPORT_HEIGHT
    scene.zIndex = 0
    this.root.addChild(scene)
  }

  private createCloudBands() {
    const cloudTex = this.createTexture(96, 32, (ctx) => {
      const fill = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c
        ctx.fillRect(x, y, w, h)
      }

      fill(0, 0, 96, 32, 'rgba(0,0,0,0)')
      fill(2, 12, 20, 6, '#9bbfdc')
      fill(12, 8, 24, 9, '#a9c8e6')
      fill(31, 12, 23, 7, '#8eafd1')
      fill(54, 9, 20, 8, '#9fbfe0')
      fill(70, 13, 22, 6, '#90b3d6')
    })

    const near = new TilingSprite({
      texture: cloudTex,
      width: VIEWPORT_WIDTH,
      height: pxY(26),
    })
    near.y = pxY(4)
    near.alpha = 0.22
    near.zIndex = 5
    this.root.addChild(near)
    this.clouds.push({
      sprite: near,
      speed: 10,
      baseY: near.y,
      amplitude: 3,
      wave: 0.5,
      phase: 0.2,
    })

    const far = new TilingSprite({
      texture: cloudTex,
      width: VIEWPORT_WIDTH,
      height: pxY(20),
    })
    far.y = pxY(16)
    far.alpha = 0.12
    far.tint = 0x8aaed0
    far.zIndex = 4
    this.root.addChild(far)
    this.clouds.push({
      sprite: far,
      speed: 6,
      baseY: far.y,
      amplitude: 2,
      wave: 0.35,
      phase: 1.4,
    })
  }

  private createWaterBands() {
    const waterTex = this.createTexture(96, 24, (ctx) => {
      const fill = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c
        ctx.fillRect(x, y, w, h)
      }

      fill(0, 0, 96, 24, '#244f5d')
      for (let y = 2; y < 24; y += 4) {
        fill((y * 7) % 24, y, 26, 1, '#2f5f7f')
        fill((y * 11) % 29, y + 1, 20, 1, '#3f739a')
      }
      fill(12, 4, 18, 1, '#8fbcdc')
      fill(44, 10, 15, 1, '#a6cfee')
      fill(70, 16, 16, 1, '#88b8db')
    })

    const bandA = new TilingSprite({
      texture: waterTex,
      width: VIEWPORT_WIDTH,
      height: pxY(20),
    })
    bandA.y = pxY(130)
    bandA.alpha = 0.48
    bandA.zIndex = 20
    this.root.addChild(bandA)
    this.waterBands.push({
      sprite: bandA,
      speed: 26,
      baseY: bandA.y,
      amplitude: 3,
      wave: 1.4,
      phase: 0.5,
    })

    const bandB = new TilingSprite({
      texture: waterTex,
      width: VIEWPORT_WIDTH,
      height: pxY(18),
    })
    bandB.y = pxY(136)
    bandB.alpha = 0.26
    bandB.tint = 0xb6d7f2
    bandB.zIndex = 21
    this.root.addChild(bandB)
    this.waterBands.push({
      sprite: bandB,
      speed: -18,
      baseY: bandB.y,
      amplitude: 2,
      wave: 1.8,
      phase: 1.1,
    })
  }

  private createWindowLights() {
    const lights = [
      { x: 65, y: 70, w: 22, h: 20, alpha: 0.42 },
      { x: 156, y: 69, w: 70, h: 22, alpha: 0.36 },
      { x: 278, y: 56, w: 8, h: 8, alpha: 0.3 },
      { x: 288, y: 56, w: 8, h: 8, alpha: 0.3 },
    ]

    for (const item of lights) {
      const sprite = new Sprite(Texture.WHITE)
      sprite.x = pxX(item.x)
      sprite.y = pxY(item.y)
      sprite.width = pxX(item.w)
      sprite.height = pxY(item.h)
      sprite.tint = 0xffcc7e
      sprite.alpha = item.alpha
      sprite.blendMode = 'add'
      sprite.zIndex = 13
      this.root.addChild(sprite)

      this.windowLights.push({
        sprite,
        baseAlpha: item.alpha,
        flickerSpeed: 2.8 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
      })
    }
  }

  private createBoat() {
    const boatTex = this.createTexture(56, 22, (ctx) => {
      const fill = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c
        ctx.fillRect(x, y, w, h)
      }

      fill(0, 0, 56, 22, 'rgba(0,0,0,0)')
      fill(7, 13, 42, 5, '#2e5f83')
      fill(10, 11, 38, 3, '#44769f')
      fill(14, 8, 20, 4, '#2e5d87')
      fill(15, 7, 18, 1, '#79accf')
      fill(10, 18, 38, 2, '#1d405d')
    })

    const boatSprite = new Sprite(boatTex)
    boatSprite.anchor.set(0.5)
    boatSprite.width = pxX(56)
    boatSprite.height = pxY(22)
    boatSprite.x = pxX(228)
    boatSprite.y = pxY(145)
    boatSprite.zIndex = 24
    this.root.addChild(boatSprite)

    this.boat = {
      sprite: boatSprite,
      anchorX: boatSprite.x,
      anchorY: boatSprite.y,
      driftWidth: 24,
      driftSpeed: 0.32,
      bob: 5,
      phase: 0.6,
    }
  }

  private createFireflies() {
    const glowTex = this.createGlowTexture(30)

    const spawn = (x: number, y: number, rangeX: number, rangeY: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const glow = new Sprite(glowTex)
        glow.anchor.set(0.5)
        glow.width = 8 + Math.random() * 9
        glow.height = glow.width
        glow.tint = 0xffefad
        glow.blendMode = 'add'

        const core = new Sprite(Texture.WHITE)
        core.anchor.set(0.5)
        core.width = 1.6 + Math.random() * 2.2
        core.height = core.width
        core.tint = 0xfffbe0
        core.blendMode = 'add'

        const baseX = x + (Math.random() - 0.5) * rangeX
        const baseY = y + (Math.random() - 0.5) * rangeY
        glow.position.set(baseX, baseY)
        core.position.set(baseX, baseY)
        glow.zIndex = 26
        core.zIndex = 27

        this.root.addChild(glow, core)
        this.fireflies.push({
          glow,
          core,
          baseX,
          baseY,
          radius: 3 + Math.random() * 12,
          speed: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          twinkle: 2 + Math.random() * 2.7,
        })
      }
    }

    spawn(pxX(72), pxY(74), pxX(54), pxY(38), 18)
    spawn(pxX(195), pxY(75), pxX(96), pxY(30), 16)
    spawn(pxX(160), pxY(108), pxX(250), pxY(32), 16)
  }

  private createChimneySmoke() {
    const smokeTex = this.createTexture(24, 24, (ctx) => {
      const fill = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c
        ctx.fillRect(x, y, w, h)
      }
      fill(0, 0, 24, 24, 'rgba(0,0,0,0)')
      fill(6, 6, 10, 10, 'rgba(168, 176, 196, 0.8)')
      fill(3, 10, 9, 8, 'rgba(140, 152, 174, 0.7)')
      fill(12, 9, 7, 7, 'rgba(182, 189, 206, 0.75)')
    })

    for (let i = 0; i < 8; i++) {
      const sprite = new Sprite(smokeTex)
      sprite.anchor.set(0.5)
      sprite.blendMode = 'screen'
      sprite.alpha = 0.14
      sprite.zIndex = 25

      const baseX = pxX(296) + (Math.random() - 0.5) * 16
      const baseY = pxY(62) + (Math.random() - 0.5) * 10
      sprite.position.set(baseX, baseY)
      this.root.addChild(sprite)

      this.smoke.push({
        sprite,
        baseX,
        baseY,
        drift: 9 + Math.random() * 7,
        speed: 0.35 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        life: Math.random(),
      })
    }
  }

  private createGlowTexture(size: number): Texture {
    return this.createTexture(size, size, (ctx) => {
      const r = size / 2
      const gradient = ctx.createRadialGradient(r, r, 0, r, r, r)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.4, 'rgba(255,255,255,0.55)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(r, r, r, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  private createTexture(
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ): Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return Texture.WHITE

    ctx.imageSmoothingEnabled = false
    draw(ctx)

    const texture = Texture.from(canvas)
    texture.source.scaleMode = 'nearest'
    this.generatedTextures.push(texture)
    return texture
  }

  private drawBaseScene(ctx: CanvasRenderingContext2D) {
    const fill = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c
      ctx.fillRect(x, y, w, h)
    }

    fill(0, 0, ART_W, ART_H, '#4f7f8b')
    fill(0, 0, ART_W, 12, '#5d8d98')
    fill(0, 12, ART_W, 18, '#557c88')
    fill(0, 30, ART_W, 26, '#4d6d77')
    fill(0, 56, ART_W, 30, '#3f5a64')
    fill(0, 86, ART_W, 18, '#4c666f')

    fill(0, 10, ART_W, 16, '#4b3a34')
    fill(0, 26, ART_W, 12, '#3f312d')

    for (let x = -6; x < ART_W + 32; x += 42) {
      const trunkW = (Math.floor((x + 6) / 42) % 2 === 0) ? 16 : 20
      fill(x, 0, trunkW, 96, '#4c3427')
      fill(x + 2, 0, 4, 96, '#6a4a36')
      fill(x + trunkW - 3, 0, 3, 96, '#34231b')
    }

    fill(0, 0, ART_W, 7, '#2f2320')
    fill(0, 7, ART_W, 4, '#3a2b26')

    fill(48, 14, 228, 52, '#793733')
    fill(50, 18, 224, 46, '#82403a')
    fill(52, 20, 220, 42, '#8b463f')

    for (let y = 20; y < 64; y += 8) {
      const offset = (y / 8) % 2 === 0 ? 0 : 10
      for (let x = 52 - offset; x < 272; x += 20) {
        fill(Math.max(52, x), y, 18, 6, '#8e4a42')
        fill(Math.max(52, x), y, 18, 1, '#9a554a')
      }
    }

    fill(58, 6, 200, 12, '#3a4b2d')
    fill(48, 10, 34, 18, '#314123')
    fill(96, 8, 32, 16, '#4a6038')
    fill(146, 9, 44, 14, '#3e542e')
    fill(204, 8, 38, 16, '#4a6038')
    fill(62, 17, 2, 18, '#4d5e36')
    fill(69, 15, 2, 14, '#586c3f')
    fill(75, 17, 2, 20, '#42542f')
    fill(90, 14, 2, 16, '#50633a')
    fill(101, 16, 2, 22, '#42542f')
    fill(156, 15, 2, 17, '#4d5e36')
    fill(166, 17, 2, 19, '#596c3f')
    fill(178, 16, 2, 15, '#42542f')
    fill(214, 14, 2, 20, '#4d5e36')
    fill(226, 16, 2, 18, '#596c3f')
    fill(238, 15, 2, 14, '#42542f')
    fill(61, 33, 6, 3, '#6f8850')
    fill(73, 36, 5, 3, '#5f7344')
    fill(98, 38, 6, 3, '#6b8350')
    fill(163, 35, 6, 3, '#6f8850')
    fill(211, 34, 6, 3, '#6a8150')
    fill(224, 36, 5, 3, '#5c7042')

    fill(74, 24, 18, 13, '#5e2f2d')
    fill(224, 24, 18, 13, '#5e2f2d')
    fill(76, 26, 14, 10, '#c4d7db')
    fill(226, 26, 14, 10, '#c4d7db')
    fill(81, 30, 1, 6, '#5e7077')
    fill(233, 30, 1, 6, '#5e7077')
    fill(76, 31, 14, 1, '#5e7077')
    fill(226, 31, 14, 1, '#5e7077')

    fill(40, 45, 238, 54, '#263d44')
    fill(40, 45, 238, 10, '#31515a')
    fill(40, 56, 238, 4, '#1d333b')
    fill(66, 52, 16, 5, '#2b424a')
    fill(86, 52, 32, 5, '#2f4b54')
    fill(154, 52, 74, 7, '#1e343c')
    fill(232, 52, 30, 5, '#2f4b54')
    fill(44, 45, 42, 5, '#364926')
    fill(90, 45, 34, 5, '#3e542e')
    fill(130, 45, 48, 5, '#42582f')
    fill(188, 45, 42, 5, '#3a4f2a')
    fill(236, 45, 34, 5, '#324524')
    fill(52, 50, 2, 16, '#4f6338')
    fill(58, 50, 2, 12, '#5b7041')
    fill(72, 50, 2, 15, '#465a32')
    fill(103, 50, 2, 14, '#51653a')
    fill(142, 50, 2, 18, '#4a5f34')
    fill(168, 50, 2, 15, '#587040')
    fill(207, 50, 2, 16, '#455930')
    fill(244, 50, 2, 13, '#53693b')
    fill(280, 54, 3, 20, '#465a31')
    fill(286, 54, 3, 14, '#587042')
    fill(48, 64, 7, 3, '#6f8850')
    fill(68, 65, 6, 3, '#5f7445')
    fill(101, 64, 6, 3, '#6a8250')
    fill(140, 68, 7, 3, '#5d7344')
    fill(167, 65, 6, 3, '#688050')
    fill(204, 66, 7, 3, '#5a6f41')
    fill(242, 63, 6, 3, '#67804d')
    fill(279, 74, 9, 3, '#5c7344')

    fill(52, 66, 48, 30, '#1f2f36')
    fill(106, 62, 30, 37, '#29414a')
    fill(142, 66, 92, 30, '#22343b')

    fill(58, 70, 36, 20, '#b7764f')
    fill(60, 72, 32, 16, '#ce8a56')
    fill(61, 73, 30, 14, '#dca062')
    fill(64, 76, 24, 1, '#ffe7ad')
    fill(64, 80, 24, 1, '#ffe7ad')
    fill(64, 84, 24, 1, '#ffe7ad')

    fill(110, 64, 22, 34, '#6b4d3d')
    fill(112, 66, 18, 30, '#775747')
    fill(116, 74, 10, 1, '#9c7a63')
    fill(112, 80, 18, 1, '#5f4335')

    fill(148, 69, 80, 22, '#c07e50')
    fill(150, 71, 76, 18, '#de995f')
    for (let shelf = 74; shelf <= 86; shelf += 5) fill(150, shelf, 76, 1, '#7e5135')
    fill(156, 77, 10, 5, '#f6d396')
    fill(172, 74, 16, 6, '#f4bc62')
    fill(192, 77, 20, 5, '#f0aa56')

    fill(278, 46, 24, 56, '#6f4736')
    for (let y = 50; y < 100; y += 8) {
      fill(280, y, 20, 6, '#875641')
      fill(280, y, 20, 1, '#9d664c')
    }
    fill(297, 32, 17, 20, '#8b8452')
    fill(300, 34, 14, 16, '#9d9661')
    fill(304, 36, 10, 12, '#7e774a')
    fill(308, 50, 8, 20, '#8c854f')
    fill(304, 68, 12, 4, '#7e7848')

    fill(0, 96, 256, 2, '#c6d2d8')
    fill(0, 98, 256, 12, '#728691')
    fill(0, 102, 256, 1, '#91a5ae')
    fill(0, 109, 256, 2, '#576a73')

    fill(256, 96, 8, 2, '#b9c6cc')
    fill(256, 98, 8, 18, '#667981')
    fill(252, 110, 4, 6, '#6d8088')
    fill(248, 112, 4, 4, '#60727a')
    fill(264, 106, 56, 10, '#5a6d77')
    fill(264, 109, 56, 2, '#465861')

    fill(0, 112, ART_W, 6, '#7b8d95')
    fill(0, 118, ART_W, 8, '#667881')
    fill(0, 126, ART_W, 6, '#566871')
    fill(0, 131, ART_W, 1, '#7f939c')

    for (let x = 14; x < 248; x += 38) {
      fill(x - 1, 95, 12, 3, '#d3dee2')
      fill(x, 98, 10, 14, '#8ea1aa')
      fill(x, 102, 10, 1, '#a7b8bf')
      fill(x, 112, 10, 2, '#6f8088')
      fill(x - 1, 114, 12, 2, '#5f7179')
      fill(x, 116, 10, 2, '#7a8c94')
    }

    for (let x = 8; x < ART_W; x += 20) fill(x, 124, 1, 8, '#4d5f68')
    for (let x = 16; x < ART_W; x += 32) fill(x, 118, 8, 1, '#8fa2aa')

    fill(128, 114, 3, 14, '#684730')
    fill(189, 114, 3, 14, '#684730')
    fill(132, 109, 56, 4, '#7b5237')
    fill(134, 110, 52, 2, '#9f734e')
    fill(129, 116, 62, 6, '#6f4a32')
    fill(132, 117, 56, 3, '#a47851')
    fill(134, 120, 52, 1, '#d2a278')
    fill(136, 122, 4, 8, '#5a3d29')
    fill(178, 122, 4, 8, '#5a3d29')
    fill(130, 130, 60, 2, '#3d2a1d')

    fill(0, 132, ART_W, 18, '#2d5868')
    fill(0, 133, ART_W, 2, '#3b6f81')
    fill(0, 145, ART_W, 5, '#234a5a')
    for (let x = 2; x < ART_W; x += 28) fill(x + ((x / 28) % 3), 139 + ((x / 14) % 2), 14, 1, '#89d0ca')
    for (let x = 9; x < ART_W; x += 36) fill(x, 143 + ((x / 12) % 2), 10, 1, '#b2ece3')
  }
}
