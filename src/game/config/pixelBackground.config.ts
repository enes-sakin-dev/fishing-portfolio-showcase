export interface PixelLayerConfig {
  src: string
  scrollSpeed: number  // px/sec at base tempo — deeper layers = lower value
  pixelScale: number   // e.g. 4 → 1 pixel in art = 4 pixels on screen
  anchorY: number      // 0 = pin to top, 1 = pin to bottom
  fallbackColor: number
}

export const PIXEL_LAYERS: PixelLayerConfig[] = [
  { src: '/layers/sky.png',        scrollSpeed: 8,   pixelScale: 4, anchorY: 0, fallbackColor: 0x2a1a4a },
  { src: '/layers/far_bg.png',     scrollSpeed: 20,  pixelScale: 4, anchorY: 1, fallbackColor: 0x1e1438 },
  { src: '/layers/mid_bg.png',     scrollSpeed: 45,  pixelScale: 4, anchorY: 1, fallbackColor: 0x18102e },
  { src: '/layers/ground.png',     scrollSpeed: 80,  pixelScale: 4, anchorY: 1, fallbackColor: 0x12102a },
  { src: '/layers/foreground.png', scrollSpeed: 130, pixelScale: 4, anchorY: 1, fallbackColor: 0x0e0c20 },
]
