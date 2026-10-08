import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'

import configuracionVite from './vite.config.ts'

export default mergeConfig(
  configuracionVite,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      // Las pruebas que escriben celda por celda con userEvent pasan de los 5 s por defecto
      // en equipos lentos y en la integración continua.
      testTimeout: 15_000,
      // e2e/ es de Playwright (npm run test:e2e)
      exclude: [...configDefaults.exclude, 'e2e/**'],
    },
  }),
)
