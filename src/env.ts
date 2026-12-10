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
  /** Cloudflare Turnstile (ruslvörn á formum lesenda). Án þeirra eru formin lokuð í framleiðslu. */
  TURNSTILE_SITEKEY?: string
  TURNSTILE_SECRET?: string
  /** Cloudflare Email Routing (`send_email`): tilkynningar um tímabókanir (SPEC.md 6i). */
  POSTUR?: SendEmail
  /** Sendandi tilkynninga, á léni þar sem Email Routing er virkt, t.d. bokanir@jurtalind.is. */
  POSTUR_FRA?: string
  /** Kommuaðskilin netföng sem fá tilkynningu; verða að vera staðfest í Email Routing. */
  TILKYNNING_NETFONG?: string
}

export type AppEnv = { Bindings: Env }
