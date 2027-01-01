/** Minigame rewards. Pure, so the economy can be tested without Phaser. */
import { applyCare } from './needs.js'

export const MAX_RUN_COINS = 40
export const RECORD_BONUS = 10
const POINTS_PER_COIN = 20
const MAX_BALANCE = 999_999_999

export function coinsFor(score, previousBest) {
  const base = Math.min(MAX_RUN_COINS, Math.floor(score / POINTS_PER_COIN))
  // The first run sets the record but earns no bonus: there was nothing to beat
  const bonus = previousBest > 0 && score > previousBest ? RECORD_BONUS : 0
  return { coins: base + bonus, isRecord: score > previousBest }
}

/** Applies one finished run to a state draft. Call it exactly once per run. */
export function recordRun(save, game, { score, completed }, now = Date.now()) {
  const record = save.minigames[game]
  const { coins, isRecord } = coinsFor(score, record.highScore)
  save.coins = Math.min(MAX_BALANCE, save.coins + coins)
  record.highScore = Math.max(record.highScore, score)
  record.plays += 1
  if (completed > 0) applyCare(save.pet, 'minigame', now)
  return { coins, isRecord, highScore: record.highScore }
}
