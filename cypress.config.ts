import { defineConfig } from 'cypress';

const parsePositiveInteger = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const uiBaseUrl = process.env.DEMOBLAZE_BASE_URL ?? 'https://www.demoblaze.com';
const apiBaseUrl = process.env.DEMOBLAZE_API_URL ?? 'https://api.demoblaze.com';

export default defineConfig({
  allowCypressEnv: false,
  defaultCommandTimeout: 12_000,
  requestTimeout: 12_000,
  responseTimeout: 20_000,
  pageLoadTimeout: 40_000,
  viewportWidth: 1440,
  viewportHeight: 900,
  video: false,
  screenshotOnRunFailure: true,
  retries: {
    runMode: 1,
    openMode: 0,
  },
  expose: {
    apiUrl: apiBaseUrl,
    apiTimeoutMs: parsePositiveInteger(process.env.API_TIMEOUT_MS, 12_000),
  },
  e2e: {
    baseUrl: uiBaseUrl,
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.cy.ts',
    testIsolation: true,
  },
});
