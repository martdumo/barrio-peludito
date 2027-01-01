/**
 * HTML side of the game: coins, stats, pet name, and save file buttons.
 * Reads from the store and never touches Phaser.
 */
import { createDefaultState, parseSave } from '../state/schema.js'

const FILE_NAME = 'barrio-peludito-save.json'
const MAX_FILE_BYTES = 512 * 1024

const NOTICES = {
  unavailable: 'Este navegador no deja guardar. Exportá tu partida para no perderla.',
  failed: 'No se pudo guardar. Exportá tu partida para no perderla.',
  corrupt: 'La partida guardada estaba dañada: empezaste una nueva y se guardó una copia.',
  repaired: 'Se corrigieron datos inválidos de la partida. Quedó una copia de la original.',
  'newer-version': 'Tu partida es de una versión más nueva. No se va a sobrescribir.',
}
// These stay on screen: the game keeps running but progress is not being saved
const STICKY = new Set(['unavailable', 'failed', 'newer-version'])

export function initHud(store) {
  const byId = (id) => document.getElementById(id)
  const coinPill = byId('coin-pill')
  const coinCount = byId('coin-count')
  const statClicks = byId('stat-clicks')
  const statTricks = byId('stat-tricks')
  const toast = byId('toast')
  const fileInput = byId('import-file')
  let toastTimer = null

  function showMessage(text, { error = false, sticky = false } = {}) {
    clearTimeout(toastTimer)
    toast.textContent = text
    toast.dataset.tone = error ? 'error' : 'info'
    if (!sticky) {
      toastTimer = setTimeout(() => (toast.textContent = ''), error ? 7000 : 3500)
    }
  }

  function showNotice() {
    const notice = store.getNotice()
    if (notice) showMessage(NOTICES[notice], { error: true, sticky: STICKY.has(notice) })
  }

  function render(state) {
    coinCount.textContent = String(state.coins)
    coinPill.setAttribute('aria-label', `Monedas: ${state.coins}`)
    statClicks.textContent = String(state.progress.stats.petClicks)
    statTricks.textContent = String(state.progress.stats.tricks)
    document.querySelectorAll('.pet-name').forEach((node) => {
      node.textContent = state.pet.name
    })
  }

  function exportSave() {
    store.flush()
    const blob = new Blob([JSON.stringify(store.getState(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = FILE_NAME
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    showMessage('Partida exportada.')
  }

  const rejectImport = (why) =>
    showMessage(`No se importó: ${why}. Tu partida no cambió.`, { error: true })

  async function importSave() {
    const file = fileInput.files[0]
    fileInput.value = '' // so choosing the same file again still fires "change"
    if (!file) return
    if (file.size > MAX_FILE_BYTES) return rejectImport('el archivo es demasiado grande')

    let text
    try {
      text = await file.text()
    } catch {
      return rejectImport('no se pudo leer el archivo')
    }
    const result = parseSave(text)
    if (!result.ok) return rejectImport(result.message)
    if (result.problems.length > 0) {
      return rejectImport(`hay un dato inválido en "${result.problems[0]}"`)
    }
    if (!window.confirm('¿Reemplazar tu partida actual por la del archivo?')) return

    store.replace(result.state, 'import')
    showMessage('Partida importada.')
    showNotice()
  }

  function newGame() {
    const question =
      '¿Empezar una partida nueva? Se borra la actual. Si querés conservarla, exportala antes.'
    if (!window.confirm(question)) return
    store.replace(createDefaultState(), 'reset')
    showMessage('Empezaste una partida nueva.')
    showNotice()
  }

  function onButton(id, action) {
    const button = byId(id)
    const handler = (event) => {
      // After a mouse or touch click, drop focus so SPACE does the trick instead of pressing it again
      if (event.detail > 0) button.blur()
      action()
    }
    button.addEventListener('click', handler)
    return () => button.removeEventListener('click', handler)
  }

  const cleanups = [
    onButton('export-button', exportSave),
    onButton('import-button', () => fileInput.click()),
    onButton('reset-button', newGame),
    store.subscribe((state, reason) => {
      if (reason === 'status') showNotice()
      else render(state)
    }),
  ]
  fileInput.addEventListener('change', importSave)

  render(store.getState())
  showNotice()

  return () => {
    clearTimeout(toastTimer)
    fileInput.removeEventListener('change', importSave)
    cleanups.forEach((cleanup) => cleanup())
  }
}
