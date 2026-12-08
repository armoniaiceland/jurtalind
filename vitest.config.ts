import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

export default defineConfig(async () => {
  const migrations = await readD1Migrations('./migrations')
  return {
    plugins: [
      cloudflareTest({
        main: './src/index.ts',
        wrangler: { configPath: './wrangler.jsonc' },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            ACCESS_TEAM_DOMAIN: 'profun.cloudflareaccess.com',
            ACCESS_AUD: 'profun-aud',
            ACCESS_NETFONG: 'stefan@tolvuadstod.is, Vetrarkvold@gmail.com',
            TURNSTILE_SITEKEY: 'profun-sitekey',
            TURNSTILE_SECRET: 'profun-leyndarmal',
          },
        },
      }),
    ],
    test: { setupFiles: ['./test/setup.ts'] },
  }
})
