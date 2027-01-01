/** Rules of "Legal". No Phaser here, so they can be tested with node --test. */
export const STAMP_KINDS = 5
export const LIVES = 3
export const POINTS_PER_STAMP = 10

/** Difficulty for a document, given how many were already approved. */
export function levelFor(done) {
  const cols = done < 3 ? 2 : 3
  const rows = done < 7 ? 2 : 3
  const count = Math.min(2 + Math.floor(done / 2), cols * rows)
  const kinds = Math.min(2 + Math.floor(done / 3), STAMP_KINDS)
  const seconds = Math.round(count * Math.max(1.4, 3.2 - done * 0.12) + 3)
  return { cols, rows, count, kinds, seconds }
}

/** The model document: one entry per slot, a stamp kind or null. */
export function createDocument(level, random = Math.random) {
  const slots = Array(level.cols * level.rows).fill(null)
  const free = slots.map((_, index) => index)
  for (let n = 0; n < level.count; n++) {
    const [index] = free.splice(Math.floor(random() * free.length), 1)
    slots[index] = Math.floor(random() * level.kinds)
  }
  return slots
}

export const timeBonus = (secondsLeft) => Math.max(0, Math.floor(secondsLeft)) * 2
