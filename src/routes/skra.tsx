// Nytjajurtaskráin (SPEC.md, 6b): allar birtar tegundir, líka þær sem eiga ekki síðu.
// `GET /skra?q=&nytjar=te&manudur=7&aett=&riki=sveppur&bls=2`. Venjulegt GET-form, virkar án JS.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { enska, manudir, manudirStutt, tinsluhlutar, valkostir, vefur } from '../i18n'
import { enAett, thyda } from '../lib/thydingar'
import { islenskRod, leitartexti } from '../lib/texti'
import { saekjaTexta } from '../lib/vefur'
import { Rammi } from '../views/vefur'
import { TinsluRaema } from '../views/dagatal'
import { manudirIBilum, saekjaTinslu } from '../lib/tinsla'
import { birtarSidur } from './sidur'

export const skra = new Hono<AppEnv>()

export const SIDUSTAERD = 100
const MEST_Q = 100

type Nytjalykill = keyof typeof valkostir.nytjar
type Riki = keyof typeof valkostir.riki

export type Sia = { q: string; nytjar: Nytjalykill | ''; manudur: number | null; aett: string; riki: Riki | ''; bls: number }

export type Skrarod = {
  id: number
  slug: string
  heiti: string
  latneskt_heiti: string | null
  onnur_heiti: string | null
  aett: string | null
  riki: Riki
  sida: number
  tinsla_fra: number | null
  tinsla_til: number | null
  nytjar: string | null
}

/** Les síurnar úr slóðinni; ógild gildi eru hunsuð frekar en að gefa villu. */
export function lesaSiu(sp: (k: string) => string | undefined): Sia {
  const nytjar = sp('nytjar') ?? ''
  const riki = sp('riki') ?? ''
  const m = Number(sp('manudur'))
  const bls = Number(sp('bls'))
  return {
    q: (sp('q') ?? '').trim().slice(0, MEST_Q),
    nytjar: nytjar in valkostir.nytjar ? (nytjar as Nytjalykill) : '',
    manudur: Number.isInteger(m) && m >= 1 && m <= 12 ? m : null,
    aett: (sp('aett') ?? '').trim().slice(0, 200),
    riki: riki in valkostir.riki ? (riki as Riki) : '',
    bls: Number.isInteger(bls) && bls > 1 ? bls : 1,
  }
}

/** Mánuður `m` (SQL-breyta) innan bilsins fra–til; bilið getur náð yfir áramót (t.d. nóv–feb). */
const iBili = (m: string, fra: string, til: string) =>
  `(${fra} IS NOT NULL AND ${til} IS NOT NULL AND ((${fra} <= ${til} AND ${m} BETWEEN ${fra} AND ${til}) OR (${fra} > ${til} AND (${m} >= ${fra} OR ${m} <= ${til}))))`

export async function saekjaSkra(db: D1Database, s: Sia): Promise<Skrarod[]> {
  const skilyrdi = ["t.stada = 'birt'"]
  const gildi: (string | number)[] = []
  /** Bætir við breytu og skilar númeruðu sæti hennar (?1, ?2 …). */
  const b = (v: string | number) => `?${gildi.push(v)}`
  for (const ord of leitartexti(s.q).split(' ').filter(Boolean)) {
    skilyrdi.push(`t.leit LIKE ${b(`%${ord}%`)}`)
  }
  if (s.nytjar) skilyrdi.push(`EXISTS (SELECT 1 FROM nytjar n WHERE n.tegund_id = t.id AND n.nytjar = ${b(s.nytjar)})`)
  if (s.manudur) {
    // Tínsla eftir hlutum (taflan `tinsla`) gildir ef tegundin hefur hana; annars bilið á tegundinni sjálfri.
    const m = b(s.manudur)
    skilyrdi.push(`((NOT EXISTS (SELECT 1 FROM tinsla x WHERE x.tegund_id = t.id) AND ${iBili(m, 't.tinsla_fra', 't.tinsla_til')}) OR EXISTS (SELECT 1 FROM tinsla h WHERE h.tegund_id = t.id AND ${iBili(m, 'h.fra', 'h.til')}))`)
  }
  if (s.aett) skilyrdi.push(`t.aett = ${b(s.aett)}`)
  if (s.riki) skilyrdi.push(`t.riki = ${b(s.riki)}`)
  const { results } = await db
    .prepare(
      `SELECT t.id, t.slug, t.heiti, t.latneskt_heiti, t.onnur_heiti, t.aett, t.riki, t.sida, t.tinsla_fra, t.tinsla_til,
              (SELECT group_concat(nytjar) FROM nytjar n WHERE n.tegund_id = t.id) AS nytjar
       FROM tegundir t WHERE ${skilyrdi.join(' AND ')}`,
    )
    .bind(...gildi)
    .all<Skrarod>()
  return results.sort((a, b) => islenskRod(a.heiti, b.heiti))
}

function nytjaheiti(nytjar: string | null): string {
  if (!nytjar) return ''
  const rod = Object.keys(valkostir.nytjar)
  return nytjar
    .split(',')
    .sort((a, b) => rod.indexOf(a) - rod.indexOf(b))
    .map((k) => valkostir.nytjar[k as Nytjalykill] ?? k)
    .join(', ')
}

function slod(s: Sia, breyta: Partial<Sia>): string {
  const n = { ...s, ...breyta }
  const p = new URLSearchParams()
  if (n.q) p.set('q', n.q)
  if (n.nytjar) p.set('nytjar', n.nytjar)
  if (n.manudur) p.set('manudur', String(n.manudur))
  if (n.aett) p.set('aett', n.aett)
  if (n.riki) p.set('riki', n.riki)
  if (n.bls > 1) p.set('bls', String(n.bls))
  const qs = p.toString()
  return qs ? `/skra?${qs}` : '/skra'
}

skra.get('/skra', async (c) => {
  const db = c.env.DB
  const s = lesaSiu((k) => c.req.query(k))
  const en = enska()
  // Á ensku er leitað í ensku heitunum eftir þýðingu (íslensku heitin fylgja sem önnur heiti).
  const [t, islenskar, aettir, upplysingasidur, tinslubil] = await Promise.all([
    saekjaTexta(db),
    saekjaSkra(db, en ? { ...s, q: '' } : s),
    db.prepare("SELECT DISTINCT aett FROM tegundir WHERE stada = 'birt' AND aett IS NOT NULL AND aett != ''").all<{ aett: string }>(),
    birtarSidur(db),
    saekjaTinslu(db),
  ])
  let radir = islenskar
  if (en) {
    const ord = leitartexti(s.q).split(' ').filter(Boolean)
    radir = thyda(islenskar)
      .filter((r) => {
        const h = leitartexti([r.heiti, r.onnur_heiti, r.latneskt_heiti].filter(Boolean).join(' '))
        return ord.every((o) => h.includes(o))
      })
      .sort((a, b) => a.heiti.localeCompare(b.heiti, 'en'))
  }
  const aettaheiti = (a: string) => (en ? enAett(a) : a)
  const aettalisti = aettir.results.map((r) => r.aett).sort((a, b) => islenskRod(aettaheiti(a), aettaheiti(b)))
  const S = vefur.skra
  const sidur = Math.max(1, Math.ceil(radir.length / SIDUSTAERD))
  const bls = Math.min(s.bls, sidur)
  const synd = radir.slice((bls - 1) * SIDUSTAERD, bls * SIDUSTAERD)
  const siad = !!(s.q || s.nytjar || s.manudur || s.aett || s.riki)
  const sveppir = s.riki === 'sveppur' || radir.some((r) => r.riki === 'sveppur')

  return c.html(
    <Rammi t={t} titill={vefur.sidur.skra} virk="jurtir" breyta="/admin/tegundir">
      <section class="efnishaus">
        <div class="innri">
          <h1>{S.fyrirsogn}</h1>
          <p class="inngangur">{t('sidur.skra_inngangur')}</p>
          <nav class="skra-notkun vidmot" aria-label={S.eftirNotkun}>
            <span>{S.eftirNotkun}</span>
            {vefur.nytjajurtir.flokkar.map((f) => (
              <a class="tengill" href={`/nytjajurtir#${f.lykill}`}>{f.titill}</a>
            ))}
          </nav>
          <form class="skra-sia vidmot" action="/skra" method="get" role="search">
            <div class="skra-reitur skra-q">
              <label for="skra-q">{S.leit}</label>
              <input id="skra-q" type="search" name="q" value={s.q} placeholder={S.leitHjalp} maxlength={MEST_Q} />
            </div>
            <div class="skra-reitur">
              <label for="skra-nytjar">{S.nytjar}</label>
              <select id="skra-nytjar" name="nytjar">
                <option value="">{S.allar}</option>
                {Object.entries(valkostir.nytjar).map(([k, v]) => (
                  <option value={k} selected={k === s.nytjar}>{v}</option>
                ))}
              </select>
            </div>
            <div class="skra-reitur">
              <label for="skra-manudur">{S.manudur}</label>
              <select id="skra-manudur" name="manudur">
                <option value="">{S.hvenaer}</option>
                {manudir.map((m, i) => (
                  <option value={String(i + 1)} selected={i + 1 === s.manudur}>{m}</option>
                ))}
              </select>
            </div>
            <div class="skra-reitur">
              <label for="skra-aett">{S.aett}</label>
              <select id="skra-aett" name="aett">
                <option value="">{S.allar}</option>
                {aettalisti.map((a) => (
                  <option value={a} selected={a === s.aett}>{aettaheiti(a)}</option>
                ))}
              </select>
            </div>
            <div class="skra-reitur">
              <label for="skra-riki">{S.riki}</label>
              <select id="skra-riki" name="riki">
                <option value="">{S.allt}</option>
                {Object.entries(valkostir.riki).map(([k, v]) => (
                  <option value={k} selected={k === s.riki}>{v}</option>
                ))}
              </select>
            </div>
            <div class="skra-hnappar">
              <button class="takki" type="submit">{S.sia}</button>
              {siad && <a class="tengill" href="/skra">{S.hreinsa}</a>}
            </div>
          </form>
          <p class="skra-fjoldi" role="status">{radir.length ? S.fjoldi(radir.length) : S.ekkert}</p>
          {!radir.length && <p class="aukatexti">{S.abending}</p>}
        </div>
      </section>
      {radir.length > 0 && (
        <section class="flotur skra">
          <div class="innri">
            {sveppir && (
              <p class="varud">
                {S.sveppavarud}
                {!en && upplysingasidur.has('sveppir-varud') && (
                  <>
                    {' '}
                    <a class="tengill" href="/s/sveppir-varud">{`${vefur.upplysingar.sveppavarud} →`}</a>
                  </>
                )}
              </p>
            )}
            <ul class="skralisti">
              {synd.map((r) => (
                <li>
                  <div class="skra-heiti">
                    <h3>{r.sida ? <a class="tengill" href={`/jurtir/${r.slug}`}>{r.heiti}</a> : r.heiti}</h3>
                    {r.latneskt_heiti && <p class="latina aukatexti">{r.latneskt_heiti}</p>}
                    {r.riki === 'sveppur' && <p class="skra-merki">{S.sveppur}</p>}
                  </div>
                  <p class="skra-aett aukatexti">{r.aett ?? ''}</p>
                  <p class="skra-nytjar">{nytjaheiti(r.nytjar)}</p>
                  <div class="skra-tinsla">
                    {((bil) =>
                      bil.length > 0 && (
                        <TinsluRaema
                          manudir={manudirIBilum(bil)}
                          merki={bil.map((b) => vefur.dagatal.hlutiOgBil(tinsluhlutar[b.hluti], vefur.dagatal.bil(manudirStutt[b.fra - 1], manudirStutt[b.til - 1]))).join(', ')}
                        />
                      ))(tinslubil.filter((b) => b.tegund_id === r.id))}
                  </div>
                </li>
              ))}
            </ul>
            {sidur > 1 && (
              <nav class="siduflakk vidmot" aria-label={S.sidaAf(bls, sidur)}>
                {bls > 1 ? <a class="tengill" href={slod(s, { bls: bls - 1 })}>{`← ${S.fyrri}`}</a> : <span />}
                <span>{S.sidaAf(bls, sidur)}</span>
                {bls < sidur ? <a class="tengill" href={slod(s, { bls: bls + 1 })}>{`${S.naesta} →`}</a> : <span />}
              </nav>
            )}
          </div>
        </section>
      )}
    </Rammi>,
  )
})
