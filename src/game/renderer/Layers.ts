import { Application, Container } from 'pixi.js'

export interface GameLayers {
  background: Container  // static sky + hills
  midground:  Container  // distant water + boats silhouettes
  water:      Container  // animated water surface
  dock:       Container  // dock geometry (static)
  fx:         Container  // lures, fish, particles (top)
}

export function createLayers(app: Application): GameLayers {
  const layers = {
    background: new Container(),
    midground:  new Container(),
    water:      new Container(),
    dock:       new Container(),
    fx:         new Container(),
  }
  for (const layer of Object.values(layers)) {
    app.stage.addChild(layer)
  }
  return layers
}
