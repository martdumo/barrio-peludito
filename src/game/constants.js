/**
 * Shared constants for Barrio Peludito's first playable room.
 */
export const GAME_WIDTH = 1280
export const GAME_HEIGHT = 720

export const INITIAL_COINS = 100
export const PET_NAME = 'Toby'

/**
 * Room vertical zoning (logical 1280x720 coordinates).
 */
export const ROOM_LAYOUT = {
  ceilingHeight: 68,
  sideWallWidth: 58,
  wainscotTop: 344,
  floorTop: 428,
}

/**
 * Safe walkable area for Toby so he stays fully inside the room,
 * on the floor in front of back-wall furniture, and clear of the edges.
 */
export const WALK_BOUNDS = {
  minX: 118,
  maxX: 1162,
  minY: 492,
  maxY: 642,
}

export const PET_CONFIG = {
  startX: 640,
  startY: 562,
  speed: 255,
  actingSpeedFactor: 0.65,
  verticalSpeedRatio: 0.78,
  hitRadius: 72,
}

export const PET_MESSAGES = [
  '¡Guau! ¡Qué lindo día!',
  '¡Me encanta mi habitación!',
  '¿Jugamos un ratito?',
  '¡Gracias por el cariño!',
  '¡Esta alfombra es súper suave!',
  '¡Holi! Qué bueno verte.',
]

/**
 * Warm pastel 2000s cartoon palette with soft cocoa outlines.
 */
export const PALETTE = {
  outline: 0x6f4e37,
  outlineSoft: 0x8f6b50,
  shadow: 0x6d4a36,

  // Ceiling & walls
  ceiling: 0xfff8ef,
  ceilingTrim: 0xf1dfd0,
  wallBase: 0xfff1dc,
  wallStripe: 0xfce5c8,
  wallSide: 0xf3dcc2,
  wallSideShade: 0xe6c7a8,
  wainscot: 0xdff0e3,
  wainscotLine: 0xc5decb,
  dadoRail: 0xfffbf4,
  baseboard: 0xfff6ea,
  baseboardShade: 0xe9d4be,

  // Floor
  floorBase: 0xecc391,
  floorPlankAlt: 0xe5b780,
  floorPlankLight: 0xf2cfa0,
  floorSeam: 0xc9925a,
  sunlight: 0xfff4c2,

  // Window & sky
  skyTop: 0x9cd8fa,
  skyBottom: 0xd8f1ff,
  hillBack: 0xaee2b4,
  hillFront: 0x94d49d,
  sun: 0xffe478,
  sunHalo: 0xfff3b8,
  curtain: 0xffc7d4,
  curtainShade: 0xf2a6b8,
  curtainDot: 0xfff0f4,

  // Accents
  lavender: 0xd9ccf5,
  lavenderDark: 0xbba8e8,
  peach: 0xffc8a8,
  peachDark: 0xf2a47c,
  mint: 0xc7ead6,
  mintDark: 0x9ed3b5,
  butter: 0xffebb0,
  sky: 0xbce3fa,
  skyDark: 0x88c5eb,
  pink: 0xffb8cc,
  pinkDark: 0xf08ca9,
  cream: 0xfff9f0,
  wood: 0xd49b6a,
  woodLight: 0xe4b587,
  woodDark: 0xb47c4e,
  terracotta: 0xe29273,
  terracottaShade: 0xc87456,
  leafDark: 0x6cb87e,
  leafMid: 0x83cc92,
  leafLight: 0xa5e0ac,

  // Toby
  furCream: 0xfff5e4,
  furCreamShade: 0xf3e1c6,
  furCaramel: 0xe3a76f,
  furCaramelDark: 0xc9884f,
  cheek: 0xffb3c1,
  tongue: 0xff8ea6,
  collar: 0x7fc4eb,
  collarDark: 0x5aa4cf,
  bellGold: 0xffd766,
  bellShade: 0xe5b23b,
  eyeDark: 0x4b3326,
}
