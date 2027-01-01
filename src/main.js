import './style.css'
import Phaser from 'phaser'
import { createGameConfig } from './game/config.js'
import { SAVE_KEY, createGameStore, getBrowserStorage } from './state/GameStore.js'
import { tickNeeds } from './state/needs.js'
import { initHud } from './ui/hud.js'

const store = createGameStore({ storage: getBrowserStorage() })
const commands = new EventTarget() // HUD buttons talk to the scene through this
const disposeHud = initHud(store, commands)

// Needs go down while the window has focus. Time away is applied gently on return
const tick = () => store.update((save) => tickNeeds(save.pet))
const tickIfPlaying = () => {
  if (document.hasFocus()) tick()
}
tick()
const needsTimer = setInterval(tickIfPlaying, 10_000)
window.addEventListener('focus', tick)

// Save pending changes when the tab is hidden or closed, and follow saves made in other tabs
const onPageHide = () => store.flush()
const onVisibilityChange = () => {
  if (document.visibilityState === 'hidden') store.flush()
}
const onStorage = (event) => {
  if (event.key === SAVE_KEY && event.newValue) store.adoptExternal(event.newValue)
}
window.addEventListener('pagehide', onPageHide)
document.addEventListener('visibilitychange', onVisibilityChange)
window.addEventListener('storage', onStorage)

const game = new Phaser.Game(createGameConfig('game-container', store, commands))

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('pagehide', onPageHide)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('focus', tick)
    clearInterval(needsTimer)
    disposeHud()
    game.destroy(true)
  })
}
