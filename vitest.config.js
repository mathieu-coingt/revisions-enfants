import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

/**
 * Configuration Vitest (tests unitaires).
 * Les tests vivent dans `tests/unit/`, les E2E Playwright dans `tests/e2e/`
 * (ils sont exclus ici : ils tournent via `npm run test:e2e`).
 */
export default defineConfig({
    plugins: [vue()],
    test: {
        include: ['tests/unit/**/*.spec.js'],
        environment: 'jsdom',
        globals: false,
        restoreMocks: true,
        reporters: ['default'],
        coverage: {
            provider: 'v8',
            include: ['src/**/*.js'],
            reporter: ['text', 'html'],
        },
    },
})
