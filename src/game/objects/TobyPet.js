import Phaser from 'phaser'
import {
  PALETTE,
  PET_CONFIG,
  PET_MESSAGES,
  PET_NAME,
  WALK_BOUNDS,
} from '../constants.js'

/**
 * Original cute cartoon pet mascot ("Toby") built entirely with
 * Phaser Graphics primitives, layered containers, and smooth animations.
 */
export class TobyPet {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   */
  constructor(scene, x = PET_CONFIG.startX, y = PET_CONFIG.startY, name = PET_NAME) {
    this.scene = scene
    this.name = name
    this.x = x
    this.y = y

    // Animation & state flags
    this.facing = 1 // 1 = right, -1 = left
    this.currentFlip = 1
    this.spinMultiplier = 1
    this.jumpY = 0
    this.isMoving = false
    this.isActing = false
    this.isHappy = false
    this.isBlinking = false
    this.isSleeping = false
    this.walkTime = 0
    this.idleTime = 0
    this.happyTimer = 0
    this.blinkTimer = Phaser.Math.Between(2200, 4200)
    this.messageIndex = 0
    this.path = []
    this.bubbleHideEvent = null

    // Root container placed at Toby's ground contact point
    this.root = scene.add.container(x, y)
    this.root.setDepth(20)

    // Grounded contact shadow (stays on floor while Toby jumps)
    this.shadow = scene.add.graphics()
    this.shadow.fillStyle(PALETTE.shadow, 0.24)
    this.shadow.fillEllipse(0, 2, 86, 24)
    this.root.add(this.shadow)

    // Name tag pill below shadow so it never overlaps speech bubbles
    this.buildNameTag()

    // Flip/squash/jump container for the pet body
    this.bodyRoot = scene.add.container(0, 0)
    this.root.add(this.bodyRoot)

    // Build layered anatomy
    this.buildTail()
    this.buildPaws()
    this.buildTorsoAndCollar()
    this.buildHead()

    // Smudges shown when hygiene is low
    this.dirt = scene.add.graphics().setVisible(false)
    this.dirt.fillStyle(0x8a6a4f, 0.6)
    this.dirt.fillEllipse(-12, -30, 16, 11).fillEllipse(18, -46, 11, 9).fillEllipse(26, -102, 13, 9)
    this.bodyRoot.add(this.dirt)

    // Non-flipped speech bubble above head
    this.buildSpeechBubble()

    // Invisible interactive hit area centered over Toby
    this.hitArea = scene.add.circle(0, -56, PET_CONFIG.hitRadius, 0xffffff, 0.001)
    this.hitArea.setInteractive({ useHandCursor: true })
    this.hitArea.on('pointerdown', () => this.onPetClicked())
    this.hitArea.on('pointerover', () => this.onHoverStart())
    this.hitArea.on('pointerout', () => this.onHoverEnd())
    this.root.add(this.hitArea)

    this.hoverGlow = scene.add.graphics()
    this.hoverGlow.lineStyle(3, 0xfff8d6, 0.8)
    this.hoverGlow.strokeEllipse(0, 2, 92, 28)
    this.hoverGlow.setAlpha(0)
    this.root.addAt(this.hoverGlow, 0)
  }

  buildNameTag() {
    this.nameTag = this.scene.add.container(0, 32)
    const label = this.scene.add
      .text(8, 0, this.name, {
        fontFamily: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#6f4e37',
      })
      .setOrigin(0.5)

    const pillW = Math.max(76, label.width + 36)
    const pillH = 26

    const bg = this.scene.add.graphics()
    bg.fillStyle(PALETTE.shadow, 0.16)
    bg.fillRoundedRect(-pillW / 2, -pillH / 2 + 2, pillW, pillH, 13)
    bg.fillStyle(PALETTE.cream, 0.96)
    bg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 13)
    bg.lineStyle(2.2, PALETTE.outline, 0.72)
    bg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 13)

    // Tiny golden-peach paw badge dot
    bg.fillStyle(PALETTE.peachDark, 1)
    bg.fillCircle(-pillW / 2 + 14, 1, 4.5)
    bg.fillCircle(-pillW / 2 + 10, -4.5, 2)
    bg.fillCircle(-pillW / 2 + 14, -6, 2)
    bg.fillCircle(-pillW / 2 + 18, -4.5, 2)

    this.nameTag.add([bg, label])
    this.root.add(this.nameTag)
  }

  setName(name) {
    if (name === this.name) return
    this.name = name
    const index = this.root.getIndex(this.nameTag)
    this.nameTag.destroy()
    this.buildNameTag()
    this.root.moveTo(this.nameTag, index)
  }

  /** Jumps to a saved position, cancelling any walk in progress. */
  placeAt({ x, y }) {
    this.stopWalking()
    this.x = x
    this.y = y
    this.root.setPosition(x, y)
  }

  buildTail() {
    this.tailPivot = this.scene.add.container(-25, -34)
    const g = this.scene.add.graphics()
    // Cute curved wagging tail in caramel with cream tip
    const pts = [
      { x: 0, y: 2 },
      { x: -12, y: -6 },
      { x: -20, y: -22 },
      { x: -12, y: -30 },
      { x: -2, y: -20 },
      { x: 4, y: -4 },
    ]
    g.fillStyle(PALETTE.furCaramel, 1)
    g.fillPoints(pts, true)
    // Cream tail tip puff
    g.fillStyle(PALETTE.furCream, 1)
    g.fillCircle(-14, -24, 7.5)
    g.lineStyle(2.6, PALETTE.outline, 0.92)
    g.strokePoints(pts, true)
    this.tailPivot.add(g)
    this.bodyRoot.add(this.tailPivot)
  }

  buildPaws() {
    const createPaw = (px, py, fillColor) => {
      const c = this.scene.add.container(px, py)
      const g = this.scene.add.graphics()
      g.fillStyle(fillColor, 1)
      g.fillRoundedRect(-9, -12, 18, 20, 8)
      g.fillEllipse(2, 5, 20, 12)
      g.lineStyle(2.6, PALETTE.outline, 0.92)
      g.strokeRoundedRect(-9, -12, 18, 20, 8)
      // Tiny toe lines
      g.lineStyle(1.6, PALETTE.outline, 0.55)
      g.lineBetween(1, 3, 1, 8)
      g.lineBetween(6, 2, 6, 7)
      c.add(g)
      return c
    }

    this.backLeftPaw = createPaw(-16, -9, PALETTE.furCreamShade)
    this.backRightPaw = createPaw(14, -9, PALETTE.furCreamShade)
    this.frontLeftPaw = createPaw(-10, -6, PALETTE.furCream)
    this.frontRightPaw = createPaw(18, -6, PALETTE.furCream)

    this.bodyRoot.add([this.backLeftPaw, this.backRightPaw])
  }

  buildTorsoAndCollar() {
    const g = this.scene.add.graphics()

    // Plump oval torso
    g.fillStyle(PALETTE.furCream, 1)
    g.fillEllipse(0, -32, 60, 50)

    // Soft caramel patch on Toby's back
    g.fillStyle(PALETTE.furCaramel, 0.92)
    g.fillEllipse(-15, -36, 24, 24)

    // Soft belly shading
    g.fillStyle(PALETTE.furCreamShade, 0.45)
    g.fillEllipse(4, -20, 42, 18)

    // Cozy outline
    g.lineStyle(3, PALETTE.outline, 0.95)
    g.strokeEllipse(0, -32, 60, 50)

    // Cute pastel sky-blue collar
    g.fillStyle(PALETTE.collar, 1)
    g.fillRoundedRect(-23, -57, 48, 12, 6)
    g.fillStyle(PALETTE.collarDark, 0.35)
    g.fillRoundedRect(-22, -50, 46, 5, 3)
    g.lineStyle(2.4, PALETTE.outline, 0.92)
    g.strokeRoundedRect(-23, -57, 48, 12, 6)

    // Shiny golden bell tag hanging from collar
    g.fillStyle(PALETTE.bellGold, 1)
    g.fillCircle(9, -42, 7.5)
    g.fillStyle(PALETTE.bellShade, 0.45)
    g.fillCircle(10.5, -40.5, 4.5)
    g.fillStyle(0xffffff, 0.85)
    g.fillCircle(6.5, -45, 2.2)
    g.lineStyle(2.1, PALETTE.outline, 0.92)
    g.strokeCircle(9, -42, 7.5)

    this.bodyRoot.add(g)
    // Add front paws cleanly in front of torso
    this.bodyRoot.add([this.frontLeftPaw, this.frontRightPaw])
  }

  buildHead() {
    this.headPivot = this.scene.add.container(4, -84)
    this.bodyRoot.add(this.headPivot)

    // Far floppy ear (behind head)
    this.farEar = this.scene.add.container(30, -14)
    const farG = this.scene.add.graphics()
    farG.fillStyle(PALETTE.furCaramelDark, 1)
    farG.fillEllipse(8, 16, 24, 38)
    farG.lineStyle(2.8, PALETTE.outline, 0.95)
    farG.strokeEllipse(8, 16, 24, 38)
    this.farEar.add(farG)
    this.headPivot.add(this.farEar)

    // Main rounded chibi head
    const headG = this.scene.add.graphics()
    headG.fillStyle(PALETTE.furCream, 1)
    headG.fillEllipse(0, 0, 84, 70)

    // Cute soft caramel ear-side patch
    headG.fillStyle(PALETTE.furCaramel, 0.85)
    headG.fillEllipse(-22, -14, 30, 26)
    headG.fillEllipse(18, -22, 24, 18)

    // Subtle soft forehead highlight
    headG.fillStyle(0xffffff, 0.35)
    headG.fillEllipse(6, -18, 30, 14)

    // Cute hair tuft on top of head
    const tuft = [
      { x: -9, y: -32 },
      { x: -3, y: -44 },
      { x: 3, y: -36 },
      { x: 9, y: -42 },
      { x: 11, y: -32 },
    ]
    headG.fillStyle(PALETTE.furCream, 1)
    headG.fillPoints(tuft, true)

    // Head outline
    headG.lineStyle(3, PALETTE.outline, 0.95)
    headG.strokeEllipse(0, 0, 84, 70)
    // Reinforce tuft top outline cleanly
    headG.strokePoints(tuft, false)

    // Rosy pastel cheeks
    headG.fillStyle(PALETTE.cheek, 0.72)
    headG.fillEllipse(-15, 11, 15, 9)
    headG.fillEllipse(26, 11, 15, 9)

    // Cute oval button nose
    headG.fillStyle(PALETTE.eyeDark, 1)
    headG.fillEllipse(10, 5, 10, 7)
    headG.fillStyle(0xffffff, 0.75)
    headG.fillCircle(8, 3.3, 1.8)

    this.headPivot.add(headG)

    // Eye state graphics (normal / blink / happy)
    this.normalEyes = this.scene.add.graphics()
    for (const ex of [-5, 22]) {
      this.normalEyes.fillStyle(PALETTE.eyeDark, 1)
      this.normalEyes.fillEllipse(ex, -3, 11.5, 14)
      // Big bright catchlight + secondary sparkle
      this.normalEyes.fillStyle(0xffffff, 0.96)
      this.normalEyes.fillCircle(ex - 2.3, -6.5, 3.3)
      this.normalEyes.fillCircle(ex + 2.4, 0.5, 1.5)
    }

    this.blinkEyes = this.scene.add.graphics()
    this.blinkEyes.lineStyle(3, PALETTE.eyeDark, 0.95)
    for (const ex of [-5, 22]) {
      this.blinkEyes.beginPath()
      this.blinkEyes.arc(ex, -2, 6, 0.25, Math.PI - 0.25, false)
      this.blinkEyes.strokePath()
    }
    this.blinkEyes.setVisible(false)

    this.happyEyes = this.scene.add.graphics()
    this.happyEyes.lineStyle(3.2, PALETTE.eyeDark, 0.95)
    for (const ex of [-5, 22]) {
      this.happyEyes.beginPath()
      this.happyEyes.arc(ex, 1, 6.5, Math.PI + 0.35, -0.35, false)
      this.happyEyes.strokePath()
    }
    this.happyEyes.setVisible(false)

    // Mouth states (gentle smile vs joyful open smile with tongue)
    this.normalMouth = this.scene.add.graphics()
    this.normalMouth.lineStyle(2.4, PALETTE.outline, 0.92)
    this.normalMouth.beginPath()
    this.normalMouth.arc(5, 11, 5.2, 0.2, Math.PI - 0.2, false)
    this.normalMouth.strokePath()
    this.normalMouth.beginPath()
    this.normalMouth.arc(15, 11, 5.2, 0.2, Math.PI - 0.2, false)
    this.normalMouth.strokePath()

    this.happyMouth = this.scene.add.graphics()
    this.happyMouth.fillStyle(0x9e515c, 1)
    this.happyMouth.fillEllipse(10, 15, 14, 10)
    this.happyMouth.fillStyle(PALETTE.tongue, 1)
    this.happyMouth.fillEllipse(10, 18.5, 10, 7)
    this.happyMouth.lineStyle(2.3, PALETTE.outline, 0.92)
    this.happyMouth.strokeEllipse(10, 15, 14, 10)
    this.happyMouth.setVisible(false)

    this.headPivot.add([
      this.normalEyes,
      this.blinkEyes,
      this.happyEyes,
      this.normalMouth,
      this.happyMouth,
    ])

    // Near floppy ear (drawn over left edge of head for charming 3/4 depth)
    this.nearEar = this.scene.add.container(-32, -16)
    const nearG = this.scene.add.graphics()
    nearG.fillStyle(PALETTE.furCaramel, 1)
    nearG.fillEllipse(-6, 18, 25, 40)
    nearG.fillStyle(0xf0be8b, 0.45)
    nearG.fillEllipse(-9, 14, 12, 24)
    nearG.lineStyle(2.8, PALETTE.outline, 0.95)
    nearG.strokeEllipse(-6, 18, 25, 40)
    this.nearEar.add(nearG)
    this.headPivot.add(this.nearEar)
  }

  buildSpeechBubble() {
    this.bubble = this.scene.add.container(0, -158)
    this.bubbleBg = this.scene.add.graphics()
    this.bubbleText = this.scene.add
      .text(0, -4, '', {
        fontFamily: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#6f4e37',
        align: 'center',
      })
      .setOrigin(0.5)

    this.bubble.add([this.bubbleBg, this.bubbleText])
    this.bubble.setScale(0)
    this.bubble.setAlpha(0)
    this.root.add(this.bubble)
  }

  showMessage(text) {
    this.bubbleText.setText(text)
    const w = Math.max(132, this.bubbleText.width + 32)
    const h = 40

    const g = this.bubbleBg
    g.clear()
    // Soft bubble shadow
    g.fillStyle(PALETTE.shadow, 0.14)
    g.fillRoundedRect(-w / 2, -h / 2 - 1, w, h, 18)

    // Bubble body
    g.fillStyle(0xffffff, 0.98)
    g.fillRoundedRect(-w / 2, -h / 2 - 4, w, h, 18)
    g.lineStyle(2.5, PALETTE.outline, 0.8)
    g.strokeRoundedRect(-w / 2, -h / 2 - 4, w, h, 18)

    // Little downward tail triangle
    const tail = [
      { x: -9, y: h / 2 - 5 },
      { x: 9, y: h / 2 - 5 },
      { x: 0, y: h / 2 + 8 },
    ]
    g.fillStyle(0xffffff, 0.98)
    g.fillPoints(tail, true)
    g.lineStyle(2.5, PALETTE.outline, 0.8)
    g.lineBetween(-9, h / 2 - 4, 0, h / 2 + 8)
    g.lineBetween(9, h / 2 - 4, 0, h / 2 + 8)

    this.scene.tweens.killTweensOf(this.bubble)
    this.bubble.setScale(0.3)
    this.bubble.setAlpha(0)
    this.scene.tweens.add({
      targets: this.bubble,
      scale: 1,
      alpha: 1,
      duration: 240,
      ease: 'Back.easeOut',
    })

    if (this.bubbleHideEvent) {
      this.bubbleHideEvent.remove(false)
    }
    this.bubbleHideEvent = this.scene.time.delayedCall(2500, () => {
      this.scene.tweens.add({
        targets: this.bubble,
        scale: 0.75,
        alpha: 0,
        duration: 200,
        ease: 'Quad.easeIn',
      })
    })
  }

  onHoverStart() {
    this.scene.tweens.add({
      targets: this.hoverGlow,
      alpha: 1,
      duration: 150,
    })
  }

  onHoverEnd() {
    this.scene.tweens.add({
      targets: this.hoverGlow,
      alpha: 0,
      duration: 180,
    })
  }

  onPetClicked() {
    this.triggerHappyState(2000)

    const msg = PET_MESSAGES[this.messageIndex % PET_MESSAGES.length]
    this.messageIndex += 1
    this.showMessage(msg)

    // Cute bouncy squash-and-stretch reaction
    if (!this.isActing) {
      this.scene.tweens.killTweensOf(this.bodyRoot)
      this.scene.tweens.add({
        targets: this.bodyRoot,
        scaleY: 0.84,
        duration: 85,
        ease: 'Quad.easeOut',
        yoyo: true,
        onComplete: () => {
          this.bodyRoot.scaleY = 1
        },
      })
    }

    // Burst of rising pastel hearts & sparkles
    this.spawnHearts(4)
  }

  /**
   * Playful SPACE action: anticipation crouch -> spinning joyful jump ->
   * landing squash with dust puffs -> mini happy hop + star burst.
   */
  performAction() {
    if (this.isActing) return
    this.isActing = true
    this.triggerHappyState(1500)
    this.spawnStars(6)

    const proxy = { jump: 0, squashY: 1, spin: 1, tilt: 0 }

    this.scene.tweens.chain({
      tweens: [
        // 1. Anticipation crouch
        {
          targets: proxy,
          squashY: 0.8,
          duration: 95,
          ease: 'Quad.easeOut',
          onUpdate: () => {
            this.jumpY = proxy.jump
            this.spinMultiplier = proxy.spin
            this.bodyRoot.scaleY = proxy.squashY
          },
        },
        // 2. High jump + 360 twirl
        {
          targets: proxy,
          jump: -76,
          squashY: 1.15,
          spin: -1,
          duration: 210,
          ease: 'Quad.easeOut',
          onUpdate: () => {
            this.jumpY = proxy.jump
            this.spinMultiplier = proxy.spin
            this.bodyRoot.scaleY = proxy.squashY
          },
        },
        // 3. Complete twirl & fall back down
        {
          targets: proxy,
          jump: 0,
          squashY: 0.96,
          spin: 1,
          duration: 220,
          ease: 'Quad.easeIn',
          onUpdate: () => {
            this.jumpY = proxy.jump
            this.spinMultiplier = proxy.spin
            this.bodyRoot.scaleY = proxy.squashY
          },
          onComplete: () => {
            this.spawnDustPuffs()
          },
        },
        // 4. Soft landing squash
        {
          targets: proxy,
          squashY: 0.78,
          duration: 85,
          ease: 'Quad.easeOut',
          onUpdate: () => {
            this.bodyRoot.scaleY = proxy.squashY
          },
        },
        // 5. Little celebratory mini-hop
        {
          targets: proxy,
          jump: -22,
          squashY: 1.08,
          duration: 130,
          ease: 'Quad.easeOut',
          onUpdate: () => {
            this.jumpY = proxy.jump
            this.bodyRoot.scaleY = proxy.squashY
          },
        },
        // 6. Settle gently
        {
          targets: proxy,
          jump: 0,
          squashY: 1,
          duration: 140,
          ease: 'Bounce.easeOut',
          onUpdate: () => {
            this.jumpY = proxy.jump
            this.bodyRoot.scaleY = proxy.squashY
          },
          onComplete: () => {
            this.jumpY = 0
            this.spinMultiplier = 1
            this.bodyRoot.scaleY = 1
            this.isActing = false
          },
        },
      ],
    })
  }

  triggerHappyState(durationMs) {
    this.isHappy = true
    this.happyTimer = Math.max(this.happyTimer, durationMs)
    this.refreshExpression()
  }

  setSleeping(sleeping) {
    this.isSleeping = sleeping
    if (sleeping) {
      this.isHappy = false
      this.happyTimer = 0
    }
    this.refreshExpression()
  }

  setDirty(dirty) {
    this.dirt.setVisible(dirty)
  }

  refreshExpression() {
    if (this.isHappy && !this.isSleeping) {
      this.normalEyes.setVisible(false)
      this.blinkEyes.setVisible(false)
      this.happyEyes.setVisible(true)
      this.normalMouth.setVisible(false)
      this.happyMouth.setVisible(true)
    } else if (this.isBlinking || this.isSleeping) {
      this.normalEyes.setVisible(false)
      this.blinkEyes.setVisible(true)
      this.happyEyes.setVisible(false)
      this.normalMouth.setVisible(true)
      this.happyMouth.setVisible(false)
    } else {
      this.normalEyes.setVisible(true)
      this.blinkEyes.setVisible(false)
      this.happyEyes.setVisible(false)
      this.normalMouth.setVisible(true)
      this.happyMouth.setVisible(false)
    }
  }

  spawnHearts(count) {
    const colors = [PALETTE.pinkDark, PALETTE.pink, 0xff9ec2]
    for (let i = 0; i < count; i++) {
      const heart = this.scene.add.graphics()
      heart.setDepth(30)
      heart.fillStyle(colors[i % colors.length], 1)
      heart.fillCircle(-4.5, -2, 5.5)
      heart.fillCircle(4.5, -2, 5.5)
      heart.fillPoints(
        [
          { x: -9.5, y: 0 },
          { x: 9.5, y: 0 },
          { x: 0, y: 11 },
        ],
        true,
      )
      heart.lineStyle(1.5, PALETTE.outline, 0.5)
      heart.strokeCircle(-4.5, -2, 5.5)
      heart.strokeCircle(4.5, -2, 5.5)

      const startX = this.x + Phaser.Math.Between(-36, 36)
      const startY = this.y - Phaser.Math.Between(92, 118)
      heart.setPosition(startX, startY)
      heart.setScale(Phaser.Math.FloatBetween(0.75, 1.15))

      this.scene.tweens.add({
        targets: heart,
        x: startX + Phaser.Math.Between(-24, 24),
        y: startY - Phaser.Math.Between(52, 92),
        alpha: 0,
        scale: 1.35,
        duration: Phaser.Math.Between(820, 1150),
        delay: i * 90,
        ease: 'Quad.easeOut',
        onComplete: () => heart.destroy(),
      })
    }
  }

  spawnStars(count) {
    const colors = [PALETTE.butter, PALETTE.pink, PALETTE.mint, PALETTE.sky]
    for (let i = 0; i < count; i++) {
      const star = this.scene.add.graphics()
      star.setDepth(30)
      const outer = 9
      const inner = 4
      const pts = []
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2 - Math.PI / 2
        const r = p % 2 === 0 ? outer : inner
        pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r })
      }
      star.fillStyle(colors[i % colors.length], 1)
      star.fillPoints(pts, true)
      star.lineStyle(1.6, PALETTE.outline, 0.55)
      star.strokePoints(pts, true)

      const angle = (i / count) * Math.PI * 2
      const startX = this.x
      const startY = this.y - 68
      star.setPosition(startX, startY)

      this.scene.tweens.add({
        targets: star,
        x: startX + Math.cos(angle) * Phaser.Math.Between(58, 92),
        y: startY + Math.sin(angle) * Phaser.Math.Between(42, 74) - 24,
        rotation: Phaser.Math.FloatBetween(-2, 2),
        alpha: 0,
        scale: 0.4,
        duration: 680,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      })
    }
  }

  spawnDustPuffs() {
    for (const dir of [-1, 1]) {
      const puff = this.scene.add.graphics()
      puff.setDepth(19)
      puff.fillStyle(0xfff8ed, 0.8)
      puff.fillCircle(0, 0, 8)
      puff.fillCircle(dir * 7, 3, 5.5)
      puff.setPosition(this.x + dir * 24, this.y - 2)

      this.scene.tweens.add({
        targets: puff,
        x: this.x + dir * 52,
        y: this.y - 12,
        scale: 1.5,
        alpha: 0,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => puff.destroy(),
      })
    }
  }

  followPath(points) {
    this.path = [...points]
  }

  stopWalking() {
    this.path = []
  }

  get isAutoWalking() {
    return this.path.length > 0
  }

  currentSpeed() {
    return PET_CONFIG.speed * (this.isActing ? PET_CONFIG.actingSpeedFactor : 1)
  }

  /**
   * Movement input (length <= 1) toward the next waypoint. It gets shorter on
   * the last step so Toby lands on the point without overshooting.
   */
  steerAlongPath(dt) {
    while (this.path.length > 0) {
      const target = this.path[0]
      const dx = target.x - this.x
      const dy = (target.y - this.y) / PET_CONFIG.verticalSpeedRatio
      const distance = Math.hypot(dx, dy)
      if (distance < 0.5) {
        this.path.shift()
        continue
      }
      const step = this.currentSpeed() * dt
      const scale = step > 0 ? Math.min(1, distance / step) : 1
      return { x: (dx / distance) * scale, y: (dy / distance) * scale }
    }
    return { x: 0, y: 0 }
  }

  /**
   * Moves Toby inside the safe walkable floor bounds and updates all animations.
   */
  update(delta, moveX, moveY) {
    const dt = delta / 1000
    this.idleTime += dt

    // Without keyboard input, follow the click-to-move path
    if (moveX === 0 && moveY === 0 && this.isAutoWalking) {
      const steer = this.steerAlongPath(dt)
      moveX = steer.x
      moveY = steer.y
    }

    // Smooth 8-directional movement clamped strictly inside the room
    this.isMoving = moveX !== 0 || moveY !== 0
    if (this.isMoving) {
      let nx = moveX
      let ny = moveY
      const len = Math.hypot(nx, ny)
      if (len > 1) {
        nx /= len
        ny /= len
      }

      const speed = this.currentSpeed()
      this.x += nx * speed * dt
      this.y += ny * speed * PET_CONFIG.verticalSpeedRatio * dt

      this.x = Phaser.Math.Clamp(this.x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX)
      this.y = Phaser.Math.Clamp(this.y, WALK_BOUNDS.minY, WALK_BOUNDS.maxY)

      if (nx > 0.1) this.facing = 1
      else if (nx < -0.1) this.facing = -1

      this.walkTime += dt * 13
    } else {
      this.walkTime = 0
    }

    // Apply position & gentle depth scaling so Toby sits naturally on the floor
    this.root.setPosition(this.x, this.y)
    this.root.setDepth(20 + Math.round((this.y - WALK_BOUNDS.minY) * 0.1))

    // Smooth facing flip combined with trick spin multiplier
    this.currentFlip = Phaser.Math.Linear(this.currentFlip, this.facing, Math.min(1, dt * 16))
    this.bodyRoot.scaleX = this.currentFlip * this.spinMultiplier

    // Bounce + squash/stretch
    const walkBob = this.isMoving && !this.isActing ? Math.abs(Math.sin(this.walkTime)) * -9 : 0
    const idleBreath = !this.isMoving && !this.isActing ? Math.sin(this.idleTime * 3.2) * 0.022 : 0
    this.bodyRoot.y = this.jumpY + walkBob
    if (!this.isActing) {
      this.bodyRoot.scaleY = 1 + idleBreath
    }

    // Shadow shrinks naturally when Toby jumps high
    const shadowScale = Phaser.Math.Clamp(1 + this.jumpY / 170, 0.56, 1)
    this.shadow.setScale(shadowScale, shadowScale)

    // Keep speech bubble gently inside horizontal edges even near walls
    const bubbleOffsetX =
      this.x < 210 ? 210 - this.x : this.x > 1070 ? 1070 - this.x : 0
    this.bubble.x = Phaser.Math.Clamp(bubbleOffsetX, -100, 100)
    this.hitArea.y = -56 + this.jumpY * 0.6

    // Paws walk cycle
    const stride = this.isMoving ? Math.sin(this.walkTime) * 6 : 0
    const liftA = this.isMoving ? Math.max(0, -Math.cos(this.walkTime)) * -5 : 0
    const liftB = this.isMoving ? Math.max(0, Math.cos(this.walkTime)) * -5 : 0
    this.frontLeftPaw.y = -6 + liftA
    this.frontLeftPaw.x = -10 + stride
    this.frontRightPaw.y = -6 + liftB
    this.frontRightPaw.x = 18 - stride
    this.backLeftPaw.y = -9 + liftB
    this.backLeftPaw.x = -16 - stride * 0.8
    this.backRightPaw.y = -9 + liftA
    this.backRightPaw.x = 14 + stride * 0.8

    // Tail wag (faster when happy, moving, or acting!)
    const wagSpeed = this.isHappy || this.isActing ? 18 : this.isMoving ? 12 : 5.2
    const wagAmp = this.isHappy || this.isActing ? 0.38 : this.isMoving ? 0.25 : 0.14
    this.tailPivot.setRotation(Math.sin(this.idleTime * wagSpeed) * wagAmp)

    // Head bob & ear flop
    this.headPivot.y = -84 + (this.isMoving ? Math.sin(this.walkTime * 2) * 2.2 : Math.sin(this.idleTime * 3.2) * 1.4)
    this.headPivot.setRotation(this.isHappy ? Math.sin(this.idleTime * 8) * 0.05 : this.isMoving ? Math.sin(this.walkTime) * 0.04 : 0)

    const earFlop = this.isActing ? -0.35 : this.isMoving ? Math.sin(this.walkTime) * 0.14 : Math.sin(this.idleTime * 2.4) * 0.04
    this.nearEar.setRotation(earFlop)
    this.farEar.setRotation(-earFlop * 0.85)

    // Happy state timer
    if (this.happyTimer > 0) {
      this.happyTimer -= delta
      if (this.happyTimer <= 0) {
        this.isHappy = false
        this.refreshExpression()
      }
    }

    // Automatic cute random blinking
    if (!this.isHappy) {
      this.blinkTimer -= delta
      if (this.blinkTimer <= 0) {
        if (!this.isBlinking) {
          this.isBlinking = true
          this.blinkTimer = 140
        } else {
          this.isBlinking = false
          this.blinkTimer = Phaser.Math.Between(2400, 4800)
        }
        this.refreshExpression()
      }
    }
  }
}
