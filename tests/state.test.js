import assert from 'node:assert/strict'
import test from 'node:test'
import { BACKUP_KEY, SAVE_KEY, createGameStore } from '../src/state/GameStore.js'
import { applyCare, happiness, tickNeeds } from '../src/state/needs.js'
import { MAX_RUN_COINS, RECORD_BONUS, coinsFor, recordRun } from '../src/state/rewards.js'
import { SCHEMA_VERSION, createDefaultState, parseSave } from '../src/state/schema.js'
import { createDocument, levelFor } from '../src/game/minigames/legalRules.js'

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
  }
}

const saveWith = (changes) => JSON.stringify({ ...createDefaultState(), ...changes })

function open(storage) {
  const store = createGameStore({ storage })
  store.flush()
  return store
}

test('first visit saves the default game', () => {
  const storage = memoryStorage()
  open(storage)
  assert.equal(JSON.parse(storage.data.get(SAVE_KEY)).coins, 100)
})

test('a change survives a reload', () => {
  const storage = memoryStorage()
  const store = open(storage)
  store.update((s) => { s.coins = 250 })
  store.flush()
  assert.equal(open(storage).getState().coins, 250)
})

test('an update that changes nothing does not notify', () => {
  const store = open(memoryStorage())
  let calls = 0
  store.subscribe(() => calls++)
  store.update((s) => { s.coins = 100 })
  assert.equal(calls, 0)
})

test('an invalid update is rejected', (t) => {
  t.mock.method(console, 'error', () => {})
  const store = open(memoryStorage())
  assert.equal(store.update((s) => { s.coins = -5 }), false)
  assert.equal(store.getState().coins, 100)
})

test('corrupt data starts a new game and keeps a copy', () => {
  const storage = memoryStorage({ [SAVE_KEY]: '{"coins": 9' })
  const store = open(storage)
  assert.equal(store.getNotice(), 'corrupt')
  assert.equal(store.getState().coins, 100)
  assert.equal(storage.data.get(BACKUP_KEY), '{"coins": 9')
})

test('invalid fields are repaired and positions pulled onto the floor', () => {
  const pet = { ...createDefaultState().pet, position: { x: -50, y: 9999 } }
  const store = open(memoryStorage({ [SAVE_KEY]: saveWith({ coins: 'mil', pet }) }))
  assert.equal(store.getNotice(), 'repaired')
  assert.equal(store.getState().coins, 100)
  assert.deepEqual(store.getState().pet.position, { x: 118, y: 642 })
})

test('a save from a newer version is never overwritten', () => {
  const raw = saveWith({ schemaVersion: 99 })
  const storage = memoryStorage({ [SAVE_KEY]: raw })
  const store = open(storage)
  store.update((s) => { s.coins = 1 })
  store.flush()
  assert.equal(store.getNotice(), 'newer-version')
  assert.equal(storage.data.get(SAVE_KEY), raw)
})

test('the game keeps working when storage fails', () => {
  const broken = {
    getItem: () => null,
    setItem: () => { throw new Error('QuotaExceededError') },
  }
  const store = open(broken)
  assert.equal(store.update((s) => { s.coins = 7 }), true)
  store.flush()
  assert.equal(store.getState().coins, 7)
  assert.equal(store.getNotice(), 'failed')
  assert.equal(createGameStore({ storage: null }).getNotice(), 'unavailable')
})

test('import rejects other files', () => {
  assert.equal(parseSave('hola').ok, false)
  assert.equal(parseSave('[]').ok, false)
  assert.equal(parseSave('{"name": "barrio-peludito", "version": "0.0.0"}').ok, false)
  assert.equal(parseSave(saveWith({ schemaVersion: '1' })).ok, false)
})

test('import reports wrong types and ranges', () => {
  for (const changes of [{ coins: -1 }, { coins: 1.5 }, { coins: '100' }, { inventory: null }]) {
    assert.ok(parseSave(saveWith(changes)).problems.length > 0, JSON.stringify(changes))
  }
  assert.deepEqual(parseSave(saveWith({})).problems, [])
})

test('replacing the game clears the warning about the old save', () => {
  const storage = memoryStorage({ [SAVE_KEY]: 'roto' })
  const store = open(storage)
  store.replace(createDefaultState(), 'reset')
  assert.equal(store.getNotice(), null)
})

test('a save from another tab is adopted without writing it back', () => {
  const storage = memoryStorage()
  const store = open(storage)
  storage.setItem = () => assert.fail('should not write')
  store.adoptExternal(saveWith({ coins: 900 }))
  store.flush()
  assert.equal(store.getState().coins, 900)
})

function v1Save() {
  const { pet, ...rest } = createDefaultState()
  const { name, species, position, appearance } = pet
  return JSON.stringify({
    ...rest,
    schemaVersion: 1,
    coins: 321,
    pet: { name, species, position, appearance },
  })
}

test('a v1 save migrates to v2 keeping its data', () => {
  const result = parseSave(v1Save())
  assert.deepEqual(result.problems, [])
  assert.equal(result.migratedFrom, 1)
  assert.equal(result.state.schemaVersion, SCHEMA_VERSION)
  assert.equal(result.state.coins, 321)
  assert.equal(result.state.pet.needs.hunger, 80)
})

test('loading a v1 save writes v2 and keeps the original', () => {
  const raw = v1Save()
  const storage = memoryStorage({ [SAVE_KEY]: raw })
  const store = open(storage)
  assert.equal(store.getNotice(), null)
  assert.equal(JSON.parse(storage.data.get(SAVE_KEY)).schemaVersion, SCHEMA_VERSION)
  assert.equal(storage.data.get(`${BACKUP_KEY}:v1`), raw)
})

test('needs outside 0..100 or missing are reported', () => {
  const { pet } = createDefaultState()
  for (const hunger of [-1, 101, '50', null, undefined]) {
    const changed = { ...pet, needs: { ...pet.needs, hunger } }
    const { problems } = parseSave(saveWith({ pet: changed }))
    assert.deepEqual(problems, ['pet.needs.hunger'], String(hunger))
  }
  assert.ok(parseSave(saveWith({ pet: { ...pet, needsAt: 'ayer' } })).problems.length > 0)
})

const petAt = (value) => ({
  needs: { hunger: value, hygiene: value, fun: value, energy: value },
  needsAt: new Date(0).toISOString(),
})

test('needs go down slowly while playing and never below zero', () => {
  const pet = petAt(80)
  tickNeeds(pet, 60_000)
  assert.equal(pet.needs.hunger, 79)
  const empty = petAt(0.1)
  tickNeeds(empty, 60_000)
  assert.equal(empty.needs.fun, 0)
})

test('time away is gentle, capped and has a floor', () => {
  const week = 7 * 24 * 3600 * 1000
  const pet = petAt(100)
  tickNeeds(pet, week)
  assert.equal(pet.needs.hunger, 52)
  const low = petAt(40)
  tickNeeds(low, week)
  assert.equal(low.needs.hunger, 30)
  const veryLow = petAt(10)
  tickNeeds(veryLow, week)
  assert.equal(veryLow.needs.hunger, 10)
})

test('a clock set in the past does not change needs', () => {
  const pet = petAt(50)
  tickNeeds(pet, -60_000)
  assert.equal(pet.needs.hunger, 50)
})

test('care raises its need up to 100, and happiness notices neglect', () => {
  const pet = petAt(90)
  applyCare(pet, 'feed', 0)
  assert.equal(pet.needs.hunger, 100)
  applyCare(pet, 'play', 0)
  assert.equal(pet.needs.energy, 85)
  assert.equal(happiness({ hunger: 100, hygiene: 100, fun: 100, energy: 0 }), 45)
})

test('a v2 save migrates to v3 keeping needs and coins', () => {
  const old = { ...createDefaultState(), schemaVersion: 2, coins: 555 }
  delete old.minigames
  old.pet.needs.fun = 12
  const result = parseSave(JSON.stringify(old))
  assert.deepEqual(result.problems, [])
  assert.equal(result.migratedFrom, 2)
  assert.equal(result.state.coins, 555)
  assert.equal(result.state.pet.needs.fun, 12)
  assert.deepEqual(result.state.minigames, { legal: { highScore: 0, plays: 0 } })
})

test('invalid records are reported', () => {
  for (const highScore of [-1, 1.5, '10', null]) {
    const minigames = { legal: { highScore, plays: 0 } }
    const { problems } = parseSave(saveWith({ minigames }))
    assert.deepEqual(problems, ['minigames.legal.highScore'], String(highScore))
  }
})

test('coins are capped and the bonus needs a previous record', () => {
  assert.deepEqual(coinsFor(0, 0), { coins: 0, isRecord: false })
  assert.deepEqual(coinsFor(400, 0), { coins: 20, isRecord: true })
  assert.deepEqual(coinsFor(400, 300), { coins: 20 + RECORD_BONUS, isRecord: true })
  assert.deepEqual(coinsFor(400, 500), { coins: 20, isRecord: false })
  assert.equal(coinsFor(100_000, 0).coins, MAX_RUN_COINS)
})

test('a finished run pays coins, keeps the best score and adds fun', () => {
  const store = open(memoryStorage())
  store.update((s) => { recordRun(s, 'legal', { score: 200, completed: 3 }) })
  store.update((s) => { recordRun(s, 'legal', { score: 100, completed: 0 }) })
  const { coins, minigames, pet } = store.getState()
  assert.equal(coins, 115)
  assert.deepEqual(minigames.legal, { highScore: 200, plays: 2 })
  assert.equal(Math.round(pet.needs.fun), 95)
})

test('difficulty only goes up and documents match their level', () => {
  let previous = levelFor(0)
  for (let done = 0; done < 30; done++) {
    const level = levelFor(done)
    assert.ok(level.count >= previous.count && level.kinds >= previous.kinds, `doc ${done}`)
    const slots = createDocument(level)
    assert.equal(slots.length, level.cols * level.rows)
    assert.equal(slots.filter((kind) => kind !== null).length, level.count)
    assert.ok(slots.every((kind) => kind === null || kind < level.kinds))
    previous = level
  }
})

test('a tab with an older game stops writing when a newer one saves', () => {
  const storage = memoryStorage()
  const store = open(storage)
  const newer = saveWith({ schemaVersion: 99 })
  storage.setItem(SAVE_KEY, newer)
  store.adoptExternal(newer)
  store.update((s) => { s.coins = 1 })
  store.flush()
  assert.equal(storage.data.get(SAVE_KEY), newer)
})
