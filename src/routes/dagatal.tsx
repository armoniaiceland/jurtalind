// Tínsludagatalið (SPEC.md 6g, verk 18): /dagatal og /dagatal/:manudur.
// Allt í HTML og CSS, án JavaScript. Gögnin koma úr src/lib/tinsla.ts.

import { thyda, thydaEina } from '../lib/thydingar'
import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { fornirManudir, manudir, manudirStutt, tinsluhlutar, vefur, type Tinsluhluti } from '../i18n'
import { HLUTAR, iBili, manudirIBilum, saekjaTinslu, type Tinslubil } from '../lib/tinsla'
import { islenskRod } from '../lib/texti'
import { saekjaTexta } from '../lib/vefur'
import { textiUrMd } from '../lib/seo'
import { Manadaraemur, TinsluRaema } from '../views/dagatal'
import { MyndTag, Rammi } from '../views/vefur'
import { Skraningarform } from '../views/postlisti'
import { ekkiFundid, myndirEftirId } from './public'
import { birtarSidur } from './sidur'

export const dagatal = new Hono<AppEnv>()

const D = vefur.dagatal
const SYNA_I_YFIRLITI = 6

type Tegund = { id: number; slug: string; heiti: string; latneskt_heiti: string | null; riki: string; sida: number; forsidumynd_id: number | null }

async function saekjaGogn(db: D1Database) {
  const [bil, tegundir] = await Promise.all([
    saekjaTinslu(db),
    db.prepare("SELECT id, slug, heiti, latneskt_heiti, riki, sida, forsidumynd_id FROM tegundir WHERE stada = 'birt'").all<Tegund>(),
  ])
  const eftirId = new Map(thyda(tegundir.results).map((t) => [t.id, t]))
  const bilTegundar = new Map<number, Tinslubil[]>()
  for (const b of bil) {
    if (!eftirId.has(b.tegund_id)) continue
    bilTegundar.set(b.tegund_id, [...(bilTegundar.get(b.tegund_id) ?? []), b])
  }
  const rodud = [...bilTegundar.keys()].map((id) => eftirId.get(id)!).sort((a, b) => islenskRod(a.heiti, b.heiti))
  const tinslumanudir = new Set(Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => bil.some((b) => eftirId.has(b.tegund_id) && iBili(b.fra, b.til, m))))
  return { bil, eftirId, bilTegundar, rodud, tinslumanudir }
}

const slod = (t: Tegund) => (t.sida ? `/jurtir/${t.slug}` : `/skra?q=${encodeURIComponent(t.heiti)}`)
const bilTexti = (b: { fra: number; til: number }) => D.bil(manudirStutt[b.fra - 1], manudirStutt[b.til - 1])

dagatal.get('/dagatal', async (c) => {
  const db = c.env.DB
  const [t, g] = await Promise.all([saekjaTexta(db), saekjaGogn(db)])
  const nu = new Date().getMonth() + 1
  const rod = Array.from({ length: 12 }, (_, i) => ((nu - 1 + i) % 12) + 1)

  return c.html(
    <Rammi t={t} titill={D.titill} virk="jurtir" breyta="/admin/tegundir">
      <section class="efnishaus dokkt korn">
        <div class="innri">
          <h1>{D.titill}</h1>
          <p class="inngangur">{D.inngangur}</p>
          <Manadaraemur tinslumanudir={g.tinslumanudir} valinn={nu} slod={(n) => `/dagatal/${n}`} />
        </div>
      </section>
      <section class="flotur">
        <div class="innri">
          <h2>{D.manudirnir}</h2>
          <ol class="dagatal-manudir">
            {rod.map((m) => {
              const iTinslu = g.rodud.filter((x) => g.bilTegundar.get(x.id)!.some((b) => iBili(b.fra, b.til, m)))
              return (
                <li class={m === nu ? 'nu' : undefined}>
                  <a href={`/dagatal/${m}`}>
                    <span class="dagatal-tala vidmot" aria-hidden="true">{String(m).padStart(2, '0')}</span>
                    <span class="dagatal-heiti">
                      {manudir[m - 1]}
                      {m === nu && <span class="merki-nu vidmot">{D.nuna}</span>}
                    </span>
                    <span class="aukatexti vidmot smatt">{`${fornirManudir[m - 1]} · ${D.fjoldi(iTinslu.length)}`}</span>
                    {iTinslu.length > 0 && (
                      <span class="smatt dagatal-nofn">
                        {iTinslu.slice(0, SYNA_I_YFIRLITI).map((x) => x.heiti).join(', ')}
                        {iTinslu.length > SYNA_I_YFIRLITI && ` ${D.ogFleiri(iTinslu.length - SYNA_I_YFIRLITI)}`}
                      </span>
                    )}
                  </a>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
      {g.rodud.length > 0 && (
        <section class="flotur ljost-2">
          <div class="innri">
            <h2>{D.hverJurt}</h2>
            <ul class="dagatal-tegundir">
              {g.rodud.map((x) => {
                const bil = g.bilTegundar.get(x.id)!
                return (
                  <li>
                    <div>
                      <a class="tengill" href={slod(x)}>{x.heiti}</a>
                      <p class="aukatexti smatt vidmot">
                        {bil.map((b) => D.hlutiOgBil(tinsluhlutar[b.hluti], bilTexti(b))).join(' · ')}
                      </p>
                    </div>
                    <TinsluRaema manudir={manudirIBilum(bil)} nu={nu} merki={bil.map((b) => D.hlutiOgBil(tinsluhlutar[b.hluti], bilTexti(b))).join(', ')} />
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}
    </Rammi>,
  )
})

dagatal.get('/dagatal/:manudur{[0-9]+}', async (c) => {
  const db = c.env.DB
  const m = Number(c.req.param('manudur'))
  const t = await saekjaTexta(db)
  if (!(m >= 1 && m <= 12) || c.req.param('manudur') !== String(m)) return ekkiFundid(c, t)
  const [g, upplysingasidur] = await Promise.all([saekjaGogn(db), birtarSidur(db)])
  const heiti = manudir[m - 1]
  const fyrri = ((m + 10) % 12) + 1
  const naesti = (m % 12) + 1

  // Flokkað eftir hlutum: hver hluti fær lista af tegundum sem eru í tínslu.
  const flokkar = new Map<Tinsluhluti, { tegund: Tegund; bil: Tinslubil }[]>()
  for (const b of g.bil) {
    const tegund = g.eftirId.get(b.tegund_id)
    if (!tegund || !iBili(b.fra, b.til, m)) continue
    flokkar.set(b.hluti, [...(flokkar.get(b.hluti) ?? []), { tegund, bil: b }])
  }
  for (const listi of flokkar.values()) listi.sort((a, b) => islenskRod(a.tegund.heiti, b.tegund.heiti))
  const myndir = await myndirEftirId(db, [...flokkar.values()].flat().map((x) => x.tegund.forsidumynd_id))
  const fjoldi = new Set([...flokkar.values()].flat().map((x) => x.tegund.id)).size

  return c.html(
    <Rammi t={t} titill={`${heiti} · ${D.titill}`} virk="jurtir" breyta="/admin/tegundir">
      <section class="efnishaus dokkt korn">
        <div class="innri">
          <p class="midi">{D.manudurMidi(fornirManudir[m - 1])}</p>
          <h1 class="risi">{heiti}</h1>
          <p class="inngangur">{D.fjoldi(fjoldi)}</p>
          <Manadaraemur tinslumanudir={g.tinslumanudir} valinn={m} slod={(n) => `/dagatal/${n}`} />
        </div>
      </section>
      <nav class="flotur dagatal-flakk vidmot" aria-label={D.allirManudir}>
        <div class="innri">
          <a class="tengill" href={`/dagatal/${fyrri}`} rel="prev">{`← ${manudir[fyrri - 1]}`}</a>
          <a class="tengill" href="/dagatal">{D.allirManudir}</a>
          <a class="tengill" href={`/dagatal/${m}/listi`}>{D.tinslulisti}</a>
          <a class="tengill" href={`/dagatal/${naesti}`} rel="next">{`${manudir[naesti - 1]} →`}</a>
        </div>
      </nav>
      <section class="flotur">
        <div class="innri">
          {fjoldi === 0 && <p class="inngangur">{D.tomur(heiti)}</p>}
          {HLUTAR.filter((h) => flokkar.has(h)).map((h) => (
            <section class="dagatal-hluti">
              <h2>{tinsluhlutar[h]}</h2>
              {h === 'sveppur' && (
                <p class="varud">
                  {vefur.skra.sveppavarud}
                  {upplysingasidur.has('sveppir-varud') && (
                    <>
                      {' '}
                      <a class="tengill" href="/s/sveppir-varud">{`${vefur.upplysingar.sveppavarud} →`}</a>
                    </>
                  )}
                </p>
              )}
              <ul class="listi dagatal-listi">
                {flokkar.get(h)!.map(({ tegund: x, bil: b }) => (
                  <li>
                    <div class="rod">
                      <a class="smamynd" href={slod(x)} tabindex={-1} aria-hidden="true">
                        <MyndTag mynd={myndir.get(x.forsidumynd_id!)} litil />
                      </a>
                      <div>
                        <h3>
                          <a class="tengill" href={slod(x)}>{x.heiti}</a>
                        </h3>
                        {x.latneskt_heiti && <p class="latina aukatexti">{x.latneskt_heiti}</p>}
                        <p class="smatt vidmot">
                          {bilTexti(b)}
                          {b.fra === m && b.fra !== b.til && <span class="merki-nu">{D.byrjar}</span>}
                          {b.til === m && b.fra !== b.til && <span class="merki-endar">{D.endar}</span>}
                        </p>
                        {b.athugasemd && <p class="smatt">{b.athugasemd}</p>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p class="manudur-virding">{t('forsida.tinsla_virding')}</p>
          {upplysingasidur.has('tinsla') && (
            <p>
              <a class="tengill vidmot" href="/s/tinsla">{`${vefur.upplysingar.tinsla} →`}</a>
            </p>
          )}
        </div>
      </section>
      <section class="flotur dokkt korn postlistablokk">
        <div class="innri">
          <p class="midi">{vefur.postlisti.titill}</p>
          <h2>{vefur.postlisti.gluggiTitill}</h2>
          <p class="inngangur">{vefur.postlisti.stutt}</p>
          <Skraningarform uppruni="dagatal" />
        </div>
      </section>
    </Rammi>,
  )
})

// Tínslulisti til að prenta: það sem er í tínslu í mánuðinum, með gátreitum, varúð og því sem á að taka með.
dagatal.get('/dagatal/:manudur{[0-9]+}/listi', async (c) => {
  const db = c.env.DB
  const m = Number(c.req.param('manudur'))
  const t = await saekjaTexta(db)
  if (!(m >= 1 && m <= 12) || c.req.param('manudur') !== String(m)) return ekkiFundid(c, t)
  const g = await saekjaGogn(db)
  const heiti = manudir[m - 1]
  const flokkar = new Map<Tinsluhluti, { tegund: Tegund; bil: Tinslubil }[]>()
  for (const b of g.bil) {
    const tegund = g.eftirId.get(b.tegund_id)
    if (!tegund || !iBili(b.fra, b.til, m)) continue
    flokkar.set(b.hluti, [...(flokkar.get(b.hluti) ?? []), { tegund, bil: b }])
  }
  for (const listi of flokkar.values()) listi.sort((a, b) => islenskRod(a.tegund.heiti, b.tegund.heiti))
  const ids = [...new Set([...flokkar.values()].flat().map((x) => x.tegund.id))]
  const varud = new Map<number, string>()
  for (let i = 0; i < ids.length; i += 90) {
    const hluti = ids.slice(i, i + 90)
    const { results } = await db.prepare(`SELECT id, slug, varast_md FROM tegundir WHERE id IN (${hluti.map(() => '?').join(',')})`).bind(...hluti).all<{ id: number; slug: string; varast_md: string | null }>()
    for (const r of thyda(results)) {
      const texti = textiUrMd(r.varast_md, 400)
      const fyrsta = texti?.split(/(?<=[.!?])\s/)[0]
      // „Er öruggt til matar“ er engin viðvörun á tínslulista.
      if (fyrsta && !/örugg|\bsafe\b/i.test(fyrsta)) varud.set(r.id, fyrsta)
    }
  }

  return c.html(
    <Rammi t={t} titill={D.listiTitill(heiti)} virk="jurtir" deila>
      <section class="flotur tinslulisti">
        <div class="innri">
          <p class="midi prenta-fela"><a class="tengill" href={`/dagatal/${m}`}>{D.aftur(heiti)}</a></p>
          <h1>{D.listiTitill(heiti)}</h1>
          <p class="inngangur">{ids.length === 0 ? D.tomur(heiti) : D.listiInngangur(heiti)}</p>
          {HLUTAR.filter((h) => flokkar.has(h)).map((h) => (
            <section class="tinslulisti-hluti">
              <h2>{tinsluhlutar[h]}</h2>
              <ul class="gatlisti">
                {flokkar.get(h)!.map(({ tegund: x, bil: b }) => (
                  <li>
                    <span class="haka" aria-hidden="true"></span>
                    <div>
                      <p>
                        <strong>{x.heiti}</strong>
                        {x.latneskt_heiti && <span class="latina aukatexti">{` · ${x.latneskt_heiti}`}</span>}
                        <span class="smatt aukatexti">{` · ${bilTexti(b)}`}</span>
                      </p>
                      {varud.has(x.id) && <p class="smatt">{`${D.varast}: ${varud.get(x.id)}`}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div class="tinslulisti-aukalistar">
            <section>
              <h2>{D.takaMed}</h2>
              <ul class="gatlisti">
                {D.takaMedListi.map((a) => (
                  <li><span class="haka" aria-hidden="true"></span><p>{a}</p></li>
                ))}
              </ul>
            </section>
            <section>
              <h2>{D.reglur}</h2>
              <ol class="reglulisti">
                {D.reglurListi.map((a) => <li>{a}</li>)}
              </ol>
            </section>
          </div>
        </div>
      </section>
    </Rammi>,
  )
})
