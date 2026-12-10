import { Hono } from 'hono'
import type { AppEnv } from './env'
import { krefjastInnskraningar, sammaUppruni } from './middleware/auth'
import { adminApp } from './routes/admin'
import { api } from './routes/api'
import { kyrrt, KYRRAR_SLODIR } from './routes/kyrrt'
import { midlar } from './routes/media'
import { ekkiFundid, opinbert } from './routes/public'
import { skra } from './routes/skra'
import { samskipti } from './routes/samskipti'
import { timabokun } from './routes/timabokun'
import { sidur } from './routes/sidur'
import { dagatal } from './routes/dagatal'
import { greina } from './routes/greina'
import { leikur } from './routes/leikur'
import { kort } from './routes/kort'
import { notkun } from './routes/notkun'
import { saekjaTexta } from './lib/vefur'
import { takaAfrit } from './lib/afrit'
import type { Env } from './env'

const app = new Hono<AppEnv>()

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "style-src 'self'",
  // Turnstile (ruslvörn á formum lesenda, SPEC.md 6h) kemur frá challenges.cloudflare.com.
  // Cloudflare Web Analytics (talning heimsókna án vafrakaka) bætir beacon-skriftu inn í síðurnar.
  "script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
  "frame-src https://challenges.cloudflare.com",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

// www.jurtalind.is vísar á jurtalind.is
app.use('*', async (c, next) => {
  const url = new URL(c.req.url)
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4)
    return c.redirect(url.toString(), 301)
  }
  await next()
})

app.use('*', async (c, next) => {
  await next()
  c.header('Content-Security-Policy', CSP)
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
  c.header('X-Frame-Options', 'DENY')
})

app.use('/admin/*', sammaUppruni)
app.use('/admin', sammaUppruni)
app.route('/admin', adminApp)

app.use('/api/*', sammaUppruni, krefjastInnskraningar)
app.route('/api', api)

app.route('/m', midlar)
for (const slod of KYRRAR_SLODIR) app.get(slod, (c) => kyrrt.fetch(c.req.raw, c.env, c.executionCtx))

app.get('/robots.txt', (c) => c.text('User-agent: *\nDisallow: /admin\nDisallow: /api\n'))

app.route('/', skra)
app.route('/', samskipti)
app.route('/', timabokun)
app.route('/', sidur)
app.route('/', greina)
app.route('/', dagatal)
app.route('/', leikur)
app.route('/', kort)
app.route('/', notkun)
app.route('/', opinbert)

app.notFound(async (c) => ekkiFundid(c, await saekjaTexta(c.env.DB)))

export default {
  fetch: app.fetch,
  // Vikulegt afrit af D1 í R2 (SPEC.md, kafli 8; tímasetningin er í wrangler.jsonc).
  async scheduled(_c: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(takaAfrit(env.DB, env.MEDIA).then((lykill) => console.log(`Afrit vistað: ${lykill}`)))
  },
} satisfies ExportedHandler<Env>
