import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // В задании указано имя constructor.pl.tsx.
  testMatch: '**/*.pl.tsx',

  fullyParallel: false,

  reporter: 'html',

  use: {
    baseURL: 'http://localhost:4000',
    trace: 'on-first-retry'
  },

  webServer: {
    command: 'npm run start -- --no-open',
    url: 'http://localhost:4000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome']
      }
    }
  ]
});
