import Phaser from 'phaser'
import { PET_CONFIG } from '../constants.js'
import { RoomBackground } from '../objects/RoomBackground.js'
import { RoomFurniture } from '../objects/RoomFurniture.js'
import { TobyPet } from '../objects/TobyPet.js'

/**
 * Main playable room scene for Barrio Peludito.
 * Sets up the cozy room backdrop, decorative furniture, Toby,
 * and keyboard controls (WASD + Arrows to move, SPACE to perform a trick).
 */
export class RoomScene extends Phaser.Scene {
  constructor() {
    super('RoomScene')
    this.roomBackground = null
    this.furniture = null
    this.toby = null
    this.cursors = null
    this.wasd = null
    this.spaceKey = null
  }

  create() {
    // Layered cozy room environment
    this.roomBackground = new RoomBackground(this)
    this.furniture = new RoomFurniture(this)

    // Cute interactive mascot
    this.toby = new TobyPet(this, PET_CONFIG.startX, PET_CONFIG.startY)

    // Friendly initial welcome greeting after entering the room
    this.time.delayedCall(650, () => {
      this.toby.triggerHappyState(1400)
      this.toby.showMessage('¡Hola! Soy Toby ♥')
    })

    // Keyboard controls: Arrows + WASD + Space
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    })
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

    // Prevent browser scrolling on Arrow/Space keys
    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.SPACE,
    ])
  }

  update(time, delta) {
    if (this.roomBackground) {
      this.roomBackground.update(time, delta)
    }

    if (!this.toby) return

    let moveX = 0
    let moveY = 0

    if (this.cursors.left.isDown || this.wasd.left.isDown) moveX -= 1
    if (this.cursors.right.isDown || this.wasd.right.isDown) moveX += 1
    if (this.cursors.up.isDown || this.wasd.up.isDown) moveY -= 1
    if (this.cursors.down.isDown || this.wasd.down.isDown) moveY += 1

    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.toby.performAction()
    }

    this.toby.update(delta, moveX, moveY)
  }
}
