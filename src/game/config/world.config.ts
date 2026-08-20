export const VIEWPORT_WIDTH  = 1280
export const VIEWPORT_HEIGHT = 600

// ─── Sunset palette ────────────────────────────────────────────────────────────
export const PALETTE = {
  // Sky gradient bands (top → horizon)
  SKY_TOP:      0x3a2060,   // deep violet
  SKY_MID:      0x7a3880,   // warm purple
  SKY_HORIZON:  0xd0607a,   // rose
  SKY_GLOW:     0xf09040,   // orange glow near sun
  SKY_LOW:      0xf8c060,   // warm yellow near water

  // Sun
  SUN:          0xffe080,
  SUN_HALO:     0xf8a030,

  // Clouds
  CLOUD_LIT:    0xffd0a0,
  CLOUD_MID:    0xe8a070,
  CLOUD_DARK:   0xb06070,

  // Hills / silhouette
  HILL_FAR:     0x4a2858,
  HILL_MID:     0x3a2048,
  HILL_NEAR:    0x2a1838,
  TREE:         0x1e1030,

  // Water
  WATER_DEEP:   0x1a2840,
  WATER_MID:    0x2a4060,
  WATER_SURF:   0x3a6080,
  WATER_BRIGHT: 0x80c8e0,
  WATER_FOAM:   0xc0e8f8,
  WATER_SUN:    0xf8d080,   // sun reflection strip

  // Dock
  DOCK_PLANK:   0x8b5e3c,
  DOCK_PLANK_LT:0xb07848,
  DOCK_PLANK_DK:0x5c3820,
  DOCK_POST:    0x4a2e18,
  DOCK_ROPE:    0xc8a060,
}

// ─── Scene layout ──────────────────────────────────────────────────────────────
// Reversed from reference image: dock on LEFT, open water stretching RIGHT.
// Sun sets on the RIGHT horizon.

export const WATER_Y        = 370   // water surface Y
export const HORIZON_Y      = 310   // where sky meets water
export const WATER_TOP_Y    = 265   // top of visible blue water (just below sky/horizon)
export const WATER_BOTTOM_Y = 490   // bottom of visible blue water (dock foreground starts)

// Dock occupies left side, in foreground
export const DOCK_LEFT_X    = 0
export const DOCK_WIDTH     = 320
export const DOCK_Y         = WATER_Y + 30   // dock surface Y (below water horizon)
export const DOCK_NEAR_Y    = VIEWPORT_HEIGHT // bottom of screen (perspective)

// Fishing lures — spread across open water (right side)
export const LURE_ZONE_IDS  = ['about', 'projects', 'skills', 'contact'] as const
export const LURE_LABELS    = ['About', 'Projects', 'Skills', 'Contact']
export const LURE_POSITIONS = [
  { x: 480,  y: 440 },
  { x: 680,  y: 455 },
  { x: 880,  y: 445 },
  { x: 1060, y: 458 },
]

// Rod tip — casts from dock right edge toward open water
export const ROD_TIP_X = 310
export const ROD_TIP_Y = 340
