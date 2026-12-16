import { defineConfig, devices } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'

const baseURL = 'http://127.0.0.1:4181'
const scenarios = defineBddConfig({
  features: 'tests/bdd/*.feature',
  steps: 'tests/bdd/steps.ts',
})

export default defineConfig({
  forbidOnly: true,
  workers: 2,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    ...['Desktop Chrome', 'Pixel 7'].map(name => ({
      name, testDir: 'tests', testMatch: 'portfolio.spec.ts', use: devices[name],
    })),
    { name: 'BDD', testDir: scenarios, use: devices['Pixel 7'] },
  ],
  webServer: { command: 'vite preview --host 127.0.0.1 --port 4181 --strictPort --bypass-lock', url: baseURL },
})
