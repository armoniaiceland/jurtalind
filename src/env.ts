export type Env = {
  DB: D1Database
  MEDIA: R2Bucket
  ASSETS: Fetcher
  ENVIRONMENT: 'dev' | 'production'
  /** PBKDF2-hash lykilorðsins, sjá src/lib/lykilord.ts og `npm run lykilord`. */
  ADMIN_LYKILORD_HASH?: string
  /** Lykill til að undirrita innskráningarkökuna. */
  SESSION_LYKILL?: string
}

export type AppEnv = { Bindings: Env }
