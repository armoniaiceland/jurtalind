// Ræktunardagatalið (SPEC.md 6b): /raektun og /raektun/:manudur. Hvað á að sá inni, sá úti,
// planta út og uppskera í hverjum mánuði, fyrir ræktaðar jurtir í „Garðinum“. Án JavaScript.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { fornirManudir, manudir, manudirStutt, vefur } from '../i18n'
import { iBili, manudirIBilum } from '../lib/tinsla'
import { islenskRod } from '../lib/texti'
import { thyda } from '../lib/thydingar'
import { saekjaTexta } from '../lib/vefur'
import { Manadaraemur, TinsluRaema } from '../views/dagatal'
import { bilVerks, VERK, verkHeiti, type Raektunarreitir, type Verk } from '../views/raektun'
import { MyndTag, Rammi } from '../views/vefur'
import { ekkiFundid, myndirEftirId } from './public'

export const raektun = new Hono<AppEnv>()

const R = vefur.raektun
const D = vefur.dagatal

type Tegund = Raektunarreitir & { id: number; slug: string; heiti: string; latneskt_heiti: string | null; forsidumynd_id: number | null }

async function saekja(db: D1Database) {
  const { results } = await db
    .prepare(
      "SELECT id, slug, heiti, latneskt_heiti, forsidumynd_id, saning_inni_fra, saning_inni_til, saning_uti_fra, saning_uti_til, utplontun_fra, utplontun_til, tinsla_fra, tinsla_til, sol, vetrarthol, raektun_md FROM tegundir WHERE stada = 'birt' AND sida = 1 AND raektud = 1",
    )
    .all<Tegund>()
  const tegundir = thyda(results).sort((a, b) => islenskRod(a.heiti, b.heiti))
  const virkir = new Set(
    Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => tegundir.some((t) => VERK.some((v) => { const b = bilVerks(t, v); return b && iBili(b.fra, b.til, m) }))),
  )
  return { tegundir, virkir }
}

const bilTexti = (b: { fra: number; til: number }) => D.bil(manudirStutt[b.fra - 1], manudirStutt[b.til - 1])
const verkTexti = (t: Tegund) =>
  VERK.flatMap((v) => { const b = bilVerks(t, v); return b ? [R.raemaMerki(verkHeiti(v), bilTexti(b))] : [] }).join(' · ')

raektun.get('/raektun', async (c) => {
  const db = c.env.DB
  const [t, g] = await Promise.all([saekjaTexta(db), saekja(db)])
  const nu = new Date().getMonth() + 1
  return c.html(
    <Rammi t={t} titill={R.dagatalTitill} virk="jurtir" breyta="/admin/tegundir" lysing={R.dagatalInngangur}>
      <section class="efnishaus dokkt korn">
        <div class="innri">
          <h1>{R.dagatalTitill}</h1>
          <p class="inngangur">{R.dagatalInngangur}</p>
          <Manadaraemur tinslumanudir={g.virkir} valinn={nu} slod={(n) => `/raektun/${n}`} />
        </div>
      </section>
      <section class="flotur">
        <div class="innri">
          <ul class="dagatal-tegundir raektun-tegundir">
            {g.tegundir.map((x) => (
              <li>
                <div>
                  <a class="tengill" href={`/jurtir/${x.slug}#raektun`}>{x.heiti}</a>
                  <p class="aukatexti smatt vidmot">{verkTexti(x)}</p>
                </div>
                <div class="raektun-raemur">
                  {VERK.map((v) => {
                    const b = bilVerks(x, v)
                    return b ? (
                      <div class={`raektun-raema verk-${v}`}>
                        <span class="vidmot smatt">{verkHeiti(v)}</span>
                        <TinsluRaema manudir={manudirIBilum([b])} nu={nu} merki={R.raemaMerki(verkHeiti(v), bilTexti(b))} />
                      </div>
                    ) : null
                  })}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Rammi>,
  )
})

raektun.get('/raektun/:manudur{[0-9]+}', async (c) => {
  const db = c.env.DB
  const m = Number(c.req.param('manudur'))
  const t = await saekjaTexta(db)
  if (!(m >= 1 && m <= 12) || c.req.param('manudur') !== String(m)) return ekkiFundid(c, t)
  const g = await saekja(db)
  const heiti = manudir[m - 1]
  const fyrri = ((m + 10) % 12) + 1
  const naesti = (m % 12) + 1
  const flokkar = new Map<Verk, { tegund: Tegund; bil: { fra: number; til: number } }[]>()
  for (const x of g.tegundir) {
    for (const v of VERK) {
      const b = bilVerks(x, v)
      if (b && iBili(b.fra, b.til, m)) flokkar.set(v, [...(flokkar.get(v) ?? []), { tegund: x, bil: b }])
    }
  }
  const myndir = await myndirEftirId(db, g.tegundir.map((x) => x.forsidumynd_id))
  const fjoldi = new Set([...flokkar.values()].flat().map((x) => x.tegund.id)).size
  return c.html(
    <Rammi t={t} titill={`${heiti} · ${R.dagatalTitill}`} virk="jurtir" breyta="/admin/tegundir">
      <section class="efnishaus dokkt korn">
        <div class="innri">
          <p class="midi">{R.manudurMidi(fornirManudir[m - 1])}</p>
          <h1 class="risi">{heiti}</h1>
          <p class="inngangur">{R.fjoldi(fjoldi)}</p>
          <Manadaraemur tinslumanudir={g.virkir} valinn={m} slod={(n) => `/raektun/${n}`} />
        </div>
      </section>
      <nav class="flotur dagatal-flakk vidmot" aria-label={D.allirManudir}>
        <div class="innri">
          <a class="tengill" href={`/raektun/${fyrri}`} rel="prev">{`← ${manudir[fyrri - 1]}`}</a>
          <a class="tengill" href="/raektun">{D.allirManudir}</a>
          <a class="tengill" href="/jurtir?flokkur=gardur">{vefur.verkfaeri.flokkar.gardur}</a>
          <a class="tengill" href={`/raektun/${naesti}`} rel="next">{`${manudir[naesti - 1]} →`}</a>
        </div>
      </nav>
      <section class="flotur">
        <div class="innri">
          {fjoldi === 0 && <p class="inngangur">{R.ekkert}</p>}
          {VERK.filter((v) => flokkar.has(v)).map((v) => (
            <section class="dagatal-hluti">
              <h2>{verkHeiti(v)}</h2>
              <ul class="listi dagatal-listi">
                {flokkar.get(v)!.map(({ tegund: x, bil: b }) => (
                  <li>
                    <div class="rod">
                      <a class="smamynd" href={`/jurtir/${x.slug}#raektun`} tabindex={-1} aria-hidden="true">
                        <MyndTag mynd={myndir.get(x.forsidumynd_id!)} litil />
                      </a>
                      <div>
                        <h3><a class="tengill" href={`/jurtir/${x.slug}#raektun`}>{x.heiti}</a></h3>
                        {x.latneskt_heiti && <p class="latina aukatexti">{x.latneskt_heiti}</p>}
                        <p class="smatt vidmot">
                          {bilTexti(b)}
                          {b.fra === m && b.fra !== b.til && <span class="merki-nu">{D.byrjar}</span>}
                          {b.til === m && b.fra !== b.til && <span class="merki-endar">{D.endar}</span>}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </Rammi>,
  )
})
