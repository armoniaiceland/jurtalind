// Samskipti við lesendur (SPEC.md, 6h): /innsending (minningar og fundir), /spurningar
// („Spurðu grasakonuna“), POST /athugasemd, /eyda/:lykill og /personuvernd.
// Formin virka án JS nema Turnstile-ruslvörnin. Ekkert birtist fyrr en grasakonan samþykkir.

import { Hono, type Context } from 'hono'
import type { Child } from 'hono/jsx'
import type { AppEnv } from '../env'
import { landshlutar, vefur, type Landshluti } from '../i18n/is'
import { landshlutiReits, reitHorn, reiturUrSmelli, SMELLIKORT } from '../lib/kort'
import {
  dagsreitur,
  gerdUrLykli,
  hreinsa,
  HAMARK,
  innanMarka,
  netfangsreitur,
  nuna,
  nyrEydingarlykill,
  opidFyrirInnsendingum,
  textareitur,
  TOFLUR,
  turnstileIlagi,
  type Villur,
} from '../lib/samskipti'
import { islenskRod } from '../lib/texti'
import { lesendaSkeyti, tilkynna } from '../lib/tilkynning'
import { saekjaTexta, type Textar } from '../lib/vefur'
import { sammaUppruni } from '../middleware/auth'
import { Athugasemdir, dagsetningStutt, Formlok, Formreitur, Lesendafaersla, Lokad, type Lesendatexti } from '../views/samskipti'
import { Md, Rammi } from '../views/vefur'

export const samskipti = new Hono<AppEnv>()
samskipti.use('*', sammaUppruni)

const S = vefur.samskipti
const I = vefur.innsending
const Q = vefur.spurningar
const KO = vefur.kort

export type Form = Record<string, string | File | (string | File)[]>
type TegundVal = { id: number; slug: string; heiti: string }

const ip = (c: Context<AppEnv>) => c.req.header('cf-connecting-ip')

async function birtarTegundir(db: D1Database): Promise<TegundVal[]> {
  const { results } = await db.prepare("SELECT id, slug, heiti FROM tegundir WHERE stada = 'birt'").all<TegundVal>()
  return results.sort((a, b) => islenskRod(a.heiti, b.heiti))
}

/** Gildi tegundar úr formi: id birtrar tegundar eða null. */
async function tegundUrFormi(db: D1Database, v: string, villur: Villur): Promise<number | null> {
  if (!v) return null
  const id = Number(v)
  const r = Number.isInteger(id) ? await db.prepare("SELECT id FROM tegundir WHERE id = ? AND stada = 'birt'").bind(id).first<{ id: number }>() : null
  if (!r) villur.tegund_id = 'ogilt'
  return r?.id ?? null
}

/**
 * Sameiginleg lokaathugun: gildra, samþykki, Turnstile og takmörk. Skilar 'gildra' ef
 * róbót fyllti út falda reitinn (þá er látið sem allt hafi gengið vel en ekkert vistað).
 */
export async function lokaathugun(c: Context<AppEnv>, form: Form, villur: Villur): Promise<'gildra' | 'ok' | 'villa'> {
  if (hreinsa(form.vefsida)) return 'gildra'
  if (form.samthykki !== '1') villur.samthykki = 'skylda'
  if (Object.keys(villur).length) return 'villa'
  if (!(await turnstileIlagi(c.env, hreinsa(form['cf-turnstile-response']), ip(c)))) {
    villur.turnstile = 'ogilt'
    return 'villa'
  }
  if (!(await innanMarka(c.env.DB, ip(c)))) {
    villur.takmork = 'ogilt'
    return 'villa'
  }
  return 'ok'
}

export function takkGildra(c: Context<AppEnv>, t: Textar) {
  c.header('Cache-Control', 'no-store')
  return c.html(
    <Rammi t={t} titill={S.takk}>
      <section class="efnishaus">
        <div class="innri">
          <h1>{S.takk}</h1>
          <p class="inngangur">{S.takkTexti}</p>
        </div>
      </section>
    </Rammi>,
  )
}

const adminSlod = (c: Context<AppEnv>) => new URL('/admin/innsendingar', c.req.url).toString()
async function heitiTegundar(db: D1Database, id: number | null): Promise<string | null> {
  if (!id) return null
  return (await db.prepare('SELECT heiti FROM tegundir WHERE id = ?').bind(id).first<{ heiti: string }>())?.heiti ?? null
}

const kvittun = (c: Context<AppEnv>, lykill: string) => c.redirect(`/eyda/${lykill}?ny=1`, 303)

// --- Minningar og fundir -------------------------------------------------------

type InnsendingGildi = {
  tegund?: string
  tegund_id?: string
  texti?: string
  byggdarlag?: string
  dags_athugunar?: string
  blomgun?: boolean
  nafn?: string
  netfang?: string
  /** 10 km reitur (SPEC 6d), valinn með smelli á kortið. */
  reitur?: string
  landshluti?: string
}

/** „Hvar fannstu hana?“: smellikort (virkar án JS: <input type="image">) og landshluti til vara. */
function Stadarval(props: { g: InnsendingGildi; villur: Villur }) {
  const { g } = props
  const reitur = g.reitur && reitHorn(g.reitur) ? g.reitur : ''
  const lh = reitur ? landshlutiReits(reitur) : null
  return (
    <fieldset class={`reitur stadarval${props.villur.reitur ? ' villa-reitur' : ''}`}>
      <legend>{KO.hvar}</legend>
      <p class="hjalp">{KO.hvarHjalp}</p>
      <input type="hidden" name="reitur" value={reitur} />
      <div class="smellikort">
        <input
          type="image"
          name="kort"
          src={`/kort.svg${reitur ? `?reitur=${reitur}` : ''}`}
          width={SMELLIKORT.breidd}
          height={SMELLIKORT.haed}
          alt={KO.smellikortAlt}
          formaction="/innsending/reitur#stadur"
          formnovalidate
        />
      </div>
      {props.villur.reitur && <p class="villa">{S.villur[props.villur.reitur]}</p>}
      {lh && (
        <p class="vidmot" role="status">
          {KO.valinnReitur(landshlutar[lh])}{' '}
          <button class="tengill-takki" type="submit" name="hreinsa_reit" value="1" formaction="/innsending/reitur#stadur" formnovalidate>
            {KO.hreinsaReit}
          </button>
        </p>
      )}
      {!lh && (
        <label class="landshluti-val">
          <span>{KO.landshlutiVal}</span>
          <select name="landshluti">
            <option value="">{KO.enginnLandshluti}</option>
            {(Object.entries(landshlutar) as [Landshluti, string][]).map(([k, v]) => (
              <option value={k} selected={g.landshluti === k}>{v}</option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  )
}

function InnsendingForm(props: { tegundir: TegundVal[]; gildi: InnsendingGildi; villur: Villur; sitekey?: string }) {
  const { gildi: g, villur } = props
  const tegund = g.tegund === 'fundur' ? 'fundur' : 'minning'
  return (
    <form class="form lesendaform" method="post" action="/innsending">
      <fieldset class="reitur">
        <legend>{I.tegund}</legend>
        <div class="gatreitir">
          {(['minning', 'fundur'] as const).map((k) => (
            <label>
              <input type="radio" name="tegund" value={k} checked={tegund === k} />
              {I.tegundir[k]}
            </label>
          ))}
        </div>
      </fieldset>
      <Formreitur id="i-jurt" merki={I.jurt} villa={villur.tegund_id}>
        <select id="i-jurt" name="tegund_id">
          <option value="">{I.engin}</option>
          {props.tegundir.map((t) => (
            <option value={String(t.id)} selected={String(t.id) === g.tegund_id}>{t.heiti}</option>
          ))}
        </select>
      </Formreitur>
      <Formreitur id="i-texti" merki={I.texti} villa={villur.texti} hjalp={I.textiHjalp}>
        <textarea id="i-texti" name="texti" required maxlength={HAMARK.texti}>{g.texti ?? ''}</textarea>
      </Formreitur>
      <div id="stadur">
        <Stadarval g={g} villur={villur} />
      </div>
      <Formreitur id="i-byggdarlag" merki={I.byggdarlag} villa={villur.byggdarlag}>
        <input id="i-byggdarlag" type="text" name="byggdarlag" value={g.byggdarlag ?? ''} maxlength={HAMARK.byggdarlag} />
      </Formreitur>
      <div class="tvidalka">
        <Formreitur id="i-dags" merki={I.dags} villa={villur.dags_athugunar}>
          <input id="i-dags" type="date" name="dags_athugunar" value={g.dags_athugunar ?? ''} />
        </Formreitur>
        <div class="reitur">
          <span class="merki-reits" aria-hidden="true">&nbsp;</span>
          <label class="gatreitur">
            <input type="checkbox" name="blomgun" value="1" checked={!!g.blomgun} />
            <span>{I.blomgun}</span>
          </label>
        </div>
      </div>
      <Formreitur id="i-nafn" merki={S.nafn} villa={villur.nafn}>
        <input id="i-nafn" type="text" name="nafn" value={g.nafn ?? ''} maxlength={HAMARK.nafn} autocomplete="name" />
      </Formreitur>
      <Formreitur id="i-netfang" merki={S.netfang} villa={villur.netfang} hjalp={S.netfangHjalp}>
        <input id="i-netfang" type="email" name="netfang" value={g.netfang ?? ''} required maxlength={HAMARK.netfang} autocomplete="email" />
      </Formreitur>
      <Formlok sitekey={props.sitekey} villur={villur} hnappur={S.senda} />
    </form>
  )
}

type InnsendingRod = { id: number; tegund: string; nafn: string | null; byggdarlag: string | null; texti: string; dags_athugunar: string | null; blomgun: number; created_at: string; slug: string | null; heiti: string | null }

export function innsendingYfirskrift(r: Pick<InnsendingRod, 'tegund' | 'nafn' | 'byggdarlag' | 'dags_athugunar' | 'blomgun'>): string {
  const hlutar = [r.nafn || S.nafnlaust]
  if (r.tegund === 'fundur') {
    hlutar.push(r.dags_athugunar ? I.fundur(dagsetningStutt(r.dags_athugunar)) : I.tegundir.fundur.split(' ')[0])
    if (r.blomgun) hlutar.push(I.iBloma)
  }
  if (r.byggdarlag) hlutar.push(r.byggdarlag)
  return hlutar.join(' · ')
}

async function innsendingSida(c: Context<AppEnv>, gildi: InnsendingGildi, villur: Villur, stada: 200 | 400 = 200) {
  const db = c.env.DB
  const [t, tegundir, radir] = await Promise.all([
    saekjaTexta(db),
    birtarTegundir(db),
    db
      .prepare(
        `SELECT i.id, i.tegund, i.nafn, i.byggdarlag, i.texti, i.dags_athugunar, i.blomgun, i.created_at, t.slug, t.heiti
         FROM innsendingar i LEFT JOIN tegundir t ON t.id = i.tegund_id AND t.stada = 'birt'
         WHERE i.stada = 'birt' ORDER BY i.created_at DESC LIMIT 50`,
      )
      .all<InnsendingRod>(),
  ])
  if (stada !== 200) c.header('Cache-Control', 'no-store')
  return c.html(
    <Rammi t={t} titill={I.titill} virk="takaThatt">
      <section class="efnishaus">
        <div class="innri">
          <h1>{I.titill}</h1>
          <p class="inngangur">{t('sidur.innsending_inngangur')}</p>
        </div>
      </section>
      <section class="flotur lesendasida">
        <div class="innri tvo-svaedi">
          <div>
            {Object.keys(villur).length > 0 && <p class="skilabod villa" role="alert">{S.villur.form}</p>}
            {opidFyrirInnsendingum(c.env) ? <InnsendingForm tegundir={tegundir} gildi={gildi} villur={villur} sitekey={c.env.TURNSTILE_SITEKEY} /> : <Lokad />}
          </div>
          <div>
            <h2>{I.nyjast}</h2>
            {radir.results.length ? (
              <ol class="lesendalisti">
                {radir.results.map((r) => (
                  <Lesendafaersla
                    f={{ id: r.id, nafn: r.nafn, texti: r.texti, dags: r.created_at }}
                    yfirskrift={innsendingYfirskrift(r)}
                    jurt={r.slug ? { slod: `/jurtir/${r.slug}`, heiti: r.heiti! } : null}
                  />
                ))}
              </ol>
            ) : (
              <p class="aukatexti">{I.ekkertEnn}</p>
            )}
          </div>
        </div>
      </section>
    </Rammi>,
    stada,
  )
}

samskipti.get('/innsending', async (c) => {
  const jurt = c.req.query('jurt')
  let tegund_id = ''
  if (jurt) {
    const r = await c.env.DB.prepare("SELECT id FROM tegundir WHERE slug = ? AND stada = 'birt'").bind(jurt).first<{ id: number }>()
    if (r) tegund_id = String(r.id)
  }
  return innsendingSida(c, { tegund: c.req.query('tegund') ?? 'minning', tegund_id }, {})
})

function innsendingUrFormi(form: Form): InnsendingGildi {
  return {
    tegund: hreinsa(form.tegund) === 'fundur' ? 'fundur' : 'minning',
    tegund_id: hreinsa(form.tegund_id),
    texti: hreinsa(form.texti),
    byggdarlag: hreinsa(form.byggdarlag).replace(/\s+/g, ' '),
    dags_athugunar: hreinsa(form.dags_athugunar),
    blomgun: form.blomgun === '1',
    nafn: hreinsa(form.nafn).replace(/\s+/g, ' '),
    netfang: hreinsa(form.netfang),
    reitur: hreinsa(form.reitur),
    landshluti: hreinsa(form.landshluti),
  }
}

/** Smellt á kortið (eða „Taka reitinn út“): reiturinn reiknaður og formið sýnt aftur, ekkert vistað. */
samskipti.post('/innsending/reitur', async (c) => {
  const form = (await c.req.parseBody()) as Form
  const g = innsendingUrFormi(form)
  const villur: Villur = {}
  if (form.hreinsa_reit === '1') g.reitur = ''
  else {
    const r = reiturUrSmelli(Number(form['kort.x']), Number(form['kort.y']))
    if (r) g.reitur = r
    else villur.reitur = 'iSjo'
  }
  c.header('Cache-Control', 'no-store')
  return innsendingSida(c, g, villur)
})

samskipti.post('/innsending', async (c) => {
  if (!opidFyrirInnsendingum(c.env)) return c.text(S.lokad, 403)
  const db = c.env.DB
  const form = (await c.req.parseBody()) as Form
  const villur: Villur = {}
  const g = innsendingUrFormi(form)
  // Reitur aðeins ef hann er gildur; landshluti úr reitnum, annars valinn.
  const reitur = g.tegund === 'fundur' && g.reitur && reitHorn(g.reitur) ? g.reitur : null
  const landshluti =
    g.tegund !== 'fundur' ? null : reitur ? landshlutiReits(reitur) : Object.hasOwn(landshlutar, g.landshluti ?? '') ? (g.landshluti as Landshluti) : null
  const tegund_id = await tegundUrFormi(db, g.tegund_id!, villur)
  const texti = textareitur(villur, 'texti', g.texti!, { skylda: true, hamark: HAMARK.texti })
  const byggdarlag = textareitur(villur, 'byggdarlag', g.byggdarlag!, { hamark: HAMARK.byggdarlag })
  const nafn = textareitur(villur, 'nafn', g.nafn!, { hamark: HAMARK.nafn })
  const netfang = netfangsreitur(villur, g.netfang!, true)
  const dags = g.tegund === 'fundur' ? dagsreitur(villur, g.dags_athugunar!) : null
  const nidurstada = await lokaathugun(c, form, villur)
  if (nidurstada === 'gildra') return takkGildra(c, await saekjaTexta(db))
  if (nidurstada === 'villa') return innsendingSida(c, g, villur, 400)
  const lykill = nyrEydingarlykill('innsending')
  await db
    .prepare(
      `INSERT INTO innsendingar (tegund, tegund_id, nafn, byggdarlag, texti, dags_athugunar, blomgun, netfang, samthykki_birting, samthykki_at, eydingarlykill, reitur, landshluti)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
    )
    .bind(g.tegund, tegund_id, nafn, byggdarlag, texti, dags, g.tegund === 'fundur' && g.blomgun ? 1 : 0, netfang, nuna(), lykill, reitur, landshluti)
    .run()
  const um = [await heitiTegundar(db, tegund_id), byggdarlag, landshluti ? landshlutar[landshluti] : null].filter(Boolean).join(', ')
  await tilkynna(c, lesendaSkeyti({ gerd: g.tegund === 'fundur' ? 'fundur' : 'minning', nafn, netfang, um, texti: texti!, slod: adminSlod(c) }))
  return kvittun(c, lykill)
})

// --- Spurðu grasakonuna ---------------------------------------------------------

type SpurningGildi = { spurning?: string; tegund_id?: string; nafn?: string; netfang?: string }
type SpurningRod = { id: number; nafn: string | null; spurning: string; svar_md: string; birt_at: string; slug: string | null; heiti: string | null }

export function Spurningalisti(props: { radir: SpurningRod[]; synaJurt?: boolean }) {
  return (
    <ol class="lesendalisti spurningalisti">
      {props.radir.map((r) => (
        <Lesendafaersla
          f={{ id: r.id, nafn: r.nafn, texti: r.spurning, svar_md: r.svar_md, dags: r.birt_at }}
          yfirskrift={Q.spyr(r.nafn || S.nafnlaust)}
          jurt={props.synaJurt && r.slug ? { slod: `/jurtir/${r.slug}`, heiti: r.heiti! } : null}
        />
      ))}
    </ol>
  )
}

async function spurningaSida(c: Context<AppEnv>, gildi: SpurningGildi, villur: Villur, stada: 200 | 400 = 200) {
  const db = c.env.DB
  const [t, tegundir, radir] = await Promise.all([
    saekjaTexta(db),
    birtarTegundir(db),
    db
      .prepare(
        `SELECT s.id, s.nafn, s.spurning, s.svar_md, s.birt_at, t.slug, t.heiti
         FROM spurningar s LEFT JOIN tegundir t ON t.id = s.tegund_id AND t.stada = 'birt'
         WHERE s.stada = 'birt' AND s.svar_md IS NOT NULL ORDER BY s.birt_at DESC LIMIT 100`,
      )
      .all<SpurningRod>(),
  ])
  if (stada !== 200) c.header('Cache-Control', 'no-store')
  return c.html(
    <Rammi t={t} titill={Q.titill} virk="takaThatt">
      <section class="efnishaus">
        <div class="innri">
          <h1>{Q.titill}</h1>
          <p class="inngangur">{t('sidur.spurningar_inngangur')}</p>
        </div>
      </section>
      <section class="flotur lesendasida">
        <div class="innri tvo-svaedi">
          <div>
            {Object.keys(villur).length > 0 && <p class="skilabod villa" role="alert">{S.villur.form}</p>}
            {opidFyrirInnsendingum(c.env) ? (
              <form class="form lesendaform" method="post" action="/spurningar">
                <Formreitur id="s-spurning" merki={Q.spurning} villa={villur.spurning}>
                  <textarea id="s-spurning" name="spurning" required maxlength={HAMARK.texti}>{gildi.spurning ?? ''}</textarea>
                </Formreitur>
                <Formreitur id="s-jurt" merki={Q.jurt} villa={villur.tegund_id}>
                  <select id="s-jurt" name="tegund_id">
                    <option value="">{I.engin}</option>
                    {tegundir.map((x) => (
                      <option value={String(x.id)} selected={String(x.id) === gildi.tegund_id}>{x.heiti}</option>
                    ))}
                  </select>
                </Formreitur>
                <Formreitur id="s-nafn" merki={S.nafn} villa={villur.nafn}>
                  <input id="s-nafn" type="text" name="nafn" value={gildi.nafn ?? ''} maxlength={HAMARK.nafn} autocomplete="name" />
                </Formreitur>
                <Formreitur id="s-netfang" merki={S.netfangValfrjalst} villa={villur.netfang}>
                  <input id="s-netfang" type="email" name="netfang" value={gildi.netfang ?? ''} maxlength={HAMARK.netfang} autocomplete="email" />
                </Formreitur>
                <Formlok sitekey={c.env.TURNSTILE_SITEKEY} villur={villur} hnappur={Q.spyrja} />
              </form>
            ) : (
              <Lokad />
            )}
          </div>
          <div>
            <h2>{Q.svorud}</h2>
            {radir.results.length ? <Spurningalisti radir={radir.results} synaJurt /> : <p class="aukatexti">{Q.ekkertEnn}</p>}
          </div>
        </div>
      </section>
    </Rammi>,
    stada,
  )
}

samskipti.get('/spurningar', (c) => spurningaSida(c, {}, {}))

samskipti.post('/spurningar', async (c) => {
  if (!opidFyrirInnsendingum(c.env)) return c.text(S.lokad, 403)
  const db = c.env.DB
  const form = (await c.req.parseBody()) as Form
  const villur: Villur = {}
  const g: SpurningGildi = {
    spurning: hreinsa(form.spurning),
    tegund_id: hreinsa(form.tegund_id),
    nafn: hreinsa(form.nafn).replace(/\s+/g, ' '),
    netfang: hreinsa(form.netfang),
  }
  const spurning = textareitur(villur, 'spurning', g.spurning!, { skylda: true, hamark: HAMARK.texti })
  const tegund_id = await tegundUrFormi(db, g.tegund_id!, villur)
  const nafn = textareitur(villur, 'nafn', g.nafn!, { hamark: HAMARK.nafn })
  const netfang = netfangsreitur(villur, g.netfang!, false)
  const nidurstada = await lokaathugun(c, form, villur)
  if (nidurstada === 'gildra') return takkGildra(c, await saekjaTexta(db))
  if (nidurstada === 'villa') return spurningaSida(c, g, villur, 400)
  const lykill = nyrEydingarlykill('spurning')
  await db
    .prepare('INSERT INTO spurningar (tegund_id, nafn, netfang, spurning, samthykki_birting, samthykki_at, eydingarlykill) VALUES (?, ?, ?, ?, 1, ?, ?)')
    .bind(tegund_id, nafn, netfang, spurning, nuna(), lykill)
    .run()
  await tilkynna(c, lesendaSkeyti({ gerd: 'spurning', nafn, netfang, um: await heitiTegundar(db, tegund_id), texti: spurning!, slod: adminSlod(c) }))
  return kvittun(c, lykill)
})

// --- Athugasemdir ------------------------------------------------------------------

const EFNI = {
  grein: { tafla: 'greinar', titill: 'titill', slod: (s: string) => `/greinar/${s}` },
  uppskrift: { tafla: 'uppskriftir', titill: 'titill', slod: (s: string) => `/uppskriftir/${s}` },
  tegund: { tafla: 'tegundir', titill: 'heiti', slod: (s: string) => `/jurtir/${s}` },
} as const
export type Efni = keyof typeof EFNI

/** Efnið sem athugasemd á við, ef það er birt. */
export async function finnaEfni(db: D1Database, efni: string, id: number): Promise<{ titill: string; slod: string } | null> {
  if (!(efni in EFNI) || !Number.isInteger(id)) return null
  const e = EFNI[efni as Efni]
  const r = await db
    .prepare(`SELECT slug, ${e.titill} AS titill FROM ${e.tafla} WHERE id = ? AND stada = 'birt'`)
    .bind(id)
    .first<{ slug: string; titill: string }>()
  return r ? { titill: r.titill, slod: e.slod(r.slug) } : null
}

/** Birtar athugasemdir við efni, elstu fyrst. */
export async function saekjaAthugasemdir(db: D1Database, efni: Efni, id: number): Promise<Lesendatexti[]> {
  const { results } = await db
    .prepare("SELECT id, nafn, texti, svar_md, birt_at AS dags FROM athugasemdir WHERE efni = ? AND efni_id = ? AND stada = 'birt' ORDER BY created_at")
    .bind(efni, id)
    .all<Lesendatexti>()
  return results
}

samskipti.post('/athugasemd', async (c) => {
  if (!opidFyrirInnsendingum(c.env)) return c.text(S.lokad, 403)
  const db = c.env.DB
  const form = (await c.req.parseBody()) as Form
  const efni = hreinsa(form.efni)
  const efniId = Number(hreinsa(form.efni_id))
  const skotmark = await finnaEfni(db, efni, efniId)
  if (!skotmark) return c.notFound()
  const villur: Villur = {}
  const g = { texti: hreinsa(form.texti), nafn: hreinsa(form.nafn).replace(/\s+/g, ' ') }
  const texti = textareitur(villur, 'texti', g.texti, { skylda: true, hamark: HAMARK.texti })
  const nafn = textareitur(villur, 'nafn', g.nafn, { hamark: HAMARK.nafn })
  const nidurstada = await lokaathugun(c, form, villur)
  const t = await saekjaTexta(db)
  if (nidurstada === 'gildra') return takkGildra(c, t)
  if (nidurstada === 'villa') {
    // Formið eitt og sér, með gildunum og villunum, og tengill aftur á efnið.
    c.header('Cache-Control', 'no-store')
    return c.html(
      <Rammi t={t} titill={vefur.athugasemdir.titill}>
        <section class="efnishaus">
          <div class="innri">
            <p class="vidmot">
              <a class="tengill" href={skotmark.slod}>{`← ${skotmark.titill}`}</a>
            </p>
            <p class="skilabod villa" role="alert">{S.villur.form}</p>
            <Athugasemdir efni={efni as Efni} efniId={efniId} radir={[]} opid sitekey={c.env.TURNSTILE_SITEKEY} gildi={g} villur={villur} />
          </div>
        </section>
      </Rammi>,
      400,
    )
  }
  const lykill = nyrEydingarlykill('athugasemd')
  await db
    .prepare('INSERT INTO athugasemdir (efni, efni_id, nafn, texti, samthykki_birting, samthykki_at, eydingarlykill) VALUES (?, ?, ?, ?, 1, ?, ?)')
    .bind(efni, efniId, nafn, texti, nuna(), lykill)
    .run()
  await tilkynna(c, lesendaSkeyti({ gerd: 'athugasemd', nafn, um: skotmark.titill, texti: texti!, slod: adminSlod(c) }))
  return kvittun(c, lykill)
})

// --- Kvittun og eyðing ----------------------------------------------------------------

type Innsent = { texti: string; stada: 'bidur' | 'birt' | 'hafnad' }

async function finnaInnsent(db: D1Database, lykill: string): Promise<Innsent | null> {
  const gerd = gerdUrLykli(lykill)
  if (!gerd) return null
  const dalkur = gerd === 'spurning' ? 'spurning' : 'texti'
  return db.prepare(`SELECT ${dalkur} AS texti, stada FROM ${TOFLUR[gerd]} WHERE eydingarlykill = ?`).bind(lykill).first<Innsent>()
}

function Eydingarsida(props: { t: Textar; titill: string; children: Child }) {
  return (
    <Rammi t={props.t} titill={props.titill}>
      <section class="efnishaus">
        <div class="innri lesendasida-mjo">{props.children}</div>
      </section>
    </Rammi>
  )
}

samskipti.get('/eyda/:lykill', async (c) => {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  const lykill = c.req.param('lykill')
  const [t, f] = await Promise.all([saekjaTexta(c.env.DB), finnaInnsent(c.env.DB, lykill)])
  if (!f) {
    return c.html(
      <Eydingarsida t={t} titill={S.eydaTitill}>
        <h1>{S.eydaTitill}</h1>
        <p class="inngangur">{S.ekkiTil}</p>
      </Eydingarsida>,
      404,
    )
  }
  const ny = c.req.query('ny') === '1'
  const slod = new URL(`/eyda/${lykill}`, c.req.url).toString()
  return c.html(
    <Eydingarsida t={t} titill={ny ? S.takk : S.eydaTitill}>
      {ny ? (
        <>
          <h1>{S.takk}</h1>
          <p class="inngangur">{S.takkTexti}</p>
          <p>{S.geymduTengil}</p>
          <p class="eydingarslod">
            <a class="tengill" href={slod}>{slod}</a>
          </p>
        </>
      ) : (
        <h1>{S.eydaTitill}</h1>
      )}
      <p class="vidmot aukatexti">{`${S.eydaTexti} (${S.stada[f.stada]})`}</p>
      <blockquote class="lesendatexti">{f.texti}</blockquote>
      <form method="post" action={`/eyda/${lykill}`}>
        <button class="takki haetta" type="submit">{S.eyda}</button>
      </form>
    </Eydingarsida>,
  )
})

samskipti.post('/eyda/:lykill', async (c) => {
  c.header('Cache-Control', 'no-store')
  const lykill = c.req.param('lykill')
  const gerd = gerdUrLykli(lykill)
  const t = await saekjaTexta(c.env.DB)
  const r = gerd ? await c.env.DB.prepare(`DELETE FROM ${TOFLUR[gerd]} WHERE eydingarlykill = ?`).bind(lykill).run() : null
  const eytt = (r?.meta.changes ?? 0) > 0
  return c.html(
    <Eydingarsida t={t} titill={S.eydaTitill}>
      <h1>{S.eydaTitill}</h1>
      <p class="inngangur">{eytt ? S.eytt : S.ekkiTil}</p>
      <p class="vidmot">
        <a class="tengill" href="/">{S.forsida}</a>
      </p>
    </Eydingarsida>,
    eytt ? 200 : 404,
  )
})

// --- Persónuvernd -------------------------------------------------------------------------

samskipti.get('/personuvernd', async (c) => {
  const t = await saekjaTexta(c.env.DB)
  return c.html(
    <Rammi t={t} titill={S.personuvernd}>
      <section class="efnishaus">
        <div class="innri">
          <h1>{S.personuvernd}</h1>
        </div>
      </section>
      <section class="flotur">
        <div class="innri">
          <Md texti={t('sidur.personuvernd')} />
        </div>
      </section>
    </Rammi>,
  )
})

// --- Á síðu jurtar -----------------------------------------------------------------------

/** Samþykktar minningar og fundir og svaraðar spurningar um eina tegund. */
export async function saekjaLesendurJurtar(db: D1Database, tegundId: number) {
  const [inn, spu] = await Promise.all([
    db
      .prepare(
        `SELECT id, tegund, nafn, byggdarlag, texti, dags_athugunar, blomgun, created_at FROM innsendingar
         WHERE tegund_id = ? AND stada = 'birt' ORDER BY created_at DESC LIMIT 30`,
      )
      .bind(tegundId)
      .all<Omit<InnsendingRod, 'slug' | 'heiti'>>(),
    db
      .prepare(
        `SELECT id, nafn, spurning, svar_md, birt_at, NULL AS slug, NULL AS heiti FROM spurningar
         WHERE tegund_id = ? AND stada = 'birt' AND svar_md IS NOT NULL ORDER BY birt_at DESC LIMIT 30`,
      )
      .bind(tegundId)
      .all<SpurningRod>(),
  ])
  return { innsendingar: inn.results, spurningar: spu.results }
}

export function LesendurJurtar(props: { slug: string; gogn: Awaited<ReturnType<typeof saekjaLesendurJurtar>> }) {
  const { innsendingar, spurningar } = props.gogn
  return (
    <>
      {spurningar.length > 0 && (
        <section class="meginmal">
          <h2>{Q.aJurtasidu}</h2>
          <Spurningalisti radir={spurningar} />
        </section>
      )}
      <section class="meginmal">
        <h2>{I.aJurtasidu}</h2>
        {innsendingar.length > 0 && (
          <ol class="lesendalisti">
            {innsendingar.map((r) => (
              <Lesendafaersla f={{ id: r.id, nafn: r.nafn, texti: r.texti, dags: r.created_at }} yfirskrift={innsendingYfirskrift(r)} />
            ))}
          </ol>
        )}
        <p class="vidmot">
          <a class="tengill" href={`/innsending?jurt=${encodeURIComponent(props.slug)}`}>{`${I.sendaUm} →`}</a>
          <br />
          <a class="tengill" href="/spurningar">{`${Q.spyrjaUm} →`}</a>
        </p>
      </section>
    </>
  )
}
