/**
 * "Legal": stamp your document so it matches the model before time runs out.
 * The room sleeps underneath. Rules are in legalRules.js, rewards in state/rewards.js.
 */
import Phaser from 'phaser'
import { recordRun } from '../../state/rewards.js'
import { PALETTE } from '../constants.js'
import {
  LIVES, POINTS_PER_STAMP, STAMP_KINDS, createDocument, levelFor, timeBonus,
} from '../minigames/legalRules.js'
import { TobyPet } from '../objects/TobyPet.js'

const STAMP_COLORS = [0xe86a92, 0xe5484d, 0xe8a317, 0x8b6fd6, 0x2f8fc4]
const SLOT = 104
const GAP = 14
const MODEL_X = 330
const DESK_X = 790
const GRID_Y = 372
const TRAY_Y = 642
const INPUT_GUARD_MS = 600

const trayX = (kind, kinds) => 640 + (kind - (kinds - 1) / 2) * 130

/** Each stamp has its own shape and color, so color is never the only clue. */
function drawStamp(g, kind, x, y, r) {
  g.fillStyle(STAMP_COLORS[kind], 1)
  if (kind === 0) { // paw
    g.fillEllipse(x, y + r * 0.3, r * 1.15, r * 0.95)
    for (const [dx, dy] of [[-0.68, -0.2], [-0.26, -0.62], [0.26, -0.62], [0.68, -0.2]]) {
      g.fillCircle(x + dx * r, y + dy * r, r * 0.22)
    }
  } else if (kind === 1) { // heart
    g.fillCircle(x - r * 0.38, y - r * 0.22, r * 0.43).fillCircle(x + r * 0.38, y - r * 0.22, r * 0.43)
    g.fillTriangle(x - r * 0.78, y - r * 0.05, x + r * 0.78, y - r * 0.05, x, y + r * 0.82)
  } else if (kind === 2) { // star
    const points = Array.from({ length: 10 }, (_, i) => {
      const radius = i % 2 ? r * 0.44 : r
      const angle = -Math.PI / 2 + (i * Math.PI) / 5
      return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius }
    })
    g.fillPoints(points, true)
  } else if (kind === 3) { // bone
    g.fillRect(x - r * 0.62, y - r * 0.2, r * 1.24, r * 0.4)
    for (const dx of [-0.65, 0.65]) {
      g.fillCircle(x + dx * r, y - r * 0.23, r * 0.29).fillCircle(x + dx * r, y + r * 0.23, r * 0.29)
    }
  } else { // flower
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5
      g.fillCircle(x + Math.cos(angle) * r * 0.54, y + Math.sin(angle) * r * 0.54, r * 0.38)
    }
    g.fillStyle(PALETTE.butter, 1).fillCircle(x, y, r * 0.3)
  }
}

export class LegalScene extends Phaser.Scene {
  constructor() {
    super('LegalScene')
  }

  init(data) {
    this.autostart = Boolean(data?.autostart)
  }

  create() {
    this.store = this.registry.get('store')
    this.phase = 'intro'
    this.score = 0
    this.done = 0
    this.lives = LIVES
    this.selected = 0
    this.cursor = 0
    this.readyAt = this.time.now + INPUT_GUARD_MS / 2

    this.drawDesk()
    this.marks = this.add.graphics().setDepth(3)
    this.timerBar = this.add.graphics().setDepth(3)
    this.layer = this.add.container().setDepth(5)
    this.trayLabels = []
    for (let kind = 0; kind < STAMP_KINDS; kind++) {
      const zone = this.add.zone(0, TRAY_Y, 116, 116).setInteractive({ useHandCursor: true })
      zone.on('pointerdown', () => this.select(kind))
      this.trayLabels.push({ zone, text: this.label(0, TRAY_Y - 46, String(kind + 1), 26).setDepth(6) })
    }
    this.toby = new TobyPet(this, 1140, 560, this.store.getState().pet.name)
    this.panel = this.add.container().setDepth(100)
    this.input.keyboard.on('keydown', this.onKey, this)
    this.newDocument()

    if (this.autostart) this.start()
    else this.showIntro()
  }

  update(time, delta) {
    this.toby.update(delta, 0, 0)
    if (this.phase !== 'playing') return
    this.timeLeft -= delta / 1000
    if (this.timeLeft <= 0) {
      this.loseLife('¡Se venció el plazo!')
      if (this.phase === 'playing') this.newDocument()
      return
    }
    this.drawTimer()
  }

  label(x, y, text, size) {
    return this.add
      .text(x, y, text, {
        fontFamily: '"Trebuchet MS", system-ui, sans-serif',
        fontSize: `${size}px`,
        fontStyle: 'bold',
        color: '#6f4e37',
        align: 'center',
      })
      .setOrigin(0.5)
  }

  button(x, y, text, color, action, width = 280) {
    const box = this.add.graphics()
    box.fillStyle(color).fillRoundedRect(-width / 2, -32, width, 64, 32)
    box.lineStyle(4, PALETTE.outline).strokeRoundedRect(-width / 2, -32, width, 64, 32)
    const zone = this.add.zone(0, 0, width, 64).setInteractive({ useHandCursor: true })
    zone.on('pointerdown', action)
    return this.add.container(x, y, [box, this.label(0, 0, text, 28), zone])
  }

  drawDesk() {
    const g = this.add.graphics()
    g.fillStyle(PALETTE.lavender).fillRect(0, 0, 1280, 720)
    g.fillStyle(PALETTE.woodLight).fillRect(0, 108, 1280, 612)
    for (const [x, title] of [[MODEL_X, 'MODELO'], [DESK_X, 'TU DOCUMENTO']]) {
      g.fillStyle(PALETTE.shadow, 0.2).fillRoundedRect(x - 192, 128, 400, 444, 18)
      g.fillStyle(0xfffdf7).fillRoundedRect(x - 200, 120, 400, 444, 18)
      g.lineStyle(4, PALETTE.outline).strokeRoundedRect(x - 200, 120, 400, 444, 18)
      this.label(x, 154, title, 28).setDepth(2)
    }
    this.scoreText = this.label(60, 36, '', 30).setOrigin(0, 0.5)
    this.levelText = this.label(600, 36, '', 30)
    this.recordText = this.label(900, 36, '', 30)
    this.livesText = this.label(1170, 36, '', 40).setColor('#e5484d')
    this.button(1170, 88, 'Terminar', PALETTE.cream, () => this.finish(), 160)
  }

  newDocument() {
    this.level = levelFor(this.done)
    this.model = createDocument(this.level)
    this.filled = this.model.map(() => null)
    this.timeLeft = this.level.seconds
    this.cursor = 0
    this.selected = Math.min(this.selected, this.level.kinds - 1)

    this.layer.removeAll(true)
    this.model.forEach((_, index) => {
      const { x, y } = this.slotPosition(DESK_X, index)
      const zone = this.add.zone(x, y, SLOT, SLOT).setInteractive({ useHandCursor: true })
      zone.on('pointerdown', () => {
        this.cursor = index
        this.stampSlot(index)
        this.redraw()
      })
      this.layer.add(zone)
    })
    this.redraw()
    this.drawTimer()
  }

  slotPosition(paperX, index) {
    const { cols, rows } = this.level
    const col = index % cols
    const row = Math.floor(index / cols)
    return {
      x: paperX + (col - (cols - 1) / 2) * (SLOT + GAP),
      y: GRID_Y + (row - (rows - 1) / 2) * (SLOT + GAP),
    }
  }

  /** Slots, model stamps, cursor, stamp tray and counters. */
  redraw() {
    const g = this.marks.clear()
    this.model.forEach((kind, index) => {
      for (const paperX of [MODEL_X, DESK_X]) {
        const { x, y } = this.slotPosition(paperX, index)
        g.fillStyle(PALETTE.cream).fillRoundedRect(x - SLOT / 2, y - SLOT / 2, SLOT, SLOT, 14)
        g.lineStyle(3, PALETTE.outline, 0.35)
        g.strokeRoundedRect(x - SLOT / 2, y - SLOT / 2, SLOT, SLOT, 14)
      }
      if (kind !== null) {
        const { x, y } = this.slotPosition(MODEL_X, index)
        drawStamp(g, kind, x, y, 36)
      }
    })
    const cursor = this.slotPosition(DESK_X, this.cursor)
    g.lineStyle(6, PALETTE.pinkDark)
    g.strokeRoundedRect(cursor.x - SLOT / 2 - 4, cursor.y - SLOT / 2 - 4, SLOT + 8, SLOT + 8, 16)

    this.trayLabels.forEach(({ zone, text }, kind) => {
      const visible = kind < this.level.kinds
      const x = trayX(kind, this.level.kinds)
      zone.setPosition(visible ? x : -500, TRAY_Y)
      text.setPosition(x + 44, TRAY_Y - 46).setVisible(visible)
      if (!visible) return
      const chosen = kind === this.selected
      g.fillStyle(chosen ? PALETTE.butter : 0xfffdf7).fillCircle(x, TRAY_Y, 56)
      g.lineStyle(chosen ? 9 : 4, PALETTE.outline).strokeCircle(x, TRAY_Y, 56)
      drawStamp(g, kind, x, TRAY_Y, 32)
    })

    this.scoreText.setText(`Puntaje: ${this.score}`)
    this.levelText.setText(`Expediente ${this.done + 1}`)
    const best = this.store.getState().minigames.legal.highScore
    this.recordText.setText(`Récord: ${Math.max(best, this.score)}`)
    this.livesText.setText('♥'.repeat(Math.max(0, this.lives)))
  }

  drawTimer() {
    const width = 760 * Phaser.Math.Clamp(this.timeLeft / this.level.seconds, 0, 1)
    const low = width < 760 * 0.3
    const g = this.timerBar.clear()
    g.fillStyle(PALETTE.cream).fillRoundedRect(180, 72, 760, 24, 12)
    if (width >= 24) {
      g.fillStyle(low ? PALETTE.pinkDark : PALETTE.mintDark).fillRoundedRect(180, 72, width, 24, 12)
    }
    g.lineStyle(3, PALETTE.outline).strokeRoundedRect(180, 72, 760, 24, 12)
  }

  select(kind) {
    if (this.phase !== 'playing' || kind >= this.level.kinds) return
    this.selected = kind
    this.redraw()
  }

  stampSlot(index) {
    if (this.phase !== 'playing' || this.filled[index] !== null) return
    if (this.model[index] !== this.selected) {
      this.loseLife('¡Ese sello no va ahí!')
      return
    }
    this.filled[index] = this.selected
    this.score += POINTS_PER_STAMP

    const { x, y } = this.slotPosition(DESK_X, index)
    const mark = this.add.graphics({ x, y }).setScale(1.9).setAlpha(0.4)
    drawStamp(mark, this.selected, 0, 0, 36)
    this.layer.add(mark)
    this.tweens.add({ targets: mark, scale: 1, alpha: 1, duration: 140, ease: 'Quad.easeIn' })
    this.redraw()
    if (this.filled.every((kind, n) => kind === this.model[n])) this.approve()
  }

  approve() {
    this.phase = 'stamped'
    const bonus = timeBonus(this.timeLeft)
    this.score += bonus
    this.done += 1
    this.toby.triggerHappyState(900)
    this.toby.spawnHearts(3)
    const seal = this.label(DESK_X, GRID_Y, `APROBADO\n+${bonus}`, 54)
      .setColor('#1f7a54')
      .setStroke('#ffffff', 12)
      .setAngle(-12)
      .setScale(2)
    this.layer.add(seal)
    this.tweens.add({ targets: seal, scale: 1, duration: 180 })
    this.time.delayedCall(850, () => {
      if (this.phase !== 'stamped') return // finished meanwhile
      this.phase = 'playing'
      this.newDocument()
    })
  }

  loseLife(message) {
    this.lives -= 1
    this.cameras.main.shake(160, 0.006)
    this.toby.showMessage(message)
    this.redraw()
    if (this.lives <= 0) this.finish()
  }

  finish() {
    // Rewards are paid once: only a running game can finish
    if (this.phase !== 'playing' && this.phase !== 'stamped') return
    this.phase = 'over'
    let result
    this.store.update((save) => {
      result = recordRun(save, 'legal', { score: this.score, completed: this.done })
    })
    this.store.flush()
    this.redraw()
    this.showResults(result)
  }

  start() {
    this.panel.removeAll(true)
    this.phase = 'playing'
    this.timeLeft = this.level.seconds
  }

  restart() {
    this.scene.restart({ autostart: true })
  }

  close() {
    this.scene.wake('RoomScene')
    this.scene.stop()
  }

  showPanel(title, body, buttons) {
    this.readyAt = this.time.now + INPUT_GUARD_MS
    const shade = this.add.rectangle(640, 360, 1280, 720, PALETTE.shadow, 0.6).setInteractive()
    const card = this.add.graphics()
    card.fillStyle(PALETTE.cream).fillRoundedRect(300, 80, 680, 560, 28)
    card.lineStyle(5, PALETTE.outline).strokeRoundedRect(300, 80, 680, 560, 28)
    const text = this.label(640, 352, body, 30).setLineSpacing(10)
    this.panel.add([shade, card, this.label(640, 142, title, 50), text])
    buttons.forEach(([caption, color, action], index) => {
      const guarded = () => {
        if (this.time.now >= this.readyAt) action()
      }
      this.panel.add(this.button(480 + index * 320, 572, caption, color, guarded))
    })
  }

  showIntro() {
    const best = this.store.getState().minigames.legal.highScore
    const body = [
      'Sellá tu documento igual que el modelo',
      'antes de que venza el plazo.',
      '',
      'Elegí un sello y tocá la casilla.',
      'Teclado: 1 a 5, flechas y Espacio.',
      '',
      `Récord: ${best}`,
    ].join('\n')
    this.showPanel('Legal', body, [
      ['Empezar', PALETTE.mint, () => this.start()],
      ['Volver a la casa', PALETTE.butter, () => this.close()],
    ])
  }

  showResults({ coins, isRecord, highScore }) {
    const body = [
      `Puntaje: ${this.score}`,
      isRecord ? '¡Récord nuevo!' : `Récord: ${highScore}`,
      '',
      `Expedientes aprobados: ${this.done}`,
      `Ganaste ${coins} monedas`,
    ].join('\n')
    this.showPanel('Fin de la jornada', body, [
      ['Jugar de nuevo', PALETTE.mint, () => this.restart()],
      ['Volver a la casa', PALETTE.butter, () => this.close()],
    ])
  }

  onKey(event) {
    const { code } = event
    const confirm = code === 'Space' || code === 'Enter' || code === 'NumpadEnter'

    if (this.phase === 'intro' || this.phase === 'over') {
      if (event.repeat || this.time.now < this.readyAt) return
      if (code === 'Escape') this.close()
      else if (confirm && this.phase === 'intro') this.start()
      else if (confirm) this.restart()
      return
    }

    if (code === 'Escape') this.finish()
    if (event.repeat || this.phase !== 'playing') return
    const digit = /^(?:Digit|Numpad)([1-5])$/.exec(code)
    if (digit) this.select(Number(digit[1]) - 1)
    if (confirm) this.stampSlot(this.cursor)

    const { cols } = this.level
    const step = {
      ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1,
      ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols,
    }[code]
    if (step) {
      const total = this.model.length
      this.cursor = (this.cursor + step + total) % total
      this.redraw()
    }
  }
}
