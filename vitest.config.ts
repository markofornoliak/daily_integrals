import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/cas/**/*.ts', 'src/lib/verifier.ts'],
      exclude: ['src/cas/types.ts'],
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90, perFile: true },
    },
  },
})
