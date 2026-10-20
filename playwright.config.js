import { defineConfig, devices } from '@playwright/test'

/**
 * Configuration Playwright (tests E2E navigateur).
 *
 * - `webServer` démarre `npm run dev` (Vite, port 8000 strictPort) et attend
 *   `http://localhost:8000`. Si un serveur est déjà lancé, il est réutilisé.
 * - Les tests unitaires Vitest ne sont pas concernés ici.
 */
export default defineConfig({
    testDir: './tests/e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 2 : undefined,
    reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
    timeout: 30_000,
    expect: { timeout: 5_000 },
    use: {
        baseURL: 'http://localhost:8000',
        locale: 'fr-FR',
        timezoneId: 'Europe/Paris',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'off',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: {
        command: 'npm run dev',
        url: 'http://localhost:8000',
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
    },
})
