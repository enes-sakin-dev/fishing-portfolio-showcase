import type { GameLayers } from '../renderer/Layers'
import { WaterSystem } from './WaterSystem'
import { ParallaxSystem } from './ParallaxSystem'

export interface SceneAssets {
  water: WaterSystem
  parallax: ParallaxSystem
}

export const SceneBuilder = {
  build(layers: GameLayers): SceneAssets {
    const water    = new WaterSystem(layers)
    const parallax = new ParallaxSystem(layers.background)
    return { water, parallax }
  },
}
