import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 150000,
  use: { baseURL: 'http://127.0.0.1:4381/Portfolio/', channel: 'chrome' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4381',
    url: 'http://127.0.0.1:4381/Portfolio/',
    reuseExistingServer: true,
  },
})
