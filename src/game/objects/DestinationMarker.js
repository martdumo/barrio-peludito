import { PALETTE } from '../constants.js'

/** Small pastel oval on the floor showing where Toby is heading. */
export class DestinationMarker {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene
    // Above rug and sunlight, below furniture and Toby
    this.gfx = scene.add.graphics().setDepth(10).setVisible(false)
    this.gfx.fillStyle(PALETTE.pink, 0.35).fillEllipse(0, 0, 44, 18)
    this.gfx.lineStyle(3, PALETTE.pinkDark, 0.9).strokeEllipse(0, 0, 44, 18)
    this.gfx.fillStyle(PALETTE.cream, 0.95).fillEllipse(0, 0, 12, 6)
  }

  show({ x, y }) {
    this.scene.tweens.killTweensOf(this.gfx)
    this.gfx.setPosition(x, y).setScale(1.4).setVisible(true)
    this.scene.tweens.add({ targets: this.gfx, scale: 1, duration: 180, ease: 'Back.easeOut' })
  }

  hide() {
    this.gfx.setVisible(false)
  }
}
