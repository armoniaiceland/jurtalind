// Mánaðarpósturinn (SPEC.md 6m): skráning með tvöfaldri staðfestingu og afskráning.
// Staðfesting og afskráning eru POST-hnappar á eigin síðu, svo póstskannar sem opna
// tengla sjálfkrafa staðfesti hvorki né afskrái. Afskráning tekur líka við RFC 8058
// „one-click“ POST beint frá póstforritum (án uppruna, svo hún er utan sammaUppruni).

import { Hono, type Context } from 'hono'
import type { AppEnv } from '../env'
import { vefur } from '../i18n'
import { nyrLykill, sendaPosta, stadfestingarpostur } from '../lib/postlisti'
import { hreinsa, innanMarka, netfangsreitur, type Villur } from '../lib/samskipti'
import { saekjaTexta } from '../lib/vefur'
import { sammaUppruni } from '../middleware/auth'
import { Rammi } from '../views/vefur'
import { Skraningarform } from '../views/postlisti'

export const postlisti = new Hono<AppEnv>()

const P = vefur.postlisti
const UPPRUNAR = ['gluggi', 'sida', 'dagatal', 'fotur'] as const
const LYKILL = /^[A-Za-z0-9_-]{20,64}$/

async function sida(c: Context<AppEnv>, o: { titill: string; texti: string; form?: boolean; hnappur?: { action: string; texti: string }; villa?: boolean; stada?: 200 | 400 | 404 | 503 }) {
  const t = await saekjaTexta(c.env.DB)
  c.header('Cache-Control', 'no-store')
  return c.html(
    <Rammi t={t} titill={o.titill} lysing={P.stutt}>
      <section class="efnishaus">
        <div class="innri">
          <h1>{o.titill}</h1>
          <p class="inngangur">{o.texti}</p>
          {o.hnappur && (
            <form method="post" action={o.hnappur.action}>
              <button class="takki" type="submit">{o.hnappur.texti}</button>
            </form>
          )}
          {o.form && <Skraningarform uppruni="sida" villa={o.villa} />}
          {!o.form && !o.hnappur && (
            <p>
              <a class="tengill vidmot" href="/">{P.aForsidu}</a>
            </p>
          )}
        </div>
      </section>
    </Rammi>,
    o.stada ?? 200,
  )
}

// Ef gagnagrunnurinn bregst (t.d. áður en töflurnar eru komnar) fær lesandinn skýr skilaboð, ekki villusíðu.
postlisti.onError((villa, c) => {
  console.error('Póstlisti:', villa)
  return sida(c, { titill: P.biladTitill, texti: P.biladTexti, stada: 503 })
})

postlisti.get('/postlisti', (c) => sida(c, { titill: P.titill, texti: P.inngangur, form: true }))

postlisti.post('/postlisti', sammaUppruni, async (c) => {
  const db = c.env.DB
  const form = await c.req.parseBody()
  if (hreinsa(form.vefsida)) return c.redirect('/postlisti/takk', 303) // gildra
  const villur: Villur = {}
  const netfang = netfangsreitur(villur, hreinsa(form.netfang), true)?.toLowerCase() ?? null
  if (villur.netfang || form.samthykki !== '1' || !netfang) return sida(c, { titill: P.titill, texti: P.inngangur, form: true, villa: true, stada: 400 })
  if (!(await innanMarka(db, c.req.header('cf-connecting-ip')))) return sida(c, { titill: P.titill, texti: P.inngangur, form: true, villa: true, stada: 400 })
  const uppruni = (UPPRUNAR as readonly string[]).includes(String(form.uppruni)) ? String(form.uppruni) : 'sida'

  const til = await db.prepare('SELECT id, lykill, stada, bodid_at FROM askrifendur WHERE netfang = ?').bind(netfang).first<{ id: number; lykill: string; stada: string; bodid_at: string | null }>()
  // Sama svar hvort sem netfangið er á listanum eða ekki, svo ekki sé hægt að fletta upp áskrifendum.
  if (til?.stada === 'stadfest') return c.redirect('/postlisti/takk', 303)
  // Staðfestingarpóstur fer í mesta lagi einu sinni á sólarhring á hvert netfang.
  if (til?.bodid_at && Date.now() - Date.parse(til.bodid_at) < 86400_000) return c.redirect('/postlisti/takk', 303)
  const lykill = til?.lykill ?? nyrLykill()
  const nu = new Date().toISOString().slice(0, 19) + 'Z'
  if (til) await db.prepare("UPDATE askrifendur SET stada = 'obirt', bodid_at = ?, uppruni = ?, afskrad_at = NULL WHERE id = ?").bind(nu, uppruni, til.id).run()
  else await db.prepare('INSERT INTO askrifendur (netfang, lykill, uppruni, bodid_at) VALUES (?, ?, ?, ?)').bind(netfang, lykill, uppruni, nu).run()
  await sendaPosta(c.env, [stadfestingarpostur(netfang, lykill)]).catch(() => false)
  return c.redirect('/postlisti/takk', 303)
})

postlisti.get('/postlisti/takk', (c) => sida(c, { titill: P.takk, texti: P.takkTexti }))

const finna = (db: D1Database, lykill: string) =>
  LYKILL.test(lykill) ? db.prepare('SELECT id, stada FROM askrifendur WHERE lykill = ?').bind(lykill).first<{ id: number; stada: string }>() : Promise.resolve(null)

postlisti.get('/postlisti/stadfesta/:lykill', async (c) => {
  const lykill = c.req.param('lykill')
  const a = await finna(c.env.DB, lykill)
  if (!a || a.stada === 'afskrad') return sida(c, { titill: P.ogildur, texti: P.ogildurTexti, form: true, stada: 404 })
  if (a.stada === 'stadfest') return sida(c, { titill: P.stadfest, texti: P.stadfestTexti })
  return sida(c, { titill: P.stadfestaTitill, texti: P.stadfestaTexti, hnappur: { action: `/postlisti/stadfesta/${lykill}`, texti: P.stadfestaHnappur } })
})

postlisti.post('/postlisti/stadfesta/:lykill', sammaUppruni, async (c) => {
  const a = await finna(c.env.DB, c.req.param('lykill'))
  if (!a || a.stada === 'afskrad') return sida(c, { titill: P.ogildur, texti: P.ogildurTexti, form: true, stada: 404 })
  if (a.stada !== 'stadfest') await c.env.DB.prepare("UPDATE askrifendur SET stada = 'stadfest', stadfest_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?").bind(a.id).run()
  return sida(c, { titill: P.stadfest, texti: P.stadfestTexti })
})

postlisti.get('/postlisti/afskra/:lykill', async (c) => {
  const lykill = c.req.param('lykill')
  const a = await finna(c.env.DB, lykill)
  if (!a || a.stada === 'afskrad') return sida(c, { titill: P.afskrad, texti: P.afskradTexti })
  return sida(c, { titill: P.afskraTitill, texti: P.afskraTexti, hnappur: { action: `/postlisti/afskra/${lykill}`, texti: P.afskraHnappur } })
})

// Afskráning: netfanginu er skipt út fyrir lykilinn sjálfan, svo það sé ekki geymt lengur.
postlisti.post('/postlisti/afskra/:lykill', async (c) => {
  const lykill = c.req.param('lykill')
  const a = await finna(c.env.DB, lykill)
  if (a && a.stada !== 'afskrad') {
    await c.env.DB.prepare("UPDATE askrifendur SET stada = 'afskrad', netfang = 'afskrad-' || lykill, afskrad_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?").bind(a.id).run()
  }
  return sida(c, { titill: P.afskrad, texti: P.afskradTexti })
})
