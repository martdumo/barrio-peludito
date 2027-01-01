import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
  // node_modules/ and .git/ are ignored by default
  globalIgnores(['dist/']),

  js.configs.recommended,

  {
    rules: {
      // Catches missing imports, such as "Phaser is not defined"
      'no-undef': 'error',
    },
  },

  // Game code runs in the browser
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
  },

  // Config files run in Node
  {
    files: ['*.config.js'],
    languageOptions: { globals: globals.node },
  },
])
