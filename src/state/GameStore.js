/**
 * Single source of truth for the game. No Phaser and no DOM: the scene and the
 * HTML HUD subscribe to it. Saves itself shortly after each change.
 */
import { createDefaultState, parseSave, validateSave } from './schema.js'

export const SAVE_KEY = 'barrio-peludito:save:v1'
export const BACKUP_KEY = 'barrio-peludito:save:backup'
const SAVE_DELAY_MS = 300

/** localStorage, or null when the browser blocks it (reading the property throws). */
export function getBrowserStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function createGameStore({ storage, saveDelayMs = SAVE_DELAY_MS }) {
  const listeners = new Set()
  const flushHooks = new Set()
  let state = validateSave(createDefaultState()).state
  let notice = storage ? null : 'unavailable'
  let writable = Boolean(storage)
  let backedUpNewerSave = false
  let dirty = false
  let timer = null

  const notify = (reason) => listeners.forEach((listener) => listener(state, reason))

  function scheduleSave() {
    dirty = true
    clearTimeout(timer)
    timer = setTimeout(flush, saveDelayMs)
  }

  function write() {
    clearTimeout(timer)
    if (!dirty || !writable) return
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(state))
      dirty = false
      if (notice === 'failed') {
        notice = null
        notify('status')
      }
    } catch {
      if (notice !== 'failed') {
        notice = 'failed'
        notify('status')
      }
    }
  }

  function flush() {
    flushHooks.forEach((hook) => hook())
    write()
  }

  function backup(raw, key = BACKUP_KEY) {
    try {
      storage.setItem(key, raw)
      return true
    } catch {
      return false
    }
  }

  function load() {
    let raw
    try {
      raw = storage.getItem(SAVE_KEY)
    } catch {
      writable = false
      notice = 'unavailable'
      return
    }
    if (raw === null) {
      scheduleSave() // first visit
      return
    }

    const result = parseSave(raw)
    if (result.ok) {
      state = result.state
      if (result.migratedFrom) {
        backup(raw, `${BACKUP_KEY}:v${result.migratedFrom}`) // allows going back
        scheduleSave()
      }
      if (result.problems.length === 0) return
      notice = 'repaired'
    } else {
      notice = result.reason === 'newer-version' ? 'newer-version' : 'corrupt'
    }

    // Never overwrite data we could not read fully unless a copy was kept
    const copied = backup(raw)
    if (notice === 'newer-version') {
      writable = false
      backedUpNewerSave = copied
    } else if (copied) {
      scheduleSave()
    } else {
      writable = false
      notice = 'failed'
    }
  }

  if (storage) load()

  return {
    getState: () => state,
    /** null, or 'unavailable' | 'failed' | 'corrupt' | 'repaired' | 'newer-version' */
    getNotice: () => notice,

    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    /** Runs before a forced save, to collect values that are not stored on every change. */
    onBeforeFlush(hook) {
      flushHooks.add(hook)
      return () => flushHooks.delete(hook)
    },

    /** Changes a copy of the state. Invalid results are rejected as a whole. */
    update(recipe) {
      const draft = structuredClone(state)
      recipe(draft)
      const result = validateSave(draft)
      if (!result.ok || result.problems.length > 0) {
        console.error('Cambio de estado rechazado', result.problems ?? result.message)
        return false
      }
      if (JSON.stringify(result.state) === JSON.stringify(state)) return true

      result.state.progress.updatedAt = new Date().toISOString()
      state = result.state
      scheduleSave()
      notify('change')
      return true
    },

    /** Replaces the whole game (import or new game) and saves at once. */
    replace(nextState, reason) {
      // A newer save may be overwritten by explicit choice, and only if it was backed up
      if (backedUpNewerSave) writable = true
      if (writable) notice = null // old load warnings no longer apply
      state = structuredClone(nextState)
      dirty = true
      notify(reason)
      write()
    },

    /** Follows a save written by another tab, so a stale tab cannot overwrite it. */
    adoptExternal(raw) {
      const result = parseSave(raw)
      if (!result.ok && result.reason === 'newer-version') {
        // Another tab runs a newer game: stop writing so this one cannot downgrade the save
        writable = false
        notice = 'newer-version'
        notify('status')
        return
      }
      if (!result.ok || result.problems.length > 0) return
      clearTimeout(timer)
      dirty = false
      state = result.state
      notify('external')
    },

    flush,
  }
}
