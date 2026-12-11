// Greining eftir einkennum (SPEC.md 6b, verk 16): „Hvaða jurt er þetta?“ á /greina.
// Venjulegt GET-form með gátreitum. Tegundir raðast eftir því við hve mörg af völdu
// sviðunum þær passa, svo ein röng ágiskun útilokar ekki rétta tegund.

import { thyda, thydaEina } from '../lib/thydingar'
import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { eiginleikaSvid, vefur, type EiginleikaSvid } from '../i18n'
import { hreinnTexti } from '../lib/leit'
import { islenskRod } from '../lib/texti'
import { saekjaTexta } from '../lib/vefur'
import { MyndTag, Rammi } from '../views/vefur'
import { myndirEftirId } from './public'
import { birtarSidur } from './sidur'

export const greina = new Hono<AppEnv>()

const G = vefur.greina
const MEST = 30
const SVID = Object.keys(eiginleikaSvid) as EiginleikaSvid[]

export type Val = { riki: '' | 'jurt' | 'sveppur'; valin: Map<EiginleikaSvid, string[]> }

/** Les valin einkenni úr slóðinni; óþekkt svið og gildi eru hunsuð. */
export function lesaVal(q: (k: string) => string[]): Val {
  const riki = q('riki')[0]
  const valin = new Map<EiginleikaSvid, string[]>()
  for (const svid of SVID) {
    const leyfd = eiginleikaSvid[svid].gildi
    const g = [...new Set(q(svid).filter((v) => Object.hasOwn(leyfd, v)))]
    if (g.length) valin.set(svid, g)
  }
  return { riki: riki === 'jurt' || riki === 'sveppur' ? riki : '', valin }
}

export type Nidurstada = {
  id: number
  slug: string
  heiti: string
  latneskt_heiti: string | null
  riki: string
  sida: number
  forsidumynd_id: number | null
  varast_md: string | null
  passar: Map<EiginleikaSvid, string[]>
}

/** Tegundir sem passa við eitthvað af völdu sviðunum, bestu fyrst. */
export async function greinaTegundir(db: D1Database, val: Val): Promise<Nidurstada[]> {
  if (!val.valin.size) return []
  const por = [...val.valin].flatMap(([svid, gildi]) => gildi.map((g) => [svid, g] as const))
  const skilyrdi = por.map((_, i) => `(e.svid = ?${2 * i + 1} AND e.gildi = ?${2 * i + 2})`).join(' OR ')
  const rikiSkilyrdi = val.riki ? ` AND t.riki = ?${2 * por.length + 1}` : ''
  const { results } = await db
    .prepare(
      `SELECT t.id, t.slug, t.heiti, t.latneskt_heiti, t.riki, t.sida, t.forsidumynd_id, t.varast_md, e.svid, e.gildi
       FROM eiginleikar e JOIN tegundir t ON t.id = e.tegund_id
       WHERE t.stada = 'birt' AND (${skilyrdi})${rikiSkilyrdi}`,
    )
    .bind(...por.flat(), ...(val.riki ? [val.riki] : []))
    .all<Omit<Nidurstada, 'passar'> & { svid: EiginleikaSvid; gildi: string }>()
  const eftirId = new Map<number, Nidurstada>()
  for (const { svid, gildi, ...t } of thyda(results)) {
    const n = eftirId.get(t.id) ?? { ...t, passar: new Map() }
    n.passar.set(svid, [...(n.passar.get(svid) ?? []), gildi])
    eftirId.set(t.id, n)
  }
  return [...eftirId.values()].sort((a, b) => b.passar.size - a.passar.size || islenskRod(a.heiti, b.heiti))
}

function utdrattur(md: string | null, lengd = 220): string {
  const t = hreinnTexti(md)
  return t.length > lengd ? `${t.slice(0, lengd).replace(/\s+\S*$/, '')} …` : t
}

greina.get('/greina', async (c) => {
  const db = c.env.DB
  const val = lesaVal((k) => c.req.queries(k) ?? [])
  const [t, skrad, radir, upplysingasidur] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT COUNT(DISTINCT e.tegund_id) AS n FROM eiginleikar e JOIN tegundir t ON t.id = e.tegund_id WHERE t.stada = 'birt'").first<{ n: number }>(),
    greinaTegundir(db, val),
    birtarSidur(db),
  ])
  const synd = radir.slice(0, MEST)
  const myndir = await myndirEftirId(db, synd.map((r) => r.forsidumynd_id))
  const leitad = c.req.url.includes('?')
  const sveppir = val.riki === 'sveppur' || val.valin.has('hattlitur') || val.valin.has('fanir') || synd.some((r) => r.riki === 'sveppur')
  const fjoldiSkrad = skrad?.n ?? 0

  return c.html(
    <Rammi t={t} titill={G.titill} virk="jurtir" breyta="/admin/tegundir">
      <section class="efnishaus">
        <div class="innri">
          <h1>{G.titill}</h1>
          <p class="inngangur">{G.inngangur}</p>
          {fjoldiSkrad === 0 ? (
            <p class="varud">{G.enginGogn}</p>
          ) : (
            <p class="aukatexti vidmot">{G.skrad(fjoldiSkrad)}</p>
          )}
        </div>
      </section>
      <section class="flotur greina">
        <div class="innri greina-grind">
          <form class="greina-form vidmot" action="/greina#nidurstodur" method="get">
            <fieldset class="greina-svid">
              <legend>{G.riki}</legend>
              <div class="gatreitir">
                {(Object.entries(G.rikiKostir) as [Val['riki'], string][]).map(([k, v]) => (
                  <label>
                    <input type="radio" name="riki" value={k} checked={val.riki === k} />
                    {v}
                  </label>
                ))}
              </div>
            </fieldset>
            {SVID.map((svid) => {
              const s = eiginleikaSvid[svid]
              const valid = val.valin.get(svid) ?? []
              return (
                <fieldset class={`greina-svid${s.riki ? ` greina-${s.riki}` : ''}`}>
                  <legend>{s.merki}</legend>
                  <div class="gatreitir">
                    {Object.entries(s.gildi).map(([k, v]) => (
                      <label>
                        <input type="checkbox" name={svid} value={k} checked={valid.includes(k)} />
                        {v}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )
            })}
            <div class="greina-hnappar">
              <button class="takki" type="submit">{G.leita}</button>
              {leitad && <a class="tengill" href="/greina">{G.hreinsa}</a>}
            </div>
          </form>
          <div class="greina-nidurstodur" id="nidurstodur">
            {sveppir && (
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
            {leitad && !val.valin.size && <p class="aukatexti">{G.veldu}</p>}
            {val.valin.size > 0 && (
              <>
                <p class="skra-fjoldi" role="status">{radir.length ? G.fjoldi(radir.length) : G.ekkert}</p>
                {synd.length > 0 && <p class="aukatexti smatt">{G.abending}</p>}
                <ul class="listi greina-listi">
                  {synd.map((r) => {
                    const slod = r.sida ? `/jurtir/${r.slug}` : `/skra?q=${encodeURIComponent(r.heiti)}`
                    const passar = [...r.passar].flatMap(([svid, g]) => g.map((k) => (eiginleikaSvid[svid].gildi as Record<string, string>)[k]))
                    const varast = utdrattur(r.varast_md)
                    return (
                      <li>
                        <div class="rod">
                          <a class="smamynd" href={slod} tabindex={-1} aria-hidden="true">
                            <MyndTag mynd={myndir.get(r.forsidumynd_id!)} litil />
                          </a>
                          <div>
                            <h3>
                              <a class="tengill" href={slod}>{r.heiti}</a>
                            </h3>
                            {r.latneskt_heiti && <p class="latina aukatexti">{r.latneskt_heiti}</p>}
                            <p class="smatt greina-passar">
                              <strong>{G.passar(r.passar.size, val.valin.size)}</strong>
                              {`: ${passar.join(' · ')}`}
                            </p>
                            {varast && (
                              <p class="smatt greina-varast">
                                <strong>{`${G.berduSaman}: `}</strong>
                                {varast}
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>
    </Rammi>,
  )
})
