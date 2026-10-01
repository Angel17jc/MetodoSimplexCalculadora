import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'

import configuracionVite from './vite.config.ts'

export default mergeConfig(
  configuracionVite,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      // e2e/ es de Playwright (npm run test:e2e)
      exclude: [...configDefaults.exclude, 'e2e/**'],
    },
  }),
)
