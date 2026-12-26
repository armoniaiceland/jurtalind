// Kortið (SPEC.md 6d, verk 23): /kort og /kort.svg.
// Samþykktir fundir lesenda í 10 km reitum, yfirlit eftir landshlutum og mánuðum.
// Allt teiknað á þjóninum; síur eru venjulegt GET-form. Engin utanaðkomandi kortaþjónusta.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { landshlutar, manudir, manudirStutt, vefur, type Landshluti } from '../i18n'
import { islenskRod } from '../lib/texti'
import { saekjaTexta } from '../lib/vefur'
import { Islandskort, smellikortSvg } from '../views/kort'
import { Rammi } from '../views/vefur'
import { innsendingYfirskrift } from './samskipti'

export const kort = new Hono<AppEnv>()

const K = vefur.kort
const LANDSHLUTAR = Object.keys(landshlutar) as Landshluti[]
const REITUR = /^\d{3}_-\d{2,3}$/

type Fundur = {
  id: number
  reitur: string | null
  landshluti: Landshluti | null
  dags_athugunar: string | null
  blomgun: number
  nafn: string | null
  texti: string | null
  byggdarlag: string | null
  slug: string
  heiti: string
  sida: number
}

export type Syna = 'baedi' | 'vex' | 'merkt'
export type Sia = { tegund: string; manudur: number | null; blomgun: boolean; reitur: string | null; syna: Syna }

export function lesaSiu(q: (k: string) => string | undefined): Sia {
  const m = Number(q('manudur'))
  const reitur = q('reitur') ?? ''
  return {
    tegund: (q('tegund') ?? '').slice(0, 80),
    manudur: Number.isInteger(m) && m >= 1 && m <= 12 ? m : null,
    blomgun: q('blomgun') === '1',
    reitur: REITUR.test(reitur) ? reitur : null,
    syna: q('syna') === 'vex' || q('syna') === 'merkt' ? (q('syna') as Syna) : 'baedi',
  }
}

/** Birtir fundir á birtum tegundum sem eru ekki faldar af kortinu, eftir síu (án reits). */
export async function saekjaFundi(db: D1Database, s: Omit<Sia, 'reitur' | 'syna'>) {
  const skilyrdi = ["i.tegund = 'fundur'", "i.stada = 'birt'", "t.stada = 'birt'", 't.fela_a_korti = 0']
  const bind: (string | number)[] = []
  if (s.tegund) {
    bind.push(s.tegund)
    skilyrdi.push(`t.slug = ?${bind.length}`)
  }
  if (s.manudur) {
    bind.push(s.manudur)
    skilyrdi.push(`CAST(substr(i.dags_athugunar, 6, 2) AS INTEGER) = ?${bind.length}`)
  }
  if (s.blomgun) skilyrdi.push('i.blomgun = 1')
  const { results } = await db
    .prepare(
      `SELECT i.id, i.reitur, i.landshluti, i.dags_athugunar, i.blomgun, i.nafn, i.texti, i.byggdarlag, t.slug, t.heiti, t.sida
       FROM innsendingar i JOIN tegundir t ON t.id = i.tegund_id
       WHERE ${skilyrdi.join(' AND ')} ORDER BY i.dags_athugunar DESC, i.id DESC`,
    )
    .bind(...bind)
    .all<Fundur>()
  return results
}

kort.get('/kort.svg', (c) => {
  const r = c.req.query('reitur') ?? ''
  c.header('Content-Type', 'image/svg+xml; charset=utf-8')
  c.header('Cache-Control', 'public, max-age=86400')
  return c.body(smellikortSvg(REITUR.test(r) ? r : null))
})

kort.get('/kort', async (c) => {
  const db = c.env.DB
  const s = lesaSiu((k) => c.req.query(k))
  // Útbreiðsla (skráningar NÍ á GBIF) og merkingar lesenda eru tvö lög; „syna“ velur hvort eða bæði.
  const vex = s.syna !== 'merkt'
  // Án valinnar jurtar sýnir útbreiðslulagið hve margar tegundir vaxa í hverjum reit.
  const UTBR_SKILYRDI = "JOIN tegundir t ON t.id = u.tegund_id WHERE t.stada = 'birt' AND t.fela_a_korti = 0"
  const [t, fundir, tegundir, utbr, thett, iReitVex] = await Promise.all([
    saekjaTexta(db),
    saekjaFundi(db, s),
    db
      .prepare(
        `SELECT t.slug, t.heiti FROM tegundir t WHERE t.stada = 'birt' AND t.fela_a_korti = 0 AND (
           EXISTS (SELECT 1 FROM innsendingar i WHERE i.tegund_id = t.id AND i.tegund = 'fundur' AND i.stada = 'birt')
           OR EXISTS (SELECT 1 FROM utbreidsla u WHERE u.tegund_id = t.id))`,
      )
      .all<{ slug: string; heiti: string }>(),
    s.tegund && vex
      ? db
          .prepare("SELECT u.reitur FROM utbreidsla u JOIN tegundir t ON t.id = u.tegund_id WHERE t.slug = ? AND t.stada = 'birt' AND t.fela_a_korti = 0")
          .bind(s.tegund)
          .all<{ reitur: string }>()
      : null,
    !s.tegund && vex ? db.prepare(`SELECT u.reitur, COUNT(*) AS n FROM utbreidsla u ${UTBR_SKILYRDI} GROUP BY u.reitur`).all<{ reitur: string; n: number }>() : null,
    !s.tegund && vex && s.reitur
      ? db.prepare(`SELECT t.slug, t.heiti, t.sida FROM utbreidsla u ${UTBR_SKILYRDI} AND u.reitur = ?`).bind(s.reitur).all<{ slug: string; heiti: string; sida: number }>()
      : null,
  ])
  const utbreidsla = utbr?.results.map((r) => r.reitur) ?? []
  const thettleiki = thett && thett.results.length ? new Map(thett.results.map((r) => [r.reitur, r.n])) : undefined
  const vexIReit = (iReitVex?.results ?? []).sort((a, b) => islenskRod(a.heiti, b.heiti))
  tegundir.results.sort((a, b) => islenskRod(a.heiti, b.heiti))

  const reitir = new Map<string, number>()
  if (s.syna !== 'vex') for (const f of fundir) if (f.reitur) reitir.set(f.reitur, (reitir.get(f.reitur) ?? 0) + 1)
  const tafla = new Map<Landshluti, number[]>(LANDSHLUTAR.map((l) => [l, Array(12).fill(0)]))
  for (const f of fundir) {
    const m = f.dags_athugunar ? Number(f.dags_athugunar.slice(5, 7)) : 0
    if (f.landshluti && m >= 1 && m <= 12) tafla.get(f.landshluti)![m - 1]++
  }
  const radir = LANDSHLUTAR.filter((l) => tafla.get(l)!.some((n) => n > 0))
  const iReit = s.reitur ? fundir.filter((f) => f.reitur === s.reitur) : []
  const synd = (s.reitur ? iReit : fundir).slice(0, s.reitur ? 50 : 12)

  // Slóð með sömu síu og nýjum reit (eða án reits).
  const slod = (reitur: string | null) => {
    const p = new URLSearchParams()
    if (s.tegund) p.set('tegund', s.tegund)
    if (s.manudur) p.set('manudur', String(s.manudur))
    if (s.blomgun) p.set('blomgun', '1')
    if (s.syna !== 'baedi') p.set('syna', s.syna)
    if (reitur) p.set('reitur', reitur)
    const q = p.toString()
    return `/kort${q ? `?${q}` : ''}${reitur ? '#reitur' : ''}`
  }
  const siad = !!(s.tegund || s.manudur || s.blomgun || s.syna !== 'baedi')

  return c.html(
    <Rammi t={t} titill={K.titill} virk="takaThatt" lysing={K.inngangur}>
      <section class="efnishaus">
        <div class="innri">
          <h1>{K.titill}</h1>
          <p class="inngangur">{K.inngangur}</p>
          <p>
            <a class="takki" href="/innsending?tegund=fundur">{K.skra}</a>
          </p>
        </div>
      </section>
      <section class="flotur kort-svid">
        <div class="innri">
          <form class="kort-sia vidmot" method="get" action="/kort">
            <label>
              <span>{K.tegund}</span>
              <select name="tegund">
                <option value="">{K.allarTegundir}</option>
                {tegundir.results.map((x) => (
                  <option value={x.slug} selected={x.slug === s.tegund}>{x.heiti}</option>
                ))}
              </select>
            </label>
            <label>
              <span>{K.manudur}</span>
              <select name="manudur">
                <option value="">{K.allirManudir}</option>
                {manudir.map((m, i) => (
                  <option value={String(i + 1)} selected={s.manudur === i + 1}>{m}</option>
                ))}
              </select>
            </label>
            <label class="gatreitur">
              <input type="checkbox" name="blomgun" value="1" checked={s.blomgun} />
              <span>{K.blomgun}</span>
            </label>
            <fieldset class="kort-syna">
              <legend>{K.synaTitill}</legend>
              {(['baedi', 'vex', 'merkt'] as const).map((k) => (
                <label class="gatreitur">
                  <input type="radio" name="syna" value={k} checked={s.syna === k} />
                  <span>{K.synaVal[k]}</span>
                </label>
              ))}
            </fieldset>
            <button class="takki" type="submit">{K.syna}</button>
            {siad && <a class="tengill" href="/kort">{K.hreinsa}</a>}
          </form>
          <p class="skra-fjoldi" role="status">{fundir.length ? K.fjoldi(fundir.length) : siad ? K.ekkert : K.ekkertEnn}</p>
          <div class="kort-grind">
            <figure class="kort-mynd">
              <Islandskort reitir={reitir} valinn={s.reitur} slod={slod} utbreidsla={utbreidsla.length ? utbreidsla : undefined} thettleiki={thettleiki} />
              {(utbreidsla.length > 0 || thettleiki) && (
                <figcaption>
                  {thettleiki && (
                    <>
                      <p class="smatt vidmot">{K.thettleikiSkyring}</p>
                      <ul class="kort-skyring vidmot smatt">
                        {K.thettleikiBil.map((b, i) => (
                          <li class={`s-th-${i + 1}`}>{b}</li>
                        ))}
                        {s.syna !== 'vex' && <li class="s-fundir s-fundir-dokk">{vefur.utbreidsla.skyringFundir}</li>}
                      </ul>
                    </>
                  )}
                  {utbreidsla.length > 0 && (
                    <ul class="kort-skyring vidmot smatt">
                      <li class="s-utbreidsla">{vefur.utbreidsla.skyringUtbreidsla}</li>
                      {s.syna !== 'vex' && <li class="s-fundir">{vefur.utbreidsla.skyringFundir}</li>}
                    </ul>
                  )}
                  <p class="smatt aukatexti">{vefur.utbreidsla.heimild}</p>
                </figcaption>
              )}
            </figure>
            <div class="kort-hlid" id="reitur">
              {s.reitur ? (
                <>
                  <h2>{K.iReitnum}</h2>
                  <p class="aukatexti vidmot">
                    {K.fjoldi(iReit.length)}
                    {' · '}
                    <a class="tengill" href={slod(null)}>{K.allirReitir}</a>
                  </p>
                </>
              ) : (
                <>
                  <h2>{thettleiki ? K.hvadVex : K.nyjustu}</h2>
                  {thettleiki ? <p class="aukatexti vidmot">{K.smelltuVex}</p> : reitir.size > 0 && <p class="aukatexti vidmot">{K.smelltu}</p>}
                </>
              )}
              {vexIReit.length > 0 && (
                <>
                  <h3 class="kort-undirfyrirsogn">{K.vaxaIReitnum(vexIReit.length)}</h3>
                  <p class="kort-vex-listi">
                    {vexIReit.map((x, i) => (
                      <>
                        {i > 0 && ', '}
                        {x.sida ? <a class="tengill" href={`/jurtir/${x.slug}`}>{x.heiti}</a> : x.heiti}
                      </>
                    ))}
                  </p>
                  {s.syna !== 'vex' && <h3 class="kort-undirfyrirsogn">{K.merkingarIReitnum}</h3>}
                </>
              )}
              {s.syna === 'vex' ? null : synd.length > 0 ? (
                <ol class="kort-fundir">
                  {synd.map((f) => (
                    <li>
                      <p class="vidmot smatt aukatexti">
                        {[innsendingYfirskrift({ tegund: 'fundur', ...f }), f.landshluti ? landshlutar[f.landshluti] : null].filter(Boolean).join(' · ')}
                      </p>
                      <h3>{f.sida ? <a class="tengill" href={`/jurtir/${f.slug}`}>{f.heiti}</a> : f.heiti}</h3>
                      {f.texti && <p class="smatt">{f.texti}</p>}
                    </li>
                  ))}
                </ol>
              ) : (
                <p class="aukatexti">{siad || s.reitur ? K.ekkert : K.ekkertEnn}</p>
              )}
            </div>
          </div>
        </div>
      </section>
      {radir.length > 0 && (
        <section class="flotur ljost-2">
          <div class="innri">
            <h2>{K.eftirLandshlutum}</h2>
            <p class="aukatexti">{K.eftirLandshlutumHjalp}</p>
            <div class="tafla-rammi">
              <table class="kort-tafla vidmot">
                <thead>
                  <tr>
                    <th scope="col">{K.landshluti}</th>
                    {manudirStutt.map((m, i) => (
                      <th scope="col">
                        <abbr title={manudir[i]}>{m}</abbr>
                      </th>
                    ))}
                    <th scope="col">{K.samtals}</th>
                  </tr>
                </thead>
                <tbody>
                  {radir.map((l) => {
                    const r = tafla.get(l)!
                    return (
                      <tr>
                        <th scope="row">{landshlutar[l]}</th>
                        {r.map((n) => (
                          <td class={n ? 'ja' : undefined}>{n || ''}</td>
                        ))}
                        <td>{r.reduce((a, b) => a + b, 0)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
      <section class="flotur">
        <div class="innri kort-skra">
          <h2>{K.skra}</h2>
          <p>{K.skraTexti}</p>
          <p>
            <a class="takki" href={`/innsending?tegund=fundur${s.tegund ? `&jurt=${encodeURIComponent(s.tegund)}` : ''}`}>{K.skra}</a>
          </p>
        </div>
      </section>
    </Rammi>,
  )
})
