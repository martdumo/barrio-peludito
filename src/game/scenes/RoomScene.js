import Phaser from 'phaser'
import { applyCare } from '../../state/needs.js'
import { CareController } from '../care/CareController.js'
import { findPath, isFloorPoint } from '../navigation/walkArea.js'
import { DestinationMarker } from '../objects/DestinationMarker.js'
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
    this.store = null
    this.care = null
    this.cursors = null
    this.wasd = null
    this.spaceKey = null
    this.marker = null
    this.moveKeys = []
  }

  create() {
    // Layered cozy room environment
    this.roomBackground = new RoomBackground(this)
    this.furniture = new RoomFurniture(this)

    // Cute interactive mascot, where the saved game left him
    this.store = this.registry.get('store')
    const { pet } = this.store.getState()
    this.toby = new TobyPet(this, pet.position.x, pet.position.y, pet.name)

    // Friendly initial welcome greeting after entering the room
    this.time.delayedCall(650, () => {
      this.toby.triggerHappyState(1400)
      this.toby.showMessage(`¡Hola! Soy ${this.toby.name} ♥`)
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

    this.moveKeys = [this.cursors, this.wasd].flatMap((k) => [k.up, k.down, k.left, k.right])

    // Click / tap on the floor to walk there
    this.marker = new DestinationMarker(this)
    this.input.on('pointerdown', this.onPointerDown, this)

    // Prevent browser scrolling on Arrow/Space keys
    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.SPACE,
    ])

    this.care = new CareController(this, this.toby, this.store)
    this.connectStore()
  }

  connectStore() {
    this.toby.hitArea.on('pointerdown', () => {
      if (this.care.isSleeping) this.care.cancel() // touching him wakes him up
      this.countStat('petClicks', 'pet')
    })

    // Care buttons in the HTML HUD
    const commands = this.registry.get('commands')
    const onCare = (event) => this.care.start(event.detail)
    commands.addEventListener('care', onCare)

    const onPlay = () => this.openMinigame()
    commands.addEventListener('play', onPlay)
    const onWake = () => {
      // Keys released while sleeping never sent their keyup to this scene
      this.input.keyboard.resetKeys()
      commands.dispatchEvent(new CustomEvent('mode', { detail: 'room' }))
    }
    this.events.on('wake', onWake)

    const unsubscribe = this.store.subscribe((state, reason) => {
      if (reason === 'change' || reason === 'status') return
      // The whole game was replaced: import, new game or another tab
      this.care.cancel()
      this.marker.hide()
      this.toby.placeAt(state.pet.position)
      this.toby.setName(state.pet.name)
    })
    const removeHook = this.store.onBeforeFlush(() => this.savePetPosition())
    const release = () => {
      unsubscribe()
      removeHook()
      commands.removeEventListener('care', onCare)
      commands.removeEventListener('play', onPlay)
      this.events.off('wake', onWake)
    }
    this.events.once('shutdown', release)
    this.events.once('destroy', release)
  }

  /** The room sleeps (keeping every object and listener) while the minigame runs. */
  openMinigame() {
    if (!this.scene.isActive()) return
    this.care.cancel()
    this.toby.stopWalking()
    this.marker.hide()
    this.savePetPosition()
    this.registry.get('commands').dispatchEvent(new CustomEvent('mode', { detail: 'minigame' }))
    // Always pass data: Phaser reuses the previous launch data when it is omitted
    this.scene.launch('LegalScene', { autostart: false })
    this.scene.sleep()
  }

  countStat(name, effect) {
    this.store.update((save) => {
      save.progress.stats[name] += 1
      applyCare(save.pet, effect)
    })
  }

  savePetPosition() {
    const position = { x: Math.round(this.toby.x), y: Math.round(this.toby.y) }
    this.store.update((save) => {
      save.pet.position = position
    })
  }

  onPointerDown(pointer, currentlyOver) {
    // Interactive objects under the pointer (Toby) take priority over the floor
    if (!pointer.leftButtonDown() || currentlyOver.length > 0) return

    const point = { x: pointer.worldX, y: pointer.worldY }
    if (!isFloorPoint(point)) return

    this.care.cancel()
    const path = findPath(this.toby, point)
    this.toby.followPath(path)
    this.marker.show(path[path.length - 1])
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
      this.care.cancel()
      if (!this.toby.isActing) {
        this.toby.performAction()
        this.countStat('tricks', 'trick')
      }
    }

    // Any movement key hands control back to the keyboard
    if (this.moveKeys.some((key) => key.isDown)) {
      this.care.cancel()
      this.toby.stopWalking()
    }

    const wasMoving = this.toby.isMoving
    this.toby.update(delta, moveX, moveY)
    // Save once when Toby stops, never on every frame
    if (wasMoving && !this.toby.isMoving) this.savePetPosition()

    this.care.update(delta)

    if (!this.toby.isAutoWalking) this.marker.hide()
  }
}
