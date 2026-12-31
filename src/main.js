import './style.css'
import Phaser from 'phaser'
import { INITIAL_COINS } from './game/constants.js'
import { createGameConfig } from './game/config.js'

const coinElement = document.querySelector('#coin-count')
if (coinElement) {
  coinElement.textContent = String(INITIAL_COINS)
}

const game = new Phaser.Game(createGameConfig('game-container'))

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game.destroy(true)
  })
}
