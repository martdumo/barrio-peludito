import assert from 'node:assert/strict'
import test from 'node:test'
import { BACKUP_KEY, SAVE_KEY, createGameStore } from '../src/state/GameStore.js'
import { createDefaultState, parseSave } from '../src/state/schema.js'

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
  const raw = saveWith({ schemaVersion: 2 })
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
