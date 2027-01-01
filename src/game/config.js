import Phaser from 'phaser'
import { GAME_HEIGHT, GAME_WIDTH } from './constants.js'
import { LegalScene } from './scenes/LegalScene.js'
import { RoomScene } from './scenes/RoomScene.js'

/**
 * Phaser 4.3.0 game configuration using responsive FIT scaling.
 */
export function createGameConfig(parent, store, commands) {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#fdf3e7',
    antialias: true,
    roundPixels: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    },
    input: {
      keyboard: true,
      mouse: true,
      touch: true,
    },
    scene: [RoomScene, LegalScene],
    // Scenes read it with this.registry.get('store')
    callbacks: {
      preBoot: (game) => game.registry.set({ store, commands }),
    },
  }
}
