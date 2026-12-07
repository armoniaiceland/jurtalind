export type Env = {
  DB: D1Database
  MEDIA: R2Bucket
  ENVIRONMENT: 'dev' | 'production'
  /** Teymislén Cloudflare Access, t.d. "armonia.cloudflareaccess.com". */
  ACCESS_TEAM_DOMAIN?: string
  /** AUD-tag Access-forritsins fyrir /admin* og /api*. */
  ACCESS_AUD?: string
  /** Kommuaðskilin netföng sem fá aðgang (auk reglunnar í Access sjálfu). */
  ACCESS_NETFONG?: string
}

export type AppEnv = { Bindings: Env }
