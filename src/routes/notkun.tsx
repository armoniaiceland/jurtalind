// Hefðbundin notkun (SPEC.md 6c, verk 17): /notkun?q=kvef. Allur texti kemur frá
// grasakonunni í admin. Hver færsla sýnir grunn (hefð eða rannsóknir), varúð og heimild,
// og fyrirvarinn er efst á hverri síðu.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { valkostir, vefur } from '../i18n/is'
import { leitarord, samheiti } from '../lib/kvillar'
import { islenskRod, leitartexti } from '../lib/texti'
import { saekjaTexta } from '../lib/vefur'
import { Md, Rammi } from '../views/vefur'
import { birtarSidur } from './sidur'

export const notkun = new Hono<AppEnv>()

const N = vefur.notkun
const MEST_ORD = 6

export type Notkunarfaersla = {
  id: number
  kvilli: string
  lysing_md: string
  varud_md: string
  heimild: string
  grunnur: 'hefdbundin' | 'rannsokn'
  ema_slod: string | null
  slug: string
  heiti: string
  sida: number
}

const VELJA = `SELECT n.id, n.kvilli, n.lysing_md, n.varud_md, n.heimild, n.grunnur, n.ema_slod, t.slug, t.heiti, t.sida
  FROM notkun n JOIN tegundir t ON t.id = n.tegund_id
  WHERE n.stada = 'birt' AND t.stada = 'birt'`

/**
 * Birtar færslur þar sem öll leitarorðin finnast í kvillanum eða heiti tegundarinnar.
 * Orð má líka finna í gegnum samheiti (src/lib/kvillar.ts), t.d. „magaverkur“ → meltingartruflanir.
 */
export async function leitaNotkun(db: D1Database, q: string): Promise<Notkunarfaersla[]> {
  const ord = leitarord(leitartexti(q).split(' ').filter(Boolean)).slice(0, MEST_ORD)
  if (!ord.length) return []
  const gildi: string[] = []
  const breyta = (v: string) => `?${gildi.push(`%${v}%`)}`
  const skilyrdi = ord
    .map((o) => {
      const ord1 = breyta(o)
      const auka = samheiti(o).map((k) => ` OR n.kvilli_leit LIKE ${breyta(k)}`).join('')
      return ` AND (n.kvilli_leit LIKE ${ord1} OR t.leit LIKE ${ord1}${auka})`
    })
    .join('')
  const { results } = await db.prepare(VELJA + skilyrdi).bind(...gildi).all<Notkunarfaersla>()
  return results.sort((a, b) => islenskRod(a.kvilli, b.kvilli) || islenskRod(a.heiti, b.heiti))
}

export async function notkunTegundar(db: D1Database, tegundId: number): Promise<Notkunarfaersla[]> {
  const { results } = await db.prepare(`${VELJA} AND t.id = ?1`).bind(tegundId).all<Notkunarfaersla>()
  return results.sort((a, b) => islenskRod(a.kvilli, b.kvilli))
}

export function Fyrirvari(props: { tengill: boolean }) {
  return (
    <p class="varud">
      {N.fyrirvari}
      {props.tengill && (
        <>
          {' '}
          <a class="tengill" href="/s/fyrirvari">{`${N.fyrirvariTengill} →`}</a>
        </>
      )}
    </p>
  )
}

/** Ein færsla. `synaTegund` á leitarsíðunni, `synaKvilla` á síðu tegundarinnar. */
export function NotkunFaersla(props: { f: Notkunarfaersla; fyrirsogn: 'tegund' | 'kvilli' }) {
  const { f } = props
  const ema = f.ema_slod && /^https:\/\//.test(f.ema_slod) ? f.ema_slod : null
  return (
    <li class="notkun-faersla" id={`notkun-${f.id}`}>
      <h3>
        {props.fyrirsogn === 'tegund' ? (
          f.sida ? <a class="tengill" href={`/jurtir/${f.slug}`}>{f.heiti}</a> : f.heiti
        ) : (
          f.kvilli.charAt(0).toUpperCase() + f.kvilli.slice(1)
        )}
      </h3>
      <p class="vidmot smatt notkun-grunnur">
        {`${N.grunnur}: `}
        <strong>{valkostir.grunnur[f.grunnur]}</strong>
        {props.fyrirsogn === 'tegund' && ` · ${f.kvilli}`}
      </p>
      <Md texti={f.lysing_md} />
      <div class="varud">
        <p>
          <strong class="vidmot">{N.varud}</strong>
        </p>
        <Md texti={f.varud_md} class="" />
      </div>
      <p class="smatt notkun-heimild">
        <span class="vidmot">{`${N.heimild}: `}</span>
        {f.heimild}
      </p>
      {ema && (
        <p class="smatt">
          <a class="tengill" href={ema} rel="noopener">{N.ema}</a>
        </p>
      )}
    </li>
  )
}

notkun.get('/notkun', async (c) => {
  const db = c.env.DB
  const q = (c.req.query('q') ?? '').trim().slice(0, 100)
  const [t, upplysingasidur, kvillar, radir] = await Promise.all([
    saekjaTexta(db),
    birtarSidur(db),
    db
      .prepare(
        `SELECT n.kvilli, COUNT(*) AS n FROM notkun n JOIN tegundir t ON t.id = n.tegund_id
         WHERE n.stada = 'birt' AND t.stada = 'birt' GROUP BY n.kvilli_leit`,
      )
      .all<{ kvilli: string; n: number }>(),
    q ? leitaNotkun(db, q) : Promise.resolve([]),
  ])
  const listi = kvillar.results.sort((a, b) => islenskRod(a.kvilli, b.kvilli))
  return c.html(
    <Rammi t={t} titill={q ? `${N.titill}: ${q}` : N.titill} virk="jurtir" breyta="/admin/notkun">
      <section class="efnishaus">
        <div class="innri">
          <h1>{N.titill}</h1>
          <p class="inngangur">{N.inngangur}</p>
          <Fyrirvari tengill={upplysingasidur.has('fyrirvari')} />
          <form class="notkun-leit vidmot" action="/notkun" method="get" role="search">
            <label for="notkun-q">{N.leitReitur}</label>
            <div>
              <input id="notkun-q" type="search" name="q" value={q} maxlength={100} list="notkun-tillogur" autocomplete="off" placeholder={N.leitarDaemi} />
              <button class="takki" type="submit">{N.leita}</button>
            </div>
            <datalist id="notkun-tillogur">
              {[...new Set([...N.algeng, ...N.tillogur, ...listi.map((k) => k.kvilli)])].map((v) => <option value={v} />)}
            </datalist>
          </form>
          <p class="notkun-algeng vidmot">
            <span class="aukatexti">{N.algengtMerki}</span>{' '}
            {N.algeng.map((v, i) => (
              <>
                {i > 0 && ' · '}
                <a class="tengill" href={`/notkun?q=${encodeURIComponent(v)}`}>{v}</a>
              </>
            ))}
          </p>
        </div>
      </section>
      <section class="flotur notkun">
        <div class="innri">
          {q && (
            <>
              <p class="skra-fjoldi" role="status">{radir.length ? N.fjoldi(radir.length) : N.ekkert(q)}</p>
              {radir.length > 0 && (
                <ol class="notkun-listi">
                  {radir.map((f) => (
                    <NotkunFaersla f={f} fyrirsogn="tegund" />
                  ))}
                </ol>
              )}
            </>
          )}
          <h2 class={q ? 'notkun-allir' : undefined}>{N.allir}</h2>
          {listi.length ? (
            <ul class="notkun-kvillar vidmot">
              {listi.map((k) => (
                <li>
                  <a class="tengill" href={`/notkun?q=${encodeURIComponent(k.kvilli)}`}>{k.kvilli}</a>
                  <span class="aukatexti">{` (${k.n})`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p class="aukatexti">{N.engarFaerslur}</p>
          )}
        </div>
      </section>
    </Rammi>,
  )
})
