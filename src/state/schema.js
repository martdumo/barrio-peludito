/**
 * Shape of a saved game and the only validator for it.
 * Used when loading from localStorage, when importing a file and on every update.
 */
import { GAME_HEIGHT, GAME_WIDTH, INITIAL_COINS, PET_CONFIG, PET_NAME } from '../game/constants.js'
import { clampToWalkArea } from '../game/navigation/walkArea.js'
import { NEEDS } from './needs.js'

export const GAME_ID = 'barrio-peludito'
export const SCHEMA_VERSION = 3

const SPECIES = ['dog']
const MAX_COUNT = 999_999_999
const MAX_NAME_LENGTH = 20
const MAX_ID_LENGTH = 64
const MAX_ITEMS = 500
const STARTING_NEED = 80

const newRecords = () => ({ legal: { highScore: 0, plays: 0 } })
const startingNeeds = () => Object.fromEntries(NEEDS.map((need) => [need, STARTING_NEED]))

/** MIGRATIONS[n] turns a version n save into version n + 1. Add one when the shape changes. */
const MIGRATIONS = {
  // v2 adds needs. The clock starts now, so an old save is not penalised for its age
  1: (save) => ({
    ...save,
    schemaVersion: 2,
    pet: { ...save.pet, needs: startingNeeds(), needsAt: new Date().toISOString() },
  }),
  // v3 adds minigame records
  2: (save) => ({ ...save, schemaVersion: 3, minigames: newRecords() }),
}

export function createDefaultState(now = new Date()) {
  const timestamp = now.toISOString()
  return {
    game: GAME_ID,
    schemaVersion: SCHEMA_VERSION,
    coins: INITIAL_COINS,
    pet: {
      name: PET_NAME,
      species: 'dog',
      position: { x: PET_CONFIG.startX, y: PET_CONFIG.startY },
      appearance: { coat: 'default', accessories: [] },
      needs: startingNeeds(),
      needsAt: timestamp,
    },
    inventory: { furniture: [], clothing: [], food: [] },
    // layout: null = the built-in room; later, a list of { id, x, y }
    room: { id: 'living-room', layout: null },
    minigames: newRecords(),
    progress: {
      createdAt: timestamp,
      updatedAt: timestamp,
      stats: { petClicks: 0, tricks: 0 },
    },
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isCount = (value) => Number.isInteger(value) && value >= 0 && value <= MAX_COUNT
const isText = (value, max) => typeof value === 'string' && value.trim() !== '' && value.length <= max
const isId = (value) => isText(value, MAX_ID_LENGTH)
const isDate = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value))
const isWithin = (value, max) => Number.isFinite(value) && value >= 0 && value <= max
const isStack = (item) => isObject(item) && isId(item.id) && isCount(item.quantity) && item.quantity > 0
const isPlacement = (item) =>
  isObject(item) && isId(item.id) && isWithin(item.x, GAME_WIDTH) && isWithin(item.y, GAME_HEIGHT)

const fail = (reason, message) => ({ ok: false, reason, message })

/**
 * @returns {{ok: false, reason: string, message: string} |
 *   {ok: true, state: object, problems: string[], migratedFrom: number | null}}
 * `state` is always safe to use: invalid fields are replaced by defaults and
 * listed in `problems`. Loading accepts it; importing rejects any problem.
 */
export function validateSave(input) {
  if (!isObject(input) || input.game !== GAME_ID) {
    return fail('not-a-save', 'el archivo no es una partida de Barrio Peludito')
  }

  let data = input
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < 1) {
    return fail('bad-version', 'la versión de la partida no es válida')
  }
  if (data.schemaVersion > SCHEMA_VERSION) {
    return fail('newer-version', 'la partida es de una versión más nueva del juego')
  }
  while (data.schemaVersion < SCHEMA_VERSION) {
    const migrate = MIGRATIONS[data.schemaVersion]
    if (!migrate) return fail('bad-version', 'no se puede actualizar esa versión de partida')
    data = migrate(data)
  }

  const defaults = createDefaultState()
  const problems = []

  const pick = (value, isValid, fallback, path) => {
    if (isValid(value)) return value
    problems.push(path)
    return fallback
  }
  const section = (value, path) => pick(value, isObject, {}, path)
  const list = (value, isEntry, copy, path) => {
    const entries = pick(value, (v) => Array.isArray(v) && v.length <= MAX_ITEMS, [], path)
    const valid = entries.filter(isEntry)
    if (valid.length !== entries.length) problems.push(path)
    return valid.map(copy)
  }
  const stacks = (value, path) => list(value, isStack, ({ id, quantity }) => ({ id, quantity }), path)

  const pet = section(data.pet, 'pet')
  const position = section(pet.position, 'pet.position')
  const appearance = section(pet.appearance, 'pet.appearance')
  const needs = section(pet.needs, 'pet.needs')
  const inventory = section(data.inventory, 'inventory')
  const room = section(data.room, 'room')
  const minigames = section(data.minigames, 'minigames')
  const legal = section(minigames.legal, 'minigames.legal')
  const progress = section(data.progress, 'progress')
  const stats = section(progress.stats, 'progress.stats')

  const x = pick(position.x, Number.isFinite, defaults.pet.position.x, 'pet.position.x')
  const y = pick(position.y, Number.isFinite, defaults.pet.position.y, 'pet.position.y')

  const state = {
    game: GAME_ID,
    schemaVersion: SCHEMA_VERSION,
    coins: pick(data.coins, isCount, defaults.coins, 'coins'),
    pet: {
      name: pick(pet.name, (v) => isText(v, MAX_NAME_LENGTH), defaults.pet.name, 'pet.name'),
      species: pick(pet.species, (v) => SPECIES.includes(v), defaults.pet.species, 'pet.species'),
      // Out-of-bounds positions are pulled back onto the floor, not treated as damage
      position: clampToWalkArea({ x, y }),
      appearance: {
        coat: pick(appearance.coat, isId, defaults.pet.appearance.coat, 'pet.appearance.coat'),
        accessories: list(appearance.accessories, isId, (id) => id, 'pet.appearance.accessories'),
      },
      needs: Object.fromEntries(
        NEEDS.map((need) => [
          need,
          pick(needs[need], (v) => isWithin(v, 100), STARTING_NEED, `pet.needs.${need}`),
        ]),
      ),
      needsAt: pick(pet.needsAt, isDate, defaults.pet.needsAt, 'pet.needsAt'),
    },
    inventory: {
      furniture: stacks(inventory.furniture, 'inventory.furniture'),
      clothing: stacks(inventory.clothing, 'inventory.clothing'),
      food: stacks(inventory.food, 'inventory.food'),
    },
    room: {
      id: pick(room.id, isId, defaults.room.id, 'room.id'),
      layout:
        room.layout === null
          ? null
          : list(room.layout, isPlacement, ({ id, x, y }) => ({ id, x, y }), 'room.layout'),
    },
    minigames: {
      legal: {
        highScore: pick(legal.highScore, isCount, 0, 'minigames.legal.highScore'),
        plays: pick(legal.plays, isCount, 0, 'minigames.legal.plays'),
      },
    },
    progress: {
      createdAt: pick(progress.createdAt, isDate, defaults.progress.createdAt, 'progress.createdAt'),
      updatedAt: pick(progress.updatedAt, isDate, defaults.progress.updatedAt, 'progress.updatedAt'),
      stats: {
        petClicks: pick(stats.petClicks, isCount, 0, 'progress.stats.petClicks'),
        tricks: pick(stats.tricks, isCount, 0, 'progress.stats.tricks'),
      },
    },
  }

  const migratedFrom = input.schemaVersion < SCHEMA_VERSION ? input.schemaVersion : null
  return { ok: true, state, problems, migratedFrom }
}

export function parseSave(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    return fail('bad-json', 'el archivo no es un JSON válido o está dañado')
  }
  return validateSave(data)
}
