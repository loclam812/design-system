import { defineConfig, devices } from '@playwright/test'

// Firefox and WebKit start each page slower, so a loaded machine passes the default limits.
const slower = { timeout: 90_000, expect: { timeout: 15_000 } }

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4179', ...devices['Desktop Chrome'], reducedMotion: 'reduce' },
  projects: [
    { name: 'chromium' },
    { name: 'firefox', testMatch: 'forced-colors.spec.ts', use: { browserName: 'firefox' }, ...slower },
    // The engine of Safari.
    { name: 'webkit', testMatch: 'appearance.spec.ts', use: { browserName: 'webkit' }, ...slower },
  ],
  webServer: { command: 'pnpm exec vite preview --port 4179 --strictPort', url: 'http://localhost:4179', reuseExistingServer: !process.env.CI },
})
