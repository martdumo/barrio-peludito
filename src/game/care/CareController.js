/**
 * Runs one care at a time: walk to the spot, animate, then apply the effect.
 * Everything is driven by update(), so cancelling never leaves timers behind.
 */
import { FULL_NEED, LOW_NEED, applyCare, lowestNeed } from '../../state/needs.js'
import { PALETTE } from '../constants.js'
import { findPath } from '../navigation/walkArea.js'

// x/y: where Toby stands. zone: clickable rectangle over the furniture (center and size)
const CARES = {
  feed: {
    need: 'hunger', x: 845, y: 492, facing: 1, duration: 2200,
    zone: [929, 458, 120, 48],
    full: '¡Estoy llenito!', start: '¡Ñam, ñam!', done: '¡Qué rico, gracias!',
  },
  bath: {
    need: 'hygiene', duration: 2600,
    full: '¡Ya estoy limpito!', start: '¡Burbujas!', done: '¡Quedé reluciente!',
  },
  play: {
    need: 'fun', x: 496, y: 492, facing: -1, duration: 2600,
    zone: [426, 452, 92, 62],
    full: 'Ahora no, ¡jugué un montón!', start: '¡La pelota!', done: '¡Qué divertido!',
  },
  sleep: {
    need: 'energy', x: 258, y: 492, facing: 1, bedY: 470,
    zone: [258, 447, 224, 86],
    full: 'No tengo sueño.', start: 'Zzz…', done: '¡Descansé re bien!',
  },
}
const NAP_STEP_MS = 2000
const REMINDER_MS = 30000
const REMINDERS = {
  hunger: 'Tengo hambre…',
  hygiene: 'Necesito un baño…',
  fun: 'Me aburro… ¿jugamos?',
  energy: 'Tengo sueñito…',
}

export class CareController {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene, toby, store) {
    this.scene = scene
    this.toby = toby
    this.store = store
    this.active = null
    this.reminderIn = 8000
    this.ball = null

    for (const [name, care] of Object.entries(CARES)) {
      if (!care.zone) continue
      scene.add
        .zone(...care.zone)
        .setDepth(11) // under Toby, so clicking him still wins
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', (pointer) => {
          if (pointer.leftButtonDown()) this.start(name)
        })
    }
  }

  get needs() {
    return this.store.getState().pet.needs
  }

  get isSleeping() {
    return this.active?.name === 'sleep'
  }

  start(name) {
    if (this.active?.name === name) return
    this.cancel()
    const care = CARES[name]
    if (this.needs[care.need] >= FULL_NEED) {
      this.toby.showMessage(care.full)
      return
    }
    this.active = { name, care, doing: false, time: 0, nextEffect: 0, nextNap: NAP_STEP_MS }
    if (care.x === undefined) this.toby.stopWalking()
    else this.toby.followPath(findPath(this.toby, care))
  }

  /** Stops the current care. Only naps keep what was already recovered. */
  cancel() {
    if (!this.active) return
    const { care, doing, name } = this.active
    this.active = null
    this.toby.stopWalking()
    this.toby.bodyRoot.x = 0
    this.ball?.destroy()
    this.ball = null
    if (name === 'sleep' && doing) {
      this.toby.setSleeping(false)
      this.toby.placeAt({ x: this.toby.x, y: care.y })
    }
  }

  update(delta) {
    this.toby.setDirty(this.needs.hygiene < LOW_NEED)
    if (!this.active) {
      this.remind(delta)
      return
    }
    if (!this.active.doing) {
      if (this.toby.isAutoWalking || this.toby.isActing) return
      this.begin()
    }
    this.animate(delta)
  }

  begin() {
    const { name, care } = this.active
    this.active.doing = true
    if (care.facing) this.toby.facing = care.facing
    if (name === 'sleep') {
      this.toby.placeAt({ x: care.x, y: care.bedY }) // hop onto the bed
      this.toby.setSleeping(true)
    }
    if (name === 'play') this.ball = this.createBall()
    this.toby.showMessage(care.start)
  }

  /** Runs after toby.update(), so these offsets override the idle pose for this frame. */
  animate(delta) {
    const active = this.active
    const { name, care } = active
    const toby = this.toby
    active.time += delta
    const t = active.time
    const emit = t >= active.nextEffect

    if (name === 'feed') {
      toby.headPivot.y += Math.abs(Math.sin(t / 110)) * 12
      if (emit) this.particle(toby.x + 40, toby.y - 30, PALETTE.woodDark, 3, 22, 450)
    } else if (name === 'bath') {
      toby.bodyRoot.x = Math.sin(t / 60) * 3
      if (emit) {
        const x = toby.x + (Math.random() - 0.5) * 100
        this.particle(x, toby.y - Math.random() * 100, 0xffffff, 6 + Math.random() * 8, -40, 900)
      }
    } else if (name === 'play') {
      const bounce = Math.abs(Math.sin(t / 220))
      this.ball.setPosition(toby.x + toby.facing * 68, toby.y - 12 - bounce * 70)
      this.ball.rotation += delta / 150
      toby.bodyRoot.y -= (1 - bounce) * 18
    } else {
      toby.bodyRoot.scaleY = 0.84 + Math.sin(t / 500) * 0.025
      toby.headPivot.setRotation(0.22)
      if (emit) this.zzz()
    }
    if (emit) active.nextEffect = t + (name === 'sleep' ? 800 : name === 'bath' ? 90 : 300)

    if (name === 'sleep') {
      if (t < active.nextNap) return
      active.nextNap += NAP_STEP_MS
      this.apply('nap')
      if (this.needs.energy >= 100) this.finish()
    } else if (t >= care.duration) {
      this.apply(name)
      this.finish()
    }
  }

  apply(effect) {
    this.store.update((save) => applyCare(save.pet, effect))
  }

  finish() {
    const { done } = this.active.care
    this.cancel()
    this.toby.triggerHappyState(1800)
    this.toby.spawnHearts(4)
    this.toby.showMessage(done)
    this.reminderIn = REMINDER_MS
  }

  remind(delta) {
    this.reminderIn -= delta
    if (this.reminderIn > 0 || this.toby.isMoving || this.toby.isActing) return
    this.reminderIn = REMINDER_MS
    const need = lowestNeed(this.needs)
    if (this.needs[need] < LOW_NEED) this.toby.showMessage(REMINDERS[need])
  }

  createBall() {
    const ball = this.scene.add.graphics().setDepth(40)
    ball.fillStyle(PALETTE.pinkDark, 1).fillCircle(0, 0, 13)
    ball.fillStyle(PALETTE.butter, 1).fillEllipse(0, 0, 26, 9)
    ball.lineStyle(2.5, PALETTE.outline, 0.8).strokeCircle(0, 0, 13)
    return ball
  }

  particle(x, y, color, radius, rise, duration) {
    const dot = this.scene.add.graphics().setDepth(40).setPosition(x, y)
    dot.fillStyle(color, 0.85).fillCircle(0, 0, radius)
    dot.lineStyle(1.5, PALETTE.skyDark, 0.9).strokeCircle(0, 0, radius)
    this.scene.tweens.add({
      targets: dot, y: y - rise, alpha: 0, duration, onComplete: () => dot.destroy(),
    })
  }

  zzz() {
    const z = this.scene.add
      .text(this.toby.x + 35, this.toby.y - 110, 'Z', {
        fontFamily: '"Trebuchet MS", system-ui, sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#6f4e37',
      })
      .setDepth(40)
    this.scene.tweens.add({
      targets: z, x: z.x + 34, y: z.y - 60, alpha: 0, duration: 1600,
      onComplete: () => z.destroy(),
    })
  }
}
