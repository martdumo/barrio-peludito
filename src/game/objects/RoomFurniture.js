import { PALETTE } from '../constants.js'

/**
 * Draws cozy room furnishings and decor:
 * - Plush lavender-and-peach pet bed
 * - Warm floor lamp
 * - Floating wall shelf with pastel books, jar & trailing vine
 * - Lush potted plant with gentle swaying animation
 * - Woven toy basket with striped ball
 * - Ceramic food & water bowls
 * - Small wooden stool with a mug
 */
export class RoomFurniture {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene
    this.drawWallShelf()
    this.drawFloorLamp()
    this.drawPetBed()
    this.drawToyBasket()
    this.drawMiniStool()
    this.drawPetBowls()
    this.drawPottedPlant()
  }

  drawWallShelf() {
    const x = 1015
    const y = 278
    const w = 152

    const g = this.scene.add.graphics()
    g.setDepth(6)

    // Wall shadow beneath shelf
    g.fillStyle(PALETTE.shadow, 0.14)
    g.fillRoundedRect(x - w / 2 + 4, y + 10, w, 14, 6)

    // Wooden brackets
    g.fillStyle(PALETTE.woodDark, 1)
    g.fillRoundedRect(x - 52, y + 8, 12, 22, 4)
    g.fillRoundedRect(x + 40, y + 8, 12, 22, 4)
    g.lineStyle(2, PALETTE.outline, 0.7)
    g.strokeRoundedRect(x - 52, y + 8, 12, 22, 4)
    g.strokeRoundedRect(x + 40, y + 8, 12, 22, 4)

    // Books on left side of shelf
    const books = [
      { bx: x - 62, bw: 15, bh: 40, color: PALETTE.pink },
      { bx: x - 46, bw: 13, bh: 34, color: PALETTE.butter },
      { bx: x - 32, bw: 16, bh: 44, color: PALETTE.sky },
    ]
    for (const b of books) {
      g.fillStyle(b.color, 1)
      g.fillRoundedRect(b.bx, y - b.bh, b.bw, b.bh, 3)
      g.fillStyle(PALETTE.cream, 0.65)
      g.fillRect(b.bx + 2, y - b.bh + 7, b.bw - 4, 4)
      g.lineStyle(2, PALETTE.outline, 0.72)
      g.strokeRoundedRect(b.bx, y - b.bh, b.bw, b.bh, 3)
    }

    // Tilted pastel book leaning against the stack
    g.fillStyle(PALETTE.lavender, 1)
    const tilted = [
      { x: x - 14, y: y - 1 },
      { x: x - 3, y: y - 34 },
      { x: x + 9, y: y - 30 },
      { x: x - 2, y: y - 1 },
    ]
    g.fillPoints(tilted, true)
    g.lineStyle(2, PALETTE.outline, 0.72)
    g.strokePoints(tilted, true)

    // Tiny ceramic jar with heart
    g.fillStyle(PALETTE.cream, 1)
    g.fillRoundedRect(x + 18, y - 28, 22, 28, 6)
    g.fillStyle(PALETTE.mintDark, 1)
    g.fillRoundedRect(x + 16, y - 33, 26, 7, 3)
    g.lineStyle(2, PALETTE.outline, 0.72)
    g.strokeRoundedRect(x + 18, y - 28, 22, 28, 6)
    g.strokeRoundedRect(x + 16, y - 33, 26, 7, 3)
    g.fillStyle(PALETTE.pink, 1)
    g.fillCircle(x + 29, y - 14, 4.5)

    // Mini succulent pot with cute trailing vine
    g.fillStyle(PALETTE.terracotta, 1)
    g.fillRoundedRect(x + 48, y - 19, 20, 19, 4)
    g.lineStyle(2, PALETTE.outline, 0.7)
    g.strokeRoundedRect(x + 48, y - 19, 20, 19, 4)
    g.fillStyle(PALETTE.leafMid, 1)
    g.fillCircle(x + 53, y - 23, 6)
    g.fillCircle(x + 62, y - 24, 6.5)
    g.fillCircle(x + 58, y - 29, 5.5)
    // Vine drooping over shelf edge
    g.lineStyle(2, PALETTE.leafDark, 1)
    g.lineBetween(x + 65, y - 18, x + 70, y + 18)
    g.fillStyle(PALETTE.leafLight, 1)
    g.fillEllipse(x + 71, y + 2, 9, 5)
    g.fillEllipse(x + 66, y + 14, 9, 5)
    g.fillEllipse(x + 72, y + 26, 8, 5)

    // Shelf plank
    g.fillStyle(PALETTE.woodLight, 1)
    g.fillRoundedRect(x - w / 2, y, w, 13, 6)
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokeRoundedRect(x - w / 2, y, w, 13, 6)
  }

  drawFloorLamp() {
    const x = 114
    const baseY = 474

    const g = this.scene.add.graphics()
    g.setDepth(12)

    // Warm soft halo emitted from lampshade
    g.fillStyle(PALETTE.sunlight, 0.16)
    g.fillCircle(x, baseY - 196, 82)
    g.fillStyle(PALETTE.sunlight, 0.12)
    g.fillCircle(x, baseY - 196, 52)

    // Floor contact shadow
    g.fillStyle(PALETTE.shadow, 0.22)
    g.fillEllipse(x + 4, baseY + 4, 68, 22)

    // Lamp stand pole
    g.fillStyle(PALETTE.woodLight, 1)
    g.fillRoundedRect(x - 5, baseY - 180, 10, 174, 4)
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokeRoundedRect(x - 5, baseY - 180, 10, 174, 4)

    // Decorative wood bead
    g.fillStyle(PALETTE.cream, 1)
    g.fillCircle(x, baseY - 115, 7)
    g.strokeCircle(x, baseY - 115, 7)

    // Weighted circular base
    g.fillStyle(PALETTE.wood, 1)
    g.fillEllipse(x, baseY - 2, 54, 18)
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokeEllipse(x, baseY - 2, 54, 18)
    g.fillStyle(PALETTE.woodLight, 1)
    g.fillEllipse(x, baseY - 6, 40, 12)

    // Warm scalloped lampshade
    const shade = [
      { x: x - 26, y: baseY - 226 },
      { x: x + 26, y: baseY - 226 },
      { x: x + 44, y: baseY - 166 },
      { x: x - 44, y: baseY - 166 },
    ]
    g.fillStyle(PALETTE.butter, 1)
    g.fillPoints(shade, true)
    // Shade warm inner glow bottom ellipse
    g.fillStyle(0xfff7cf, 0.85)
    g.fillEllipse(x, baseY - 166, 86, 16)
    g.fillStyle(PALETTE.peach, 0.35)
    g.fillPoints(
      [
        { x: x - 26, y: baseY - 226 },
        { x: x - 6, y: baseY - 226 },
        { x: x - 12, y: baseY - 166 },
        { x: x - 44, y: baseY - 166 },
      ],
      true,
    )
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokePoints(shade, true)

    // Cute tiny pull chain
    g.lineStyle(1.8, PALETTE.outlineSoft, 0.8)
    g.lineBetween(x + 12, baseY - 162, x + 12, baseY - 144)
    g.fillStyle(PALETTE.bellGold, 1)
    g.fillCircle(x + 12, baseY - 142, 3.5)
  }

  drawPetBed() {
    const cx = 258
    const cy = 446

    const g = this.scene.add.graphics()
    g.setDepth(11)

    // Contact shadow on floor
    g.fillStyle(PALETTE.shadow, 0.22)
    g.fillEllipse(cx + 2, cy + 28, 224, 52)

    // Wooden tiny legs
    for (const lx of [cx - 72, cx + 60]) {
      g.fillStyle(PALETTE.woodDark, 1)
      g.fillRoundedRect(lx, cy + 16, 14, 18, 5)
      g.lineStyle(2, PALETTE.outline, 0.75)
      g.strokeRoundedRect(lx, cy + 16, 14, 18, 5)
    }

    // Back headboard (scalloped pastel lavender)
    g.fillStyle(PALETTE.lavenderDark, 1)
    g.fillRoundedRect(cx - 98, cy - 68, 196, 86, 26)
    g.lineStyle(3, PALETTE.outline, 0.78)
    g.strokeRoundedRect(cx - 98, cy - 68, 196, 86, 26)

    // Tufted inner cushion panel
    g.fillStyle(PALETTE.lavender, 1)
    g.fillRoundedRect(cx - 86, cy - 56, 172, 62, 20)
    g.fillStyle(PALETTE.cream, 0.35)
    g.fillCircle(cx - 42, cy - 34, 4.5)
    g.fillCircle(cx, cy - 34, 4.5)
    g.fillCircle(cx + 42, cy - 34, 4.5)

    // Outer bolster rim
    g.fillStyle(PALETTE.lavender, 1)
    g.fillRoundedRect(cx - 102, cy - 18, 204, 46, 22)
    g.lineStyle(3, PALETTE.outline, 0.78)
    g.strokeRoundedRect(cx - 102, cy - 18, 204, 46, 22)

    // Cozy cream mattress pad inside
    g.fillStyle(PALETTE.cream, 1)
    g.fillEllipse(cx, cy - 8, 168, 38)

    // Plump stitched pillow
    g.fillStyle(0xffffff, 1)
    g.fillRoundedRect(cx - 64, cy - 42, 74, 34, 14)
    g.fillStyle(PALETTE.pink, 0.65)
    g.fillCircle(cx - 27, cy - 25, 5.5)
    g.lineStyle(2.4, PALETTE.outline, 0.72)
    g.strokeRoundedRect(cx - 64, cy - 42, 74, 34, 14)

    // Folded quilted peach blanket
    g.fillStyle(PALETTE.peach, 1)
    g.fillRoundedRect(cx - 12, cy - 24, 96, 44, 16)
    g.fillStyle(PALETTE.peachDark, 0.35)
    g.fillRoundedRect(cx - 12, cy + 4, 96, 16, 10)
    // Cream rolled blanket top trim
    g.fillStyle(PALETTE.cream, 1)
    g.fillRoundedRect(cx - 12, cy - 26, 22, 46, 10)
    g.lineStyle(2.4, PALETTE.outline, 0.75)
    g.strokeRoundedRect(cx - 12, cy - 24, 96, 44, 16)
    g.strokeRoundedRect(cx - 12, cy - 26, 22, 46, 10)
    // Tiny quilted diamond stitches
    g.lineStyle(1.5, PALETTE.cream, 0.7)
    g.lineBetween(cx + 26, cy - 14, cx + 62, cy + 10)
    g.lineBetween(cx + 62, cy - 14, cx + 26, cy + 10)
  }

  drawToyBasket() {
    const cx = 426
    const cy = 446

    const g = this.scene.add.graphics()
    g.setDepth(11)

    // Contact shadow
    g.fillStyle(PALETTE.shadow, 0.2)
    g.fillEllipse(cx, cy + 18, 86, 24)

    // Striped pastel ball peeking out
    const bx = cx - 10
    const by = cy - 14
    g.fillStyle(PALETTE.sky, 1)
    g.fillCircle(bx, by, 18)
    g.fillStyle(PALETTE.butter, 1)
    g.fillEllipse(bx, by, 12, 34)
    g.fillStyle(0xffffff, 0.5)
    g.fillCircle(bx - 6, by - 6, 4.5)
    g.lineStyle(2.2, PALETTE.outline, 0.75)
    g.strokeCircle(bx, by, 18)

    // Tiny bone/plush ear toy peeking out on right
    g.fillStyle(PALETTE.pink, 1)
    g.fillRoundedRect(cx + 6, cy - 26, 18, 28, 8)
    g.lineStyle(2, PALETTE.outline, 0.72)
    g.strokeRoundedRect(cx + 6, cy - 26, 18, 28, 8)

    // Woven basket body
    const pts = [
      { x: cx - 36, y: cy - 6 },
      { x: cx + 36, y: cy - 6 },
      { x: cx + 30, y: cy + 20 },
      { x: cx - 30, y: cy + 20 },
    ]
    g.fillStyle(PALETTE.woodLight, 1)
    g.fillPoints(pts, true)

    // Weave lines
    g.lineStyle(1.8, PALETTE.woodDark, 0.58)
    g.lineBetween(cx - 34, cy + 4, cx + 34, cy + 4)
    g.lineBetween(cx - 32, cy + 12, cx + 32, cy + 12)
    for (const vx of [-20, -6, 8, 22]) {
      g.lineBetween(cx + vx, cy - 4, cx + vx * 0.85, cy + 19)
    }
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokePoints(pts, true)

    // Basket top rim
    g.fillStyle(PALETTE.wood, 1)
    g.fillRoundedRect(cx - 40, cy - 10, 80, 10, 5)
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokeRoundedRect(cx - 40, cy - 10, 80, 10, 5)
  }

  drawMiniStool() {
    const cx = 816
    const cy = 446

    const g = this.scene.add.graphics()
    g.setDepth(11)

    // Shadow
    g.fillStyle(PALETTE.shadow, 0.18)
    g.fillEllipse(cx, cy + 20, 74, 20)

    // Stool legs
    g.lineStyle(7, PALETTE.woodDark, 1)
    g.lineBetween(cx - 18, cy - 2, cx - 26, cy + 18)
    g.lineBetween(cx + 18, cy - 2, cx + 26, cy + 18)
    g.lineStyle(2, PALETTE.outline, 0.75)
    g.lineBetween(cx - 21, cy - 2, cx - 29, cy + 18)
    g.lineBetween(cx + 21, cy - 2, cx + 29, cy + 18)

    // Round stool top cushion
    g.fillStyle(PALETTE.woodLight, 1)
    g.fillEllipse(cx, cy - 4, 62, 20)
    g.lineStyle(2.5, PALETTE.outline, 0.78)
    g.strokeEllipse(cx, cy - 4, 62, 20)

    // Cute knit pastel cushion pad
    g.fillStyle(PALETTE.mint, 1)
    g.fillEllipse(cx, cy - 8, 52, 16)
    g.lineStyle(2, PALETTE.outline, 0.65)
    g.strokeEllipse(cx, cy - 8, 52, 16)

    // Tiny cozy mug on top
    g.fillStyle(PALETTE.cream, 1)
    g.fillRoundedRect(cx - 9, cy - 28, 18, 18, 4)
    g.lineStyle(2, PALETTE.outline, 0.72)
    g.strokeRoundedRect(cx - 9, cy - 28, 18, 18, 4)
    g.strokeCircle(cx + 10, cy - 19, 4.5)
    g.fillStyle(PALETTE.pink, 0.85)
    g.fillCircle(cx, cy - 19, 3.5)
  }

  drawPetBowls() {
    const cx = 928
    const cy = 456

    const g = this.scene.add.graphics()
    g.setDepth(11)

    // Soft pastel placement mat
    g.fillStyle(PALETTE.shadow, 0.14)
    g.fillRoundedRect(cx - 56, cy - 12, 114, 34, 14)
    g.fillStyle(PALETTE.mint, 0.92)
    g.fillRoundedRect(cx - 56, cy - 15, 112, 32, 14)
    g.lineStyle(2, PALETTE.outline, 0.58)
    g.strokeRoundedRect(cx - 56, cy - 15, 112, 32, 14)

    // Food bowl (left)
    this.drawSingleBowl(g, cx - 25, cy, PALETTE.pink, 'food')
    // Water bowl (right)
    this.drawSingleBowl(g, cx + 25, cy, PALETTE.sky, 'water')
  }

  drawSingleBowl(g, x, y, color, type) {
    const body = [
      { x: x - 20, y: y - 4 },
      { x: x + 20, y: y - 4 },
      { x: x + 23, y: y + 10 },
      { x: x - 23, y: y + 10 },
    ]
    g.fillStyle(color, 1)
    g.fillPoints(body, true)
    g.lineStyle(2.2, PALETTE.outline, 0.75)
    g.strokePoints(body, true)

    // Bowl rim
    g.fillStyle(PALETTE.cream, 1)
    g.fillEllipse(x, y - 5, 40, 13)
    g.lineStyle(2, PALETTE.outline, 0.72)
    g.strokeEllipse(x, y - 5, 40, 13)

    if (type === 'food') {
      g.fillStyle(0xb57b4a, 1)
      g.fillEllipse(x, y - 5, 30, 8)
      // Tiny kibble mounds
      g.fillStyle(0xc98d59, 1)
      for (const [dx, dy] of [[-7, -6], [0, -8], [7, -6], [-3, -4], [4, -4]]) {
        g.fillCircle(x + dx, y + dy, 3.2)
      }
    } else {
      g.fillStyle(0x7fd4f7, 0.92)
      g.fillEllipse(x, y - 5, 30, 8)
      g.fillStyle(0xffffff, 0.75)
      g.fillEllipse(x - 6, y - 6, 10, 3)
    }

    // Little dot emblem on front
    g.fillStyle(PALETTE.cream, 0.9)
    g.fillCircle(x, y + 3.5, 2.8)
  }

  drawPottedPlant() {
    const cx = 1094
    const baseY = 468

    // Shadow & terracotta pot
    const pot = this.scene.add.graphics()
    pot.setDepth(12)

    pot.fillStyle(PALETTE.shadow, 0.22)
    pot.fillEllipse(cx + 4, baseY + 6, 102, 28)

    const potBody = [
      { x: cx - 38, y: baseY - 62 },
      { x: cx + 38, y: baseY - 62 },
      { x: cx + 29, y: baseY + 4 },
      { x: cx - 29, y: baseY + 4 },
    ]
    pot.fillStyle(PALETTE.terracotta, 1)
    pot.fillPoints(potBody, true)

    // Subtle cream zigzag stripe on pot
    pot.lineStyle(3, PALETTE.cream, 0.65)
    pot.strokePoints(
      [
        { x: cx - 30, y: baseY - 28 },
        { x: cx - 18, y: baseY - 38 },
        { x: cx - 6, y: baseY - 28 },
        { x: cx + 6, y: baseY - 38 },
        { x: cx + 18, y: baseY - 28 },
        { x: cx + 30, y: baseY - 38 },
      ],
      false,
    )

    // Right side shading
    pot.fillStyle(PALETTE.terracottaShade, 0.32)
    pot.fillPoints(
      [
        { x: cx + 12, y: baseY - 60 },
        { x: cx + 38, y: baseY - 60 },
        { x: cx + 29, y: baseY + 3 },
        { x: cx + 8, y: baseY + 3 },
      ],
      true,
    )

    pot.lineStyle(2.8, PALETTE.outline, 0.78)
    pot.strokePoints(potBody, true)

    // Rounded pot rim + visible soil
    pot.fillStyle(PALETTE.terracotta, 1)
    pot.fillRoundedRect(cx - 44, baseY - 76, 88, 18, 7)
    pot.strokeRoundedRect(cx - 44, baseY - 76, 88, 18, 7)
    pot.fillStyle(0x7c533b, 1)
    pot.fillEllipse(cx, baseY - 74, 72, 12)

    // Swaying foliage container anchored at top of soil
    const leaves = this.scene.add.container(cx, baseY - 74)
    leaves.setDepth(13)

    const lg = this.scene.add.graphics()

    // Stems
    lg.lineStyle(5, PALETTE.leafDark, 1)
    lg.lineBetween(0, 0, -44, -76)
    lg.lineBetween(0, 0, 42, -88)
    lg.lineBetween(0, 0, -8, -118)
    lg.lineBetween(0, 0, 26, -42)
    lg.lineBetween(0, 0, -34, -36)

    // Lush layered cartoon leaves
    this.drawLeaf(lg, -46, -80, 44, 24, -0.62, PALETTE.leafDark)
    this.drawLeaf(lg, 44, -90, 46, 25, 0.56, PALETTE.leafDark)
    this.drawLeaf(lg, -6, -124, 52, 28, -1.52, PALETTE.leafMid)
    this.drawLeaf(lg, -34, -40, 38, 22, -0.28, PALETTE.leafMid)
    this.drawLeaf(lg, 28, -46, 40, 22, 0.3, PALETTE.leafLight)
    this.drawLeaf(lg, 0, -76, 42, 26, -1.1, PALETTE.leafLight)

    // Tiny cute coral blossom bud accent
    lg.fillStyle(PALETTE.pink, 1)
    lg.fillCircle(24, -64, 7)
    lg.fillStyle(PALETTE.butter, 1)
    lg.fillCircle(24, -64, 3)

    leaves.add(lg)

    // Gentle living room breeze sway
    this.scene.tweens.add({
      targets: leaves,
      rotation: { from: -0.025, to: 0.028 },
      duration: 2800,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    })
  }

  drawLeaf(g, x, y, w, h, angle, color) {
    const pts = []
    const steps = 16
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      // Slightly pointed tip on +x side
      const taper = 1 + 0.16 * Math.cos(a)
      const lx = Math.cos(a) * (w / 2) * taper
      const ly = Math.sin(a) * (h / 2)
      pts.push({
        x: x + lx * cos - ly * sin,
        y: y + lx * sin + ly * cos,
      })
    }
    g.fillStyle(color, 1)
    g.fillPoints(pts, true)
    g.lineStyle(2.4, PALETTE.outline, 0.65)
    g.strokePoints(pts, true)

    // Delicate midrib vein
    const vx0 = x - cos * (w * 0.36)
    const vy0 = y - sin * (w * 0.36)
    const vx1 = x + cos * (w * 0.34)
    const vy1 = y + sin * (w * 0.34)
    g.lineStyle(1.8, 0xe7fce8, 0.62)
    g.lineBetween(vx0, vy0, vx1, vy1)
  }
}
