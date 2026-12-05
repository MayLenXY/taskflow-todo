import { defineConfig } from '@playwright/test'

const localUrl = 'http://127.0.0.1:5173'

export default defineConfig({
  testDir: './tests/e2e',
  workers: 2,
  use: {
    baseURL: localUrl,
    browserName: 'chromium',
    timezoneId: 'UTC',
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173 --strictPort',
    url: localUrl,
    reuseExistingServer: !process.env.CI,
  },
})
