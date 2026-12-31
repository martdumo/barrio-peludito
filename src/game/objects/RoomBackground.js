import { GAME_HEIGHT, GAME_WIDTH, PALETTE, ROOM_LAYOUT } from '../constants.js'
import Phaser from 'phaser'
/**
 * Builds the cozy pastel room architecture, window with animated sky,
 * bunting garland, wall frames, wall clock, perspective wood floor,
 * central plush rug, sunlight shafts, and floating dust motes.
 */
export class RoomBackground {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene
    this.clouds = []
    this.motes = []
    this.hourHand = null
    this.minuteHand = null
    this.secondHand = null

    this.drawShellAndWalls()
    this.drawFloor()
    this.drawRug()
    this.drawWindow()
    this.drawSunlight()
    this.drawWallArt()
    this.drawWallClock()
    this.drawBunting()
    this.createDustMotes()
  }

  drawShellAndWalls() {
    const g = this.scene.add.graphics()
    g.setDepth(1)

    const { ceilingHeight, sideWallWidth, wainscotTop, floorTop } = ROOM_LAYOUT

    // Back wall base color
    g.fillStyle(PALETTE.wallBase, 1)
    g.fillRect(0, ceilingHeight, GAME_WIDTH, wainscotTop - ceilingHeight)

    // Delicate vertical wallpaper stripes
    const stripeW = 46
    for (let x = sideWallWidth; x < GAME_WIDTH - sideWallWidth; x += stripeW * 2) {
      g.fillStyle(PALETTE.wallStripe, 0.72)
      g.fillRect(x, ceilingHeight, stripeW, wainscotTop - ceilingHeight)
    }

    // Subtle pastel diamond motif down the center of light stripes
    g.fillStyle(PALETTE.peach, 0.25)
    for (let x = sideWallWidth + stripeW * 1.5; x < GAME_WIDTH - sideWallWidth; x += stripeW * 2) {
      for (let y = ceilingHeight + 48; y < wainscotTop - 22; y += 72) {
        g.fillPoints(
          [
            { x, y: y - 5 },
            { x: x + 4, y },
            { x, y: y + 5 },
            { x: x - 4, y },
          ],
          true,
        )
      }
    }

    // Soft top shadow under ceiling molding
    g.fillStyle(PALETTE.outlineSoft, 0.08)
    g.fillRect(0, ceilingHeight, GAME_WIDTH, 18)

    // Wainscoting beadboard panel
    g.fillStyle(PALETTE.wainscot, 1)
    g.fillRect(0, wainscotTop, GAME_WIDTH, floorTop - wainscotTop)

    // Vertical beadboard grooves
    for (let x = sideWallWidth; x < GAME_WIDTH - sideWallWidth; x += 34) {
      g.lineStyle(2, PALETTE.wainscotLine, 0.9)
      g.lineBetween(x, wainscotTop + 10, x, floorTop - 16)
      g.lineStyle(1, 0xffffff, 0.5)
      g.lineBetween(x + 2, wainscotTop + 10, x + 2, floorTop - 16)
    }

    // Ceiling band + crown molding
    g.fillStyle(PALETTE.ceiling, 1)
    g.fillRect(0, 0, GAME_WIDTH, ceilingHeight)
    g.fillStyle(PALETTE.ceilingTrim, 1)
    g.fillRect(0, ceilingHeight - 8, GAME_WIDTH, 10)
    g.lineStyle(2.5, PALETTE.outlineSoft, 0.45)
    g.lineBetween(0, ceilingHeight + 2, GAME_WIDTH, ceilingHeight + 2)

    // Tiny scalloped trim along ceiling edge
    for (let x = 20; x < GAME_WIDTH; x += 36) {
      g.fillStyle(PALETTE.cream, 1)
      g.fillCircle(x, ceilingHeight + 2, 6)
      g.lineStyle(1.5, PALETTE.outlineSoft, 0.25)
      g.strokeCircle(x, ceilingHeight + 2, 6)
    }

    // Dado rail (separates wallpaper from wainscoting)
    g.fillStyle(PALETTE.outlineSoft, 0.14)
    g.fillRect(sideWallWidth, wainscotTop + 12, GAME_WIDTH - sideWallWidth * 2, 6)
    g.fillStyle(PALETTE.dadoRail, 1)
    g.fillRect(sideWallWidth, wainscotTop - 4, GAME_WIDTH - sideWallWidth * 2, 16)
    g.lineStyle(2.5, PALETTE.outline, 0.65)
    g.strokeRect(sideWallWidth, wainscotTop - 4, GAME_WIDTH - sideWallWidth * 2, 16)

    // Baseboard along back wall
    g.fillStyle(PALETTE.baseboard, 1)
    g.fillRect(sideWallWidth, floorTop - 22, GAME_WIDTH - sideWallWidth * 2, 22)
    g.fillStyle(PALETTE.baseboardShade, 0.55)
    g.fillRect(sideWallWidth, floorTop - 6, GAME_WIDTH - sideWallWidth * 2, 6)
    g.lineStyle(2.5, PALETTE.outline, 0.72)
    g.lineBetween(sideWallWidth, floorTop - 22, GAME_WIDTH - sideWallWidth, floorTop - 22)
    g.lineBetween(sideWallWidth, floorTop, GAME_WIDTH - sideWallWidth, floorTop)

    // Side perspective walls (left & right corners for 2.5D room box depth)
    this.drawSideWall(g, 'left', sideWallWidth, ceilingHeight, wainscotTop, floorTop)
    this.drawSideWall(g, 'right', sideWallWidth, ceilingHeight, wainscotTop, floorTop)
  }

  drawSideWall(g, side, w, ceilingHeight, wainscotTop, floorTop) {
    const isLeft = side === 'left'
    const innerX = isLeft ? w : GAME_WIDTH - w
    const outerX = isLeft ? 0 : GAME_WIDTH
    const bottomOuterY = floorTop + 56

    // Upper side wall trapezoid
    g.fillStyle(PALETTE.wallSide, 1)
    g.fillPoints(
      [
        { x: outerX, y: ceilingHeight - 10 },
        { x: innerX, y: ceilingHeight + 2 },
        { x: innerX, y: wainscotTop - 4 },
        { x: outerX, y: wainscotTop + 18 },
      ],
      true,
    )

    // Subtle corner shade strip
    const shadeX = isLeft ? innerX - 18 : innerX
    g.fillStyle(PALETTE.wallSideShade, 0.38)
    g.fillRect(shadeX, ceilingHeight + 2, 18, floorTop - ceilingHeight - 2)

    // Lower wainscoting trapezoid on side wall
    g.fillStyle(PALETTE.wainscotLine, 1)
    g.fillPoints(
      [
        { x: outerX, y: wainscotTop + 18 },
        { x: innerX, y: wainscotTop - 4 },
        { x: innerX, y: floorTop },
        { x: outerX, y: bottomOuterY },
      ],
      true,
    )

    // Side wall dado rail
    g.fillStyle(PALETTE.dadoRail, 1)
    g.fillPoints(
      [
        { x: outerX, y: wainscotTop + 12 },
        { x: innerX, y: wainscotTop - 4 },
        { x: innerX, y: wainscotTop + 12 },
        { x: outerX, y: wainscotTop + 28 },
      ],
      true,
    )
    g.lineStyle(2.5, PALETTE.outline, 0.6)
    g.strokePoints(
      [
        { x: outerX, y: wainscotTop + 12 },
        { x: innerX, y: wainscotTop - 4 },
        { x: innerX, y: wainscotTop + 12 },
        { x: outerX, y: wainscotTop + 28 },
      ],
      true,
    )

    // Side wall baseboard
    g.fillStyle(PALETTE.baseboard, 1)
    g.fillPoints(
      [
        { x: outerX, y: bottomOuterY - 24 },
        { x: innerX, y: floorTop - 22 },
        { x: innerX, y: floorTop },
        { x: outerX, y: bottomOuterY },
      ],
      true,
    )
    g.lineStyle(2.5, PALETTE.outline, 0.72)
    g.strokePoints(
      [
        { x: outerX, y: bottomOuterY - 24 },
        { x: innerX, y: floorTop - 22 },
        { x: innerX, y: floorTop },
        { x: outerX, y: bottomOuterY },
      ],
      true,
    )

    // Vertical corner seam line
    g.lineStyle(2.5, PALETTE.outlineSoft, 0.52)
    g.lineBetween(innerX, ceilingHeight + 2, innerX, floorTop)
  }

  drawFloor() {
    const g = this.scene.add.graphics()
    g.setDepth(2)

    const { floorTop, sideWallWidth } = ROOM_LAYOUT
    const floorH = GAME_HEIGHT - floorTop

    // Base warm honey-wood floor
    g.fillStyle(PALETTE.floorBase, 1)
    g.fillRect(0, floorTop, GAME_WIDTH, floorH)

    // Perspective wooden floorboards fanning out gently toward the camera
    const plankCount = 12
    const plankColors = [PALETTE.floorBase, PALETTE.floorPlankAlt, PALETTE.floorPlankLight]
    const topStart = sideWallWidth
    const topEnd = GAME_WIDTH - sideWallWidth
    const botStart = -70
    const botEnd = GAME_WIDTH + 70

    for (let i = 0; i < plankCount; i++) {
      const t0 = i / plankCount
      const t1 = (i + 1) / plankCount
      const tx0 = Phaser.Math.Linear(topStart, topEnd, t0)
      const tx1 = Phaser.Math.Linear(topStart, topEnd, t1)
      const bx0 = Phaser.Math.Linear(botStart, botEnd, t0)
      const bx1 = Phaser.Math.Linear(botStart, botEnd, t1)

      g.fillStyle(plankColors[i % plankColors.length], 0.92)
      g.fillPoints(
        [
          { x: tx0, y: floorTop },
          { x: tx1, y: floorTop },
          { x: bx1, y: GAME_HEIGHT },
          { x: bx0, y: GAME_HEIGHT },
        ],
        true,
      )

      // Subtle glossy horizontal plank joints (staggered)
      const joints = i % 2 === 0 ? [0.28, 0.68] : [0.46, 0.85]
      g.lineStyle(2, PALETTE.floorSeam, 0.42)
      for (const jt of joints) {
        const y = floorTop + floorH * jt
        const x0 = Phaser.Math.Linear(tx0, bx0, jt)
        const x1 = Phaser.Math.Linear(tx1, bx1, jt)
        g.lineBetween(x0, y, x1, y)
        // Tiny warm nail dots near seams
        g.fillStyle(PALETTE.floorSeam, 0.4)
        g.fillCircle(x0 + 8, y + 6, 1.8)
        g.fillCircle(x1 - 8, y + 6, 1.8)
      }

      // Soft wood highlight streak
      const hxTop = (tx0 + tx1) * 0.5 - 10
      const hxBot = (bx0 + bx1) * 0.5 - 14
      g.lineStyle(2, 0xfff3de, 0.24)
      g.lineBetween(hxTop, floorTop + 14, hxBot, GAME_HEIGHT - 12)
    }

    // Perspective seam lines between planks
    g.lineStyle(2, PALETTE.floorSeam, 0.55)
    for (let i = 0; i <= plankCount; i++) {
      const t = i / plankCount
      const tx = Phaser.Math.Linear(topStart, topEnd, t)
      const bx = Phaser.Math.Linear(botStart, botEnd, t)
      g.lineBetween(tx, floorTop, bx, GAME_HEIGHT)
    }

    // Side floor skirts (fills triangular corners neatly below angled baseboards)
    g.fillStyle(PALETTE.floorSeam, 0.12)
    g.fillPoints(
      [
        { x: 0, y: floorTop + 56 },
        { x: sideWallWidth, y: floorTop },
        { x: 0, y: floorTop },
      ],
      true,
    )
    g.fillPoints(
      [
        { x: GAME_WIDTH, y: floorTop + 56 },
        { x: GAME_WIDTH - sideWallWidth, y: floorTop },
        { x: GAME_WIDTH, y: floorTop },
      ],
      true,
    )

    // Warm ambient occlusion shadow along back wall baseboard
    g.fillStyle(PALETTE.shadow, 0.14)
    g.fillRect(sideWallWidth, floorTop, GAME_WIDTH - sideWallWidth * 2, 16)
    g.fillStyle(PALETTE.shadow, 0.07)
    g.fillRect(sideWallWidth, floorTop + 16, GAME_WIDTH - sideWallWidth * 2, 14)

    // Crisp floor border line beneath the baseboard
    g.lineStyle(2.5, PALETTE.outline, 0.72)
    g.lineBetween(sideWallWidth, floorTop, GAME_WIDTH - sideWallWidth, floorTop)
    g.lineBetween(0, floorTop + 56, sideWallWidth, floorTop)
    g.lineBetween(GAME_WIDTH - sideWallWidth, floorTop, GAME_WIDTH, floorTop + 56)

    // Cozy subtle edge darkening at very bottom of screen
    g.fillStyle(PALETTE.shadow, 0.06)
    g.fillRect(0, GAME_HEIGHT - 20, GAME_WIDTH, 20)
  }

  drawRug() {
    const g = this.scene.add.graphics()
    g.setDepth(3)

    const cx = 640
    const cy = 574
    const rx = 258
    const ry = 82

    // Soft contact shadow under rug
    g.fillStyle(PALETTE.shadow, 0.18)
    g.fillEllipse(cx, cy + 8, rx * 2 + 12, ry * 2 + 8)

    // Outer braided tassels along left & right edges
    g.fillStyle(PALETTE.cream, 1)
    g.lineStyle(2, PALETTE.outlineSoft, 0.65)
    for (let i = -3; i <= 3; i++) {
      const yOff = i * 16
      const curveX = Math.sqrt(Math.max(0, 1 - (yOff / (ry - 6)) ** 2)) * (rx + 4)
      // Left tassel
      g.fillRoundedRect(cx - curveX - 16, cy + yOff - 4, 18, 8, 4)
      g.strokeRoundedRect(cx - curveX - 16, cy + yOff - 4, 18, 8, 4)
      // Right tassel
      g.fillRoundedRect(cx + curveX - 2, cy + yOff - 4, 18, 8, 4)
      g.strokeRoundedRect(cx + curveX - 2, cy + yOff - 4, 18, 8, 4)
    }

    // Outer mint border oval
    g.fillStyle(PALETTE.mintDark, 1)
    g.fillEllipse(cx, cy, rx * 2, ry * 2)
    g.lineStyle(3, PALETTE.outline, 0.72)
    g.strokeEllipse(cx, cy, rx * 2, ry * 2)

    // Inner soft cream band
    g.fillStyle(PALETTE.cream, 1)
    g.fillEllipse(cx, cy, rx * 2 - 34, ry * 2 - 18)

    // Pastel peach inner center
    g.fillStyle(PALETTE.peach, 0.85)
    g.fillEllipse(cx, cy, rx * 2 - 74, ry * 2 - 38)

    // Center soft highlight ellipse
    g.fillStyle(PALETTE.cream, 0.52)
    g.fillEllipse(cx, cy, rx * 2 - 150, ry * 2 - 72)

    // Cute dashed stitched border ring
    const dots = 34
    g.fillStyle(PALETTE.cream, 0.95)
    for (let i = 0; i < dots; i++) {
      const angle = (i / dots) * Math.PI * 2
      const px = cx + Math.cos(angle) * (rx - 26)
      const py = cy + Math.sin(angle) * (ry - 14)
      g.fillCircle(px, py, 2.7)
    }

    // Subtle tiny center paw motif in soft cream-rose
    const pColor = 0xfdf4eb
    g.fillStyle(pColor, 0.65)
    g.fillEllipse(cx, cy + 5, 28, 18)
    g.fillCircle(cx - 14, cy - 8, 6.5)
    g.fillCircle(cx - 4.5, cy - 13, 6.8)
    g.fillCircle(cx + 5.5, cy - 13, 6.8)
    g.fillCircle(cx + 14.5, cy - 8, 6.5)
  }

  drawWindow() {
    const cx = 640
    const cy = 212
    const w = 266
    const h = 194
    const left = cx - w / 2
    const top = cy - h / 2

    // Outer wall shadow behind window frame
    const back = this.scene.add.graphics()
    back.setDepth(4)
    back.fillStyle(PALETTE.outlineSoft, 0.16)
    back.fillRoundedRect(left - 12, top - 8, w + 24, h + 28, 22)

    // Sky gradient pane
    back.fillGradientStyle(
      PALETTE.skyTop,
      PALETTE.skyTop,
      PALETTE.skyBottom,
      PALETTE.skyBottom,
      1,
    )
    back.fillRoundedRect(left + 8, top + 8, w - 16, h - 16, 14)

    // Distant sun & halo
    back.fillStyle(PALETTE.sunHalo, 0.45)
    back.fillCircle(left + 64, top + 58, 36)
    back.fillStyle(PALETTE.sun, 1)
    back.fillCircle(left + 64, top + 58, 23)

    // Rolling pastel hills clipped mathematically inside the pane (zero mask overhead)
    const outside = this.scene.add.container(0, 0)
    outside.setDepth(5)

    const paneLeft = left + 8
    const paneRight = left + w - 8
    const paneBottom = top + h - 8

    const hills = this.scene.add.graphics()

    // Back hill polygon
    const backHillPts = [{ x: paneLeft, y: paneBottom }]
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      const hx = Phaser.Math.Linear(paneLeft, paneRight, t)
      const hy = paneBottom - 20 - Math.sin(t * Math.PI * 1.15) * 34
      backHillPts.push({ x: hx, y: hy })
    }
    backHillPts.push({ x: paneRight, y: paneBottom })
    hills.fillStyle(PALETTE.hillBack, 1)
    hills.fillPoints(backHillPts, true)

    // Front hill polygon
    const frontHillPts = [{ x: paneLeft, y: paneBottom }]
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      const hx = Phaser.Math.Linear(paneLeft, paneRight, t)
      const hy = paneBottom - 10 - Math.sin((t + 0.35) * Math.PI) * 30
      frontHillPts.push({ x: hx, y: hy })
    }
    frontHillPts.push({ x: paneRight, y: paneBottom })
    hills.fillStyle(PALETTE.hillFront, 1)
    hills.fillPoints(frontHillPts, true)

    // Tiny cute pastel tree puffs nestled on the hills
    hills.fillStyle(0x7fc48a, 1)
    hills.fillCircle(left + 50, top + h - 42, 13)
    hills.fillCircle(left + 62, top + h - 37, 10)
    hills.fillCircle(left + w - 58, top + h - 40, 14)
    hills.fillCircle(left + w - 42, top + h - 34, 10)
    outside.add(hills)

    // Fluffy animated clouds drifting cleanly inside the window pane
    const cloudConfigs = [
      { x: left + 180, y: top + 62, scale: 0.9, speed: 9 },
      { x: left + 82, y: top + 102, scale: 0.68, speed: 6 },
    ]
    for (const cfg of cloudConfigs) {
      const cloud = this.scene.add.graphics()
      cloud.fillStyle(0xffffff, 0.94)
      cloud.fillCircle(0, 0, 16)
      cloud.fillCircle(-15, 5, 11)
      cloud.fillCircle(16, 4, 12)
      cloud.fillCircle(2, -8, 12)
      cloud.fillRoundedRect(-18, 2, 38, 14, 7)
      cloud.setPosition(cfg.x, cfg.y)
      cloud.setScale(cfg.scale)
      outside.add(cloud)
      this.clouds.push({
        gfx: cloud,
        speed: cfg.speed,
        minX: left + 36,
        maxX: left + w - 36,
      })
    }

    // Window frame, glass highlights, mullions, sill & curtains
    const frame = this.scene.add.graphics()
    frame.setDepth(6)

    // Diagonal glossy glass shine
    frame.fillStyle(0xffffff, 0.25)
    frame.fillPoints(
      [
        { x: left + 26, y: top + 12 },
        { x: left + 56, y: top + 12 },
        { x: left + 14, y: top + 110 },
        { x: left + 12, y: top + 72 },
      ],
      true,
    )
    frame.fillPoints(
      [
        { x: left + 180, y: top + 12 },
        { x: left + 196, y: top + 12 },
        { x: left + 128, y: top + h - 14 },
        { x: left + 112, y: top + h - 14 },
      ],
      true,
    )

    // Mullion crossbars
    frame.fillStyle(PALETTE.cream, 1)
    frame.fillRect(cx - 6, top + 6, 12, h - 12)
    frame.fillRect(left + 6, cy - 6, w - 12, 12)
    frame.lineStyle(2, PALETTE.outline, 0.55)
    frame.strokeRect(cx - 6, top + 6, 12, h - 12)
    frame.strokeRect(left + 6, cy - 6, w - 12, 12)

    // Thick outer wooden frame (white-cream)
    frame.lineStyle(16, PALETTE.cream, 1)
    frame.strokeRoundedRect(left + 4, top + 4, w - 8, h - 8, 16)
    frame.lineStyle(3, PALETTE.outline, 0.78)
    frame.strokeRoundedRect(left - 4, top - 4, w + 8, h + 8, 18)
    frame.lineStyle(2.5, PALETTE.outline, 0.6)
    frame.strokeRoundedRect(left + 12, top + 12, w - 24, h - 24, 10)

    // Cozy window sill
    frame.fillStyle(PALETTE.outlineSoft, 0.2)
    frame.fillRoundedRect(left - 18, top + h + 4, w + 36, 14, 7)
    frame.fillStyle(PALETTE.cream, 1)
    frame.fillRoundedRect(left - 18, top + h - 4, w + 36, 18, 8)
    frame.lineStyle(2.5, PALETTE.outline, 0.75)
    frame.strokeRoundedRect(left - 18, top + h - 4, w + 36, 18, 8)

    // Cute tiny potted flower sitting on the window sill!
    const fx = left + w - 42
    const fy = top + h - 4
    frame.fillStyle(PALETTE.terracotta, 1)
    frame.fillPoints(
      [
        { x: fx - 12, y: fy - 18 },
        { x: fx + 12, y: fy - 18 },
        { x: fx + 9, y: fy },
        { x: fx - 9, y: fy },
      ],
      true,
    )
    frame.fillRoundedRect(fx - 14, fy - 22, 28, 6, 3)
    frame.lineStyle(2, PALETTE.outline, 0.72)
    frame.strokeRoundedRect(fx - 14, fy - 22, 28, 6, 3)
    // Stem + leaves + daisy petals
    frame.lineStyle(2.5, PALETTE.leafDark, 1)
    frame.lineBetween(fx, fy - 22, fx, fy - 38)
    frame.fillStyle(PALETTE.leafMid, 1)
    frame.fillEllipse(fx - 8, fy - 28, 12, 6)
    frame.fillEllipse(fx + 8, fy - 30, 12, 6)
    frame.fillStyle(0xffffff, 1)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      frame.fillCircle(fx + Math.cos(a) * 6, fy - 42 + Math.sin(a) * 6, 4.5)
    }
    frame.fillStyle(PALETTE.sun, 1)
    frame.fillCircle(fx, fy - 42, 4.5)

    // Tied-back pastel pink polka-dot curtains
    this.drawCurtain(frame, left - 26, top - 16, h + 18, 'left')
    this.drawCurtain(frame, left + w + 26, top - 16, h + 18, 'right')

    // Curtain rod & rounded finials
    const rodY = top - 20
    frame.fillStyle(PALETTE.woodLight, 1)
    frame.fillRoundedRect(left - 58, rodY - 6, w + 116, 12, 6)
    frame.lineStyle(2.5, PALETTE.outline, 0.78)
    frame.strokeRoundedRect(left - 58, rodY - 6, w + 116, 12, 6)

    for (const fxPos of [left - 62, left + w + 62]) {
      frame.fillStyle(PALETTE.wood, 1)
      frame.fillCircle(fxPos, rodY, 10)
      frame.fillStyle(0xfff0dd, 0.65)
      frame.fillCircle(fxPos - 3, rodY - 3, 3.2)
      frame.lineStyle(2.5, PALETTE.outline, 0.78)
      frame.strokeCircle(fxPos, rodY, 10)
    }
  }

  drawCurtain(g, edgeX, topY, height, side) {
    const dir = side === 'left' ? 1 : -1
    const midY = topY + height * 0.56
    const bottomY = topY + height + 14

    const pts = [
      { x: edgeX - dir * 18, y: topY },
      { x: edgeX + dir * 48, y: topY },
      { x: edgeX + dir * 32, y: topY + height * 0.3 },
      { x: edgeX + dir * 14, y: midY },
      { x: edgeX + dir * 42, y: bottomY - 12 },
      { x: edgeX + dir * 24, y: bottomY },
      { x: edgeX - dir * 20, y: bottomY - 6 },
      { x: edgeX - dir * 26, y: midY },
    ]

    g.fillStyle(PALETTE.curtain, 1)
    g.fillPoints(pts, true)

    // Soft pleat shading
    g.fillStyle(PALETTE.curtainShade, 0.38)
    g.fillPoints(
      [
        { x: edgeX + dir * 10, y: topY + 2 },
        { x: edgeX + dir * 26, y: topY + 2 },
        { x: edgeX + dir * 10, y: midY },
        { x: edgeX + dir * 24, y: bottomY - 4 },
        { x: edgeX + dir * 8, y: bottomY - 4 },
      ],
      true,
    )

    // Cute polka dots
    g.fillStyle(PALETTE.curtainDot, 0.8)
    const dots = [
      [0, 26],
      [18, 42],
      [-6, 62],
      [14, 78],
      [-8, 98],
      [-6, 134],
      [12, 152],
      [-8, 174],
      [18, 182],
    ]
    for (const [dx, dy] of dots) {
      g.fillCircle(edgeX + dir * dx, topY + dy, 3.6)
    }

    // Outer outline
    g.lineStyle(2.5, PALETTE.outline, 0.72)
    g.strokePoints(pts, true)

    // Rounded tie-back ribbon
    g.fillStyle(PALETTE.butter, 1)
    g.fillRoundedRect(
      side === 'left' ? edgeX - 28 : edgeX - 18,
      midY - 7,
      46,
      14,
      7,
    )
    g.lineStyle(2, PALETTE.outline, 0.7)
    g.strokeRoundedRect(
      side === 'left' ? edgeX - 28 : edgeX - 18,
      midY - 7,
      46,
      14,
      7,
    )
  }

  drawSunlight() {
    const g = this.scene.add.graphics()
    g.setDepth(4)

    // Warm sunbeam patch on the wooden floor
    g.fillStyle(PALETTE.sunlight, 0.16)
    g.fillPoints(
      [
        { x: 525, y: ROOM_LAYOUT.floorTop + 8 },
        { x: 755, y: ROOM_LAYOUT.floorTop + 8 },
        { x: 860, y: 635 },
        { x: 465, y: 635 },
      ],
      true,
    )

    // Soft slanted air rays
    g.setDepth(8)
    g.fillStyle(0xfff9db, 0.08)
    g.fillPoints(
      [
        { x: 522, y: 132 },
        { x: 760, y: 132 },
        { x: 860, y: 620 },
        { x: 470, y: 620 },
      ],
      true,
    )
  }

  drawWallArt() {
    const g = this.scene.add.graphics()
    g.setDepth(5)

    // Frame 1 (left, cozy pastel paw print art)
    this.drawFrame(g, 250, 212, 92, 108, PALETTE.cream, PALETTE.lavender)
    g.fillStyle(PALETTE.cream, 0.92)
    g.fillEllipse(250, 224, 30, 22)
    g.fillCircle(234, 203, 7.5)
    g.fillCircle(245, 195, 7.5)
    g.fillCircle(256, 195, 7.5)
    g.fillCircle(266, 203, 7.5)

    // Frame 2 (smaller, sunny meadow picture)
    this.drawFrame(g, 362, 186, 82, 74, PALETTE.cream, PALETTE.sky)
    g.fillStyle(PALETTE.sun, 1)
    g.fillCircle(344, 174, 10)
    g.fillStyle(PALETTE.hillFront, 1)
    g.fillEllipse(362, 216, 62, 34)
    g.fillStyle(PALETTE.pink, 1)
    g.fillCircle(354, 206, 4.5)
    g.fillCircle(376, 209, 4)
    g.fillStyle(PALETTE.cream, 1)
    g.fillCircle(354, 206, 2)
    g.fillCircle(376, 209, 1.8)

    // Small cute light switch near left wainscoting
    g.fillStyle(PALETTE.cream, 1)
    g.fillRoundedRect(142, 302, 24, 34, 6)
    g.lineStyle(2, PALETTE.outline, 0.6)
    g.strokeRoundedRect(142, 302, 24, 34, 6)
    g.fillStyle(PALETTE.wallStripe, 1)
    g.fillRoundedRect(149, 310, 10, 18, 3)
    g.strokeRoundedRect(149, 310, 10, 18, 3)
  }

  drawFrame(g, cx, cy, w, h, frameColor, innerColor) {
    const x = cx - w / 2
    const y = cy - h / 2

    // Little nail & string above frame
    g.lineStyle(2, PALETTE.outlineSoft, 0.55)
    g.lineBetween(cx, y - 16, cx - 22, y)
    g.lineBetween(cx, y - 16, cx + 22, y)
    g.fillStyle(PALETTE.woodDark, 1)
    g.fillCircle(cx, y - 16, 3)

    // Drop shadow
    g.fillStyle(PALETTE.shadow, 0.14)
    g.fillRoundedRect(x + 4, y + 6, w, h, 10)

    // Outer frame
    g.fillStyle(frameColor, 1)
    g.fillRoundedRect(x, y, w, h, 10)
    g.lineStyle(2.5, PALETTE.outline, 0.72)
    g.strokeRoundedRect(x, y, w, h, 10)

    // Inner art mat
    g.fillStyle(innerColor, 1)
    g.fillRoundedRect(x + 9, y + 9, w - 18, h - 18, 6)
    g.lineStyle(2, PALETTE.outline, 0.35)
    g.strokeRoundedRect(x + 9, y + 9, w - 18, h - 18, 6)
  }

  drawWallClock() {
    const cx = 928
    const cy = 178
    const r = 40

    const g = this.scene.add.graphics()
    g.setDepth(5)

    // Soft wall shadow
    g.fillStyle(PALETTE.shadow, 0.14)
    g.fillCircle(cx + 3, cy + 5, r + 4)

    // Outer pastel mint rim
    g.fillStyle(PALETTE.mintDark, 1)
    g.fillCircle(cx, cy, r + 4)
    g.lineStyle(2.5, PALETTE.outline, 0.75)
    g.strokeCircle(cx, cy, r + 4)

    // Clock face
    g.fillStyle(PALETTE.cream, 1)
    g.fillCircle(cx, cy, r - 4)
    g.lineStyle(2, PALETTE.outline, 0.35)
    g.strokeCircle(cx, cy, r - 4)

    // Hour tick dots
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2
      const tr = r - 11
      g.fillStyle(i % 3 === 0 ? PALETTE.pinkDark : PALETTE.outlineSoft, 0.85)
      g.fillCircle(cx + Math.cos(a) * tr, cy + Math.sin(a) * tr, i % 3 === 0 ? 3.2 : 1.9)
    }

    // Dynamic hands
    this.hourHand = this.scene.add.graphics().setPosition(cx, cy).setDepth(6)
    this.hourHand.lineStyle(4, PALETTE.outline, 0.9)
    this.hourHand.lineBetween(0, 2, 0, -17)

    this.minuteHand = this.scene.add.graphics().setPosition(cx, cy).setDepth(6)
    this.minuteHand.lineStyle(3, PALETTE.outlineSoft, 0.95)
    this.minuteHand.lineBetween(0, 3, 0, -24)

    this.secondHand = this.scene.add.graphics().setPosition(cx, cy).setDepth(6)
    this.secondHand.lineStyle(1.8, PALETTE.pinkDark, 0.9)
    this.secondHand.lineBetween(0, 5, 0, -26)

    // Center cap
    const cap = this.scene.add.graphics().setDepth(7)
    cap.fillStyle(PALETTE.bellGold, 1)
    cap.fillCircle(cx, cy, 4.5)
    cap.lineStyle(1.5, PALETTE.outline, 0.8)
    cap.strokeCircle(cx, cy, 4.5)

    this.updateClockHands()
  }

  updateClockHands() {
    if (!this.hourHand) return
    const now = new Date()
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000
    const minutes = now.getMinutes() + seconds / 60
    const hours = (now.getHours() % 12) + minutes / 60

    this.hourHand.setRotation((hours / 12) * Math.PI * 2)
    this.minuteHand.setRotation((minutes / 60) * Math.PI * 2)
    this.secondHand.setRotation((seconds / 60) * Math.PI * 2)
  }

  drawBunting() {
    const g = this.scene.add.graphics()
    g.setDepth(6)

    const colors = [
      PALETTE.pink,
      PALETTE.butter,
      PALETTE.mint,
      PALETTE.sky,
      PALETTE.lavender,
      PALETTE.peach,
    ]

    this.drawGarlandArc(g, 58, 92, 430, 82, 42, 7, colors)
    this.drawGarlandArc(g, 850, 82, 1222, 92, 42, 7, colors.slice().reverse())
  }

  drawGarlandArc(g, x0, y0, x1, y1, sag, count, colors) {
    const points = []
    const steps = 20
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const x = Phaser.Math.Linear(x0, x1, t)
      const y = Phaser.Math.Linear(y0, y1, t) + Math.sin(t * Math.PI) * sag
      points.push({ x, y })
    }

    // String
    g.lineStyle(2.5, PALETTE.outlineSoft, 0.65)
    g.strokePoints(points, false)

    // Pennant flags
    for (let i = 0; i < count; i++) {
      const tA = (i + 0.14) / count
      const tB = (i + 0.86) / count
      const tM = (i + 0.5) / count

      const ax = Phaser.Math.Linear(x0, x1, tA)
      const ay = Phaser.Math.Linear(y0, y1, tA) + Math.sin(tA * Math.PI) * sag
      const bx = Phaser.Math.Linear(x0, x1, tB)
      const by = Phaser.Math.Linear(y0, y1, tB) + Math.sin(tB * Math.PI) * sag
      const mx = Phaser.Math.Linear(x0, x1, tM)
      const my = Phaser.Math.Linear(y0, y1, tM) + Math.sin(tM * Math.PI) * sag + 28

      const tri = [
        { x: ax, y: ay },
        { x: bx, y: by },
        { x: mx, y: my },
      ]
      g.fillStyle(colors[i % colors.length], 0.95)
      g.fillPoints(tri, true)
      g.lineStyle(2, PALETTE.outline, 0.58)
      g.strokePoints(tri, true)
    }
  }

  createDustMotes() {
    for (let i = 0; i < 12; i++) {
      const x = Phaser.Math.Between(480, 820)
      const y = Phaser.Math.Between(160, 580)
      const mote = this.scene.add.graphics()
      mote.setDepth(9)
      mote.fillStyle(0xfffbe6, 0.72)
      mote.fillCircle(0, 0, Phaser.Math.FloatBetween(1.8, 3.8))
      mote.setPosition(x, y)
      mote.setAlpha(Phaser.Math.FloatBetween(0.25, 0.65))

      this.motes.push({
        gfx: mote,
        baseX: x,
        baseY: y,
        ampX: Phaser.Math.FloatBetween(8, 22),
        ampY: Phaser.Math.FloatBetween(6, 16),
        speed: Phaser.Math.FloatBetween(0.45, 0.95),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      })
    }
  }

  update(time, delta) {
    const dt = delta / 1000

    // Drift fluffy clouds gently across the window with soft edge fades
    for (const cloud of this.clouds) {
      cloud.gfx.x += cloud.speed * dt
      if (cloud.gfx.x > cloud.maxX) {
        cloud.gfx.x = cloud.minX
      }
      const fadeIn = Phaser.Math.Clamp((cloud.gfx.x - cloud.minX) / 28, 0, 1)
      const fadeOut = Phaser.Math.Clamp((cloud.maxX - cloud.gfx.x) / 28, 0, 1)
      cloud.gfx.setAlpha(Math.min(fadeIn, fadeOut) * 0.94)
    }

    // Float warm dust motes in the sunlight
    const t = time / 1000
    for (const mote of this.motes) {
      mote.gfx.x = mote.baseX + Math.sin(t * mote.speed + mote.phase) * mote.ampX
      mote.gfx.y = mote.baseY + Math.cos(t * mote.speed * 0.8 + mote.phase) * mote.ampY
      mote.gfx.alpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.4 + mote.phase))
    }

    // Keep wall clock live
    this.updateClockHands()
  }
}
