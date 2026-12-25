// Hefðbundin notkun (SPEC.md 6c, verk 17): /notkun?q=kvef og kvillasíður /notkun/kvef. Allur texti kemur frá
// grasakonunni í admin. Hver færsla sýnir grunn (hefð eða rannsóknir), varúð og heimild,
// og fyrirvarinn er efst á hverri síðu.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { valkostir, vefur } from '../i18n'
import { leitarord, samheiti } from '../lib/kvillar'
import { islenskRod, leitartexti } from '../lib/texti'
import { saekjaTexta } from '../lib/vefur'
import { Md, Rammi } from '../views/vefur'
import { birtarSidur } from './sidur'
import { ekkiFundid } from './public'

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

const VELJA = `SELECT n.id, n.kvilli, n.kvilli_leit, n.lysing_md, n.varud_md, n.heimild, n.grunnur, n.ema_slod, t.slug, t.heiti, t.sida, t.leit
  FROM notkun n JOIN tegundir t ON t.id = n.tegund_id
  WHERE n.stada = 'birt' AND t.stada = 'birt'`

/** Leitarorð úr fyrirspurn, eins og leitin notar þau. */
function ordILeit(q: string): string[] {
  return leitarord(leitartexti(q).split(' ').filter(Boolean)).slice(0, MEST_ORD)
}

/**
 * Hvort færsla passar við öll leitarorðin: hvert orð finnst í kvillanum eða heiti tegundarinnar,
 * eða samheiti þess í kvillanum (src/lib/kvillar.ts), t.d. „magaverkur“ → meltingartruflanir.
 * Sama regla gildir um leitina og fjöldann í listanum „Allir kvillar“, svo talan þar sé alltaf
 * jafn mörgum færslum og tengillinn sýnir.
 */
function passar(ord: string[], f: { kvilli_leit: string | null; leit: string | null }): boolean {
  const k = f.kvilli_leit ?? ''
  const t = f.leit ?? ''
  return ord.length > 0 && ord.every((o) => k.includes(o) || t.includes(o) || samheiti(o).some((s) => k.includes(s)))
}

type Rod = Notkunarfaersla & { kvilli_leit: string | null; leit: string | null }

async function allarFaerslur(db: D1Database): Promise<Rod[]> {
  return (await db.prepare(VELJA).all<Rod>()).results
}

/** Birtar færslur þar sem öll leitarorðin finnast (sjá `passar`). */
export async function leitaNotkun(db: D1Database, q: string, allar?: Rod[]): Promise<Notkunarfaersla[]> {
  const ord = ordILeit(q)
  if (!ord.length) return []
  return (allar ?? (await allarFaerslur(db)))
    .filter((f) => passar(ord, f))
    .sort((a, b) => islenskRod(a.kvilli, b.kvilli) || islenskRod(a.heiti, b.heiti))
}

export async function notkunTegundar(db: D1Database, tegundId: number): Promise<Notkunarfaersla[]> {
  const { results } = await db.prepare(`${VELJA} AND t.id = ?1`).bind(tegundId).all<Notkunarfaersla>()
  return results.sort((a, b) => islenskRod(a.kvilli, b.kvilli))
}

/**
 * Kvillasíður (/notkun/:slod): ein síða fyrir hvert orð sem fólk leitar að, t.d. „Hálsbólga“.
 * Orðin eru algengu leitirnar og tillögurnar í `vefur.notkun`; færslurnar eru þær sömu og leitin
 * skilar (með samheitunum í src/lib/kvillar.ts). Síða með færri en `KVILLASIDA_LAGMARK` færslur
 * er `noindex` og ekki í vefkortinu, svo Google fái ekki þunnar síður.
 */
export const KVILLASIDA_LAGMARK = 2
export const kvillaSlod = (ord: string) => leitartexti(ord).replace(/ /g, '-')
const KVILLAORD = [...new Map([...N.algeng, ...N.tillogur].map((o) => [kvillaSlod(o), o])).entries()]

export async function kvillasidur(db: D1Database, allar?: Rod[]): Promise<{ slod: string; ord: string; faerslur: Notkunarfaersla[] }[]> {
  const a = allar ?? (await allarFaerslur(db))
  const ut = await Promise.all(KVILLAORD.map(async ([slod, ord]) => ({ slod, ord, faerslur: await leitaNotkun(db, ord, a) })))
  return ut.filter((k) => k.faerslur.length > 0).sort((x, y) => islenskRod(x.ord, y.ord))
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
  const [t, upplysingasidur, allar] = await Promise.all([saekjaTexta(db), birtarSidur(db), allarFaerslur(db)])
  const radir = q ? await leitaNotkun(db, q, allar) : []
  const sidur = await kvillasidur(db, allar)
  // Einn liður á hvern kvilla; fjöldinn er sá sem tengillinn (leit að heiti kvillans) sýnir.
  const kvillar = new Map<string, string>()
  for (const f of allar) if (f.kvilli_leit && !kvillar.has(f.kvilli_leit)) kvillar.set(f.kvilli_leit, f.kvilli)
  const listi = [...kvillar.values()]
    .map((kvilli) => ({ kvilli, n: allar.filter((f) => passar(ordILeit(kvilli), f)).length }))
    .sort((a, b) => islenskRod(a.kvilli, b.kvilli))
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
          {sidur.length > 0 && (
            <p class="notkun-algeng vidmot">
              <span class="aukatexti">{N.algengtMerki}</span>{' '}
              {sidur.map((k, i) => (
                <>
                  {i > 0 && ' · '}
                  <a class="tengill" href={`/notkun/${k.slod}`}>{k.ord}</a>
                </>
              ))}
            </p>
          )}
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
                  <a class="tengill" href={sidur.some((x) => x.slod === kvillaSlod(k.kvilli)) ? `/notkun/${kvillaSlod(k.kvilli)}` : `/notkun?q=${encodeURIComponent(k.kvilli)}`}>{k.kvilli}</a>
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

notkun.get('/notkun/:slod', async (c) => {
  const db = c.env.DB
  const [t, upplysingasidur, sidur] = await Promise.all([saekjaTexta(db), birtarSidur(db), kvillasidur(db)])
  const k = sidur.find((x) => x.slod === c.req.param('slod'))
  if (!k) return ekkiFundid(c, t)
  const jurtir = [...new Set(k.faerslur.map((f) => f.heiti))]
  const adrar = sidur.filter((x) => x.slod !== k.slod && x.faerslur.length >= KVILLASIDA_LAGMARK)
  return c.html(
    <Rammi
      t={t}
      titill={N.kvillaTitill(k.ord)}
      lysing={N.kvillaLysing(k.ord, jurtir)}
      virk="jurtir"
      breyta="/admin/notkun"
      ekkiSkra={k.faerslur.length < KVILLASIDA_LAGMARK || undefined}
    >
      <section class="efnishaus">
        <div class="innri">
          <p class="vidmot">
            <a class="tengill" href="/notkun">{`← ${N.titill}`}</a>
          </p>
          <h1>{k.ord}</h1>
          <p class="inngangur">{N.kvillaInngangur(jurtir)}</p>
          <Fyrirvari tengill={upplysingasidur.has('fyrirvari')} />
        </div>
      </section>
      <section class="flotur notkun">
        <div class="innri">
          <p class="skra-fjoldi">{N.fjoldi(k.faerslur.length)}</p>
          <ol class="notkun-listi">
            {k.faerslur.map((f) => (
              <NotkunFaersla f={f} fyrirsogn="tegund" />
            ))}
          </ol>
          {adrar.length > 0 && (
            <>
              <h2 class="notkun-allir">{N.adrirKvillar}</h2>
              <p class="notkun-algeng vidmot">
                {adrar.map((x, i) => (
                  <>
                    {i > 0 && ' · '}
                    <a class="tengill" href={`/notkun/${x.slod}`}>{x.ord}</a>
                  </>
                ))}
              </p>
            </>
          )}
        </div>
      </section>
    </Rammi>,
  )
})
