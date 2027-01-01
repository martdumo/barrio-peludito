/**
 * Pet needs: 0 to 100, higher is better. Pure functions over `state.pet`.
 * Decay is computed from timestamps, so running it twice never counts time twice.
 */
export const NEEDS = ['hunger', 'hygiene', 'fun', 'energy']
export const LOW_NEED = 30
export const FULL_NEED = 95

const DECAY_PER_MINUTE = { hunger: 1, hygiene: 0.7, fun: 1.2, energy: 0.8 }
// A longer gap means the player was away: slower, capped and never below the floor
const AWAY_AFTER_MINUTES = 2
const AWAY_RATE = 0.1
const AWAY_MAX_MINUTES = 480
const AWAY_FLOOR = 30

const CARE_EFFECTS = {
  feed: { hunger: 30 },
  bath: { hygiene: 40 },
  play: { fun: 25, energy: -5 },
  nap: { energy: 10 },
  pet: { fun: 3 },
  trick: { fun: 6, energy: -3 },
  minigame: { fun: 15, energy: -4 },
}

const limit = (value) => Math.min(100, Math.max(0, Math.round(value * 100) / 100))

export function tickNeeds(pet, now = Date.now()) {
  const minutes = Math.max(0, (now - Date.parse(pet.needsAt)) / 60000)
  const away = minutes > AWAY_AFTER_MINUTES
  const played = away ? Math.min(minutes, AWAY_MAX_MINUTES) * AWAY_RATE : minutes

  for (const need of NEEDS) {
    const value = pet.needs[need]
    const next = value - DECAY_PER_MINUTE[need] * played
    pet.needs[need] = limit(away ? Math.max(next, Math.min(value, AWAY_FLOOR)) : next)
  }
  pet.needsAt = new Date(now).toISOString()
}

export function applyCare(pet, care, now = Date.now()) {
  tickNeeds(pet, now)
  for (const [need, amount] of Object.entries(CARE_EFFECTS[care])) {
    pet.needs[need] = limit(pet.needs[need] + amount)
  }
}

/** Derived, never stored: mostly the average, but one neglected need weighs in. */
export function happiness(needs) {
  const values = NEEDS.map((need) => needs[need])
  const average = values.reduce((sum, value) => sum + value, 0) / values.length
  return Math.round(0.6 * average + 0.4 * Math.min(...values))
}

export function lowestNeed(needs) {
  return NEEDS.reduce((lowest, need) => (needs[need] < needs[lowest] ? need : lowest))
}
