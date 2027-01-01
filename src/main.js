import './style.css'
import Phaser from 'phaser'
import { createGameConfig } from './game/config.js'
import { SAVE_KEY, createGameStore, getBrowserStorage } from './state/GameStore.js'
import { initHud } from './ui/hud.js'

const store = createGameStore({ storage: getBrowserStorage() })
const disposeHud = initHud(store)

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

const game = new Phaser.Game(createGameConfig('game-container', store))

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('pagehide', onPageHide)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('storage', onStorage)
    disposeHud()
    game.destroy(true)
  })
}
