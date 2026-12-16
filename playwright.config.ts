import { defineConfig, devices } from '@playwright/test'
import { defineBddConfig, cucumberReporter } from 'playwright-bdd'

const baseURL = 'http://127.0.0.1:4181'
const scenarios = defineBddConfig({
  features: 'tests/bdd/*.feature',
  steps: 'tests/bdd/steps.ts',
})

export default defineConfig({
  forbidOnly: true,
  reporter: [['dot'], ['html', { open: 'never' }], ['junit', { outputFile: 'reports/junit.xml' }],
    cucumberReporter('json', { outputFile: 'reports/cucumber.json' })],
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    ...['Desktop Chrome', 'Pixel 7'].map(name => ({
      name, testDir: 'tests', testMatch: 'portfolio.spec.ts', use: devices[name],
    })),
    ...['Desktop Chrome', 'Pixel 7'].map(name => ({ name: 'BDD ' + name, testDir: scenarios, use: devices[name] })),
  ],
  webServer: { command: 'vite preview --host 127.0.0.1 --port 4181 --strictPort --bypass-lock', url: baseURL },
})
