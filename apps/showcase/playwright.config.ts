import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4179', ...devices['Desktop Chrome'], reducedMotion: 'reduce' },
  webServer: { command: 'pnpm exec vite preview --port 4179 --strictPort', url: 'http://localhost:4179', reuseExistingServer: !process.env.CI },
})
