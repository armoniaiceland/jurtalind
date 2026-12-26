import { Hono } from 'hono'
import { contextStorage } from 'hono/context-storage'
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
import { postlisti } from './routes/postlisti'
import { sidur } from './routes/sidur'
import { dagatal } from './routes/dagatal'
import { raektun } from './routes/raektun'
import { greina } from './routes/greina'
import { leikur } from './routes/leikur'
import { kort } from './routes/kort'
import { kvillasidur, KVILLASIDA_LAGMARK, notkun } from './routes/notkun'
import { leidarvisar } from './routes/leidarvisar'
import { saekjaTexta } from './lib/vefur'
import { takaAfrit } from './lib/afrit'
import { baekur } from './lib/baekur'
import { sitemapXml, VEFUR } from './lib/seo'
import { ENSKAR_SLODIR } from './i18n'
import { enSlod, TUNGUMALSHAUS } from './lib/tungumal'
import { erThydd, erThyttEfni } from './lib/thydingar'
import type { Env } from './env'

const app = new Hono<AppEnv>()
app.use(contextStorage())
// Tungumálið kemur frá fetch-umbúðunum neðst (/en-slóðir), aldrei beint frá vafranum.
app.use('*', async (c, next) => {
  c.set('tungumal', c.req.raw.headers.get(TUNGUMALSHAUS) === 'en' ? 'en' : 'is')
  await next()
})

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

// www.jurtalind.is vísar á jurtalind.is og http á https, í einu skrefi (staðbundin þróun undanskilin).
const STADBUNDID = new Set(['localhost', '127.0.0.1'])
app.use('*', async (c, next) => {
  const url = new URL(c.req.url)
  const www = url.hostname.startsWith('www.')
  const http = url.protocol === 'http:' && !STADBUNDID.has(url.hostname)
  // Slóð sem endar á / (önnur en forsíðan) vísar á sömu slóð án skástriksins.
  const skastrik = (c.req.method === 'GET' || c.req.method === 'HEAD') && url.pathname.length > 1 && url.pathname.endsWith('/')
  if (www || http || skastrik) {
    if (www) url.hostname = url.hostname.slice(4)
    if (http) url.protocol = 'https:'
    if (skastrik) url.pathname = url.pathname.replace(/\/+$/, '') || '/'
    return c.redirect(url.toString(), 301)
  }
  await next()
})

// Hono JSX getur ekki skrifað <!DOCTYPE html>; án þess fer vafrinn í „quirks mode“.
app.use('*', async (c, next) => {
  await next()
  if (!(c.res.headers.get('content-type') ?? '').startsWith('text/html')) return
  const texti = await c.res.text()
  if (texti.startsWith('<!DOCTYPE')) return
  const haus = new Headers(c.res.headers)
  haus.delete('content-length')
  c.res = new Response('<!DOCTYPE html>' + texti, { status: c.res.status, headers: haus })
})

app.use('*', async (c, next) => {
  await next()
  c.header('Content-Security-Policy', CSP)
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
  c.header('X-Frame-Options', 'DENY')
  if (new URL(c.req.url).protocol === 'https:') c.header('Strict-Transport-Security', 'max-age=31536000')
})

app.use('/admin/*', sammaUppruni)
app.use('/admin', sammaUppruni)
app.route('/admin', adminApp)

app.use('/api/*', sammaUppruni, krefjastInnskraningar)
app.route('/api', api)

app.route('/m', midlar)
for (const slod of KYRRAR_SLODIR) app.get(slod, (c) => kyrrt.fetch(c.req.raw, c.env, c.executionCtx))

app.get('/robots.txt', (c) => c.text(`User-agent: *\nDisallow: /admin\nDisallow: /api\nDisallow: /eyda/\n\nSitemap: ${VEFUR}/sitemap.xml\n`))

// Vefkort fyrir leitarvélar (SPEC.md 6j): fastar síður og allt birt efni.
const FASTAR = ['/', '/jurtir', '/nytjajurtir', '/eitradar-plontur', '/fridadar-plontur', '/grasalaeknir', '/skra', '/greina', '/dagatal', '/raektun', '/notkun', '/kort', '/leikir', '/leikur', '/greinar', '/greinar?gerd=greinar', '/greinar?gerd=uppskriftir', '/baekur', '/baekur?flokkur=nyrri', '/grasavis', '/grasakarfan', '/taktu-thatt', '/spurningar', '/innsending', '/boka', '/um', '/s', '/personuvernd', '/myndaheimildir']
app.get('/sitemap.xml', async (c) => {
  const db = c.env.DB
  type R = { slod: string; breytt: string | null }
  const [teg, grein, upp, sid, spil] = await Promise.all(
    [
      "SELECT '/jurtir/' || slug AS slod, updated_at AS breytt FROM tegundir WHERE stada = 'birt' AND sida = 1 ORDER BY slug",
      "SELECT '/greinar/' || slug AS slod, updated_at AS breytt FROM greinar WHERE stada = 'birt' ORDER BY slug",
      "SELECT '/uppskriftir/' || slug AS slod, updated_at AS breytt FROM uppskriftir WHERE stada = 'birt' ORDER BY slug",
      "SELECT '/s/' || slug AS slod, updated_at AS breytt FROM sidur WHERE stada = 'birt' ORDER BY slug",
      "SELECT '/grasavis/' || slug AS slod, updated_at AS breytt FROM spil WHERE stada = 'birt' ORDER BY slug",
    ].map((q) => db.prepare(q).all<R>().then((r) => r.results)),
  )
  const kvillar = (await kvillasidur(db)).filter((k) => k.faerslur.length >= KVILLASIDA_LAGMARK)
  const faerslur = [
    ...FASTAR.map((slod) => ({ slod })),
    ...kvillar.map((k) => ({ slod: `/notkun/${k.slod}` })),
    ...Array.from({ length: 12 }, (_, i) => ({ slod: `/dagatal/${i + 1}` })),
    ...Array.from({ length: 12 }, (_, i) => ({ slod: `/raektun/${i + 1}` })),
    ...baekur.map((b) => ({ slod: `/baekur/${b.slug}` })),
    ...teg,
    ...grein,
    ...upp,
    ...sid,
    ...spil,
  ]
  // Enski vefurinn (SPEC.md 4a): sömu síður undir /en, aðeins þýddar tegundir.
  const thytt = (s: string) =>
    s.startsWith('/jurtir/') ? erThydd(s.slice(8))
    : s.startsWith('/greinar/') ? erThyttEfni('greinar', s.slice(9))
    : s.startsWith('/uppskriftir/') ? erThyttEfni('uppskriftir', s.slice(13))
    : true
  const enskar = faerslur.filter((f) => ENSKAR_SLODIR.test(f.slod) && thytt(f.slod))
  faerslur.push(...enskar.map((f) => ({ ...f, slod: enSlod(f.slod) })))
  return c.body(sitemapXml(faerslur), 200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' })
})

app.route('/', skra)
app.route('/', samskipti)
app.route('/', timabokun)
app.route('/', postlisti)
app.route('/', sidur)
app.route('/', greina)
app.route('/', dagatal)
app.route('/', raektun)
app.route('/', leikur)
app.route('/', kort)
app.route('/', notkun)
app.route('/', leidarvisar)
app.route('/', opinbert)

app.notFound(async (c) => ekkiFundid(c, await saekjaTexta(c.env.DB)))

/**
 * Enski vefurinn (SPEC.md 4a): /en/… er afgreitt eins og /… en á ensku. Innri tenglar í
 * HTML fá /en fyrir framan, svo ekki þarf að breyta hverju sniðmáti. Síður sem eru ekki
 * til á ensku vísa á íslensku síðuna.
 */
async function afgreida(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (!maSkyndiminni(req)) return ytriTenglar(await afgreidaMal(req, env, ctx))
  const minni = caches.default
  const til = await minni.match(req)
  if (til) return til
  const svar = ytriTenglar(await afgreidaMal(req, env, ctx))
  const geymt = tilGeymslu(svar)
  if (!geymt) return svar
  const [a, b] = svar.body ? svar.body.tee() : [null, null]
  ctx.waitUntil(minni.put(req, new Response(b, { status: svar.status, headers: geymt })))
  return new Response(a, svar)
}

/**
 * Skyndiminni á Cloudflare-netinu (SPEC.md 2): opinberar síður eru geymdar í `SIDA_SEK` sekúndur
 * og myndir, letur og aðrar skrár eins lengi og Cache-Control þeirra segir. Ekki admin, api,
 * leit (`?q=`), innskráðir notendur (Access-kaka), Range-beiðnir né svör með no-store/private.
 */
const SIDA_SEK = 300
function maSkyndiminni(req: Request): boolean {
  if (req.method !== 'GET' || req.headers.has('range')) return false
  const url = new URL(req.url)
  if (STADBUNDID.has(url.hostname) || url.hostname.endsWith('.test')) return false
  if (/^\/(en\/)?(admin|api|eyda)(\/|$)/.test(url.pathname) || url.searchParams.has('q')) return false
  return !/CF_Authorization=/.test(req.headers.get('cookie') ?? '')
}
function tilGeymslu(svar: Response): Headers | null {
  if (svar.status !== 200 || svar.headers.has('set-cookie')) return null
  const cc = svar.headers.get('cache-control') ?? ''
  if (/no-store|private|no-cache/.test(cc)) return null
  const h = new Headers(svar.headers)
  if ((h.get('content-type') ?? '').startsWith('text/html') || !/max-age=\d+/.test(cc)) h.set('cache-control', `public, max-age=${SIDA_SEK}`)
  return h
}

/**
 * Tenglar á aðra vefi opnast í nýjum glugga (SPEC.md 4). Þetta er gert hér, á öllum
 * HTML-síðum, svo ekki þurfi að muna það í hverju sniðmáti eða Markdown-texta.
 */
const EIGIN_VEFIR = /^(www\.)?jurtalind\.is$/
export function ytriTenglar(svar: Response): Response {
  if (!(svar.headers.get('content-type') ?? '').startsWith('text/html')) return svar
  return new HTMLRewriter()
    .on('a[href^="http://"], a[href^="https://"]', {
      element(e: Element) {
        let hysill: string
        try {
          hysill = new URL(e.getAttribute('href') ?? '').hostname
        } catch {
          return
        }
        if (EIGIN_VEFIR.test(hysill) || hysill === 'localhost') return
        e.setAttribute('target', '_blank')
        const rel = new Set((e.getAttribute('rel') ?? '').split(/\s+/).filter(Boolean))
        rel.add('noopener')
        e.setAttribute('rel', [...rel].join(' '))
      },
    })
    .transform(svar)
}

async function afgreidaMal(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(req.url)
  const haus = new Headers(req.headers)
  haus.delete(TUNGUMALSHAUS)
  const m = /^\/en(\/.*)?$/.exec(url.pathname)
  if (!m) return app.fetch(new Request(req, { headers: haus }), env, ctx)
  const slod = m[1] && m[1] !== '/' ? m[1].replace(/\/$/, '') : '/'
  const ensk = ENSKAR_SLODIR.test(slod) || /^\/(m|myndir|skjol|fonts)\//.test(slod) || KYRRAR_SLODIR.includes(slod)
  if (!ensk) return Response.redirect(new URL(slod + url.search, url).toString(), 301)
  haus.set(TUNGUMALSHAUS, 'en')
  const innri = new URL(slod + url.search, url)
  const svar = await app.fetch(new Request(innri, { method: req.method, headers: haus, body: req.body, redirect: 'manual' }), env, ctx)
  const stadur = svar.headers.get('location')
  if (stadur?.startsWith('/') && !stadur.startsWith('//')) {
    const h = new Headers(svar.headers)
    h.set('location', enSlod(stadur))
    return new Response(svar.body, { status: svar.status, headers: h })
  }
  if (!(svar.headers.get('content-type') ?? '').startsWith('text/html')) return svar
  const umrita = (attr: string) => ({
    element(e: Element) {
      const v = e.getAttribute(attr)
      // Tenglar á íslenska vefinn (tungumálaskiptin, hreflang) eru merktir og látnir vera.
      if (e.hasAttribute('data-is')) {
        e.removeAttribute('data-is')
        return
      }
      if (v) e.setAttribute(attr, enSlod(v))
    },
  })
  return new HTMLRewriter().on('a[href]', umrita('href')).on('form[action]', umrita('action')).transform(svar)
}

export default {
  fetch: afgreida,
  // Vikulegt afrit af D1 í R2 (SPEC.md, kafli 8; tímasetningin er í wrangler.jsonc).
  async scheduled(_c: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(takaAfrit(env.DB, env.MEDIA).then((lykill) => console.log(`Afrit vistað: ${lykill}`)))
  },
} satisfies ExportedHandler<Env>
