// Leikurinn (SPEC.md 6e): „Þekkirðu jurtina?“ á /leikur.
// Umferð með tíu myndum. Hver spurning gefur 3 stig, 2 með einni vísbendingu og 1 með tveimur.
// Þrjú erfiðleikastig (fjöldi kosta). Staðan fylgir forminu í földum reitum, svo leikurinn virkar
// án JavaScript og ekkert er vistað á þjóninum eða í kökum. Sveppir eru ekki í leiknum (SPEC 6e).

import { thyda, thydaEina } from '../lib/thydingar'
import { Hono, type Context } from 'hono'
import type { AppEnv } from '../env'
import { eiginleikaSvid, vefur, type EiginleikaSvid } from '../i18n'
import { hreinnTexti } from '../lib/leit'
import { saekjaTexta, type Mynd, type Textar } from '../lib/vefur'
import { Md, MyndTag, MyndTilvisun, Rammi } from '../views/vefur'
import { myndirEftirId } from './public'

export const leikur = new Hono<AppEnv>()

const L = vefur.leikur
export const SPURNINGAR = 10
export const HAMARK_STIG = 3

export const ERFIDLEIKAR = {
  lett: { kostir: 3, aett: 'olik' },
  venjulegt: { kostir: 4, aett: 'ein' },
  erfitt: { kostir: 6, aett: 'sama' },
} as const
export type Erfidleiki = keyof typeof ERFIDLEIKAR

export type Leikjurt = { id: number; slug: string; heiti: string; latneskt_heiti: string | null; aett: string | null; forsidumynd_id: number }

/** Tegundir sem geta verið í leiknum: birtar, villtar jurtir með síðu og mynd. */
async function leikjurtir(db: D1Database) {
  const { results } = await db
    .prepare("SELECT id, slug, heiti, latneskt_heiti, aett, forsidumynd_id FROM tegundir WHERE stada = 'birt' AND riki = 'jurt' AND raektud = 0 AND sida = 1 AND forsidumynd_id IS NOT NULL")
    .all<Leikjurt>()
  return thyda(results)
}

const slembi = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n
function stokka<T>(listi: T[]): T[] {
  const a = [...listi]
  for (let i = a.length - 1; i > 0; i--) {
    const j = slembi(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Velur rétta jurt (ekki úr `utiloka`, nema allar hafi verið spurðar) og aðra kosti eftir
 * erfiðleikastigi: „létt“ forðast sömu ætt, „venjulegt“ hefur eina úr sömu ætt ef til er,
 * „erfitt“ eins margar úr sömu ætt og til eru. Skilar null ef of fáar jurtir.
 */
export function veljaSpurningu(jurtir: Leikjurt[], erfidleiki: Erfidleiki, utiloka: number[] = [], rnd: <T>(l: T[]) => T[] = stokka) {
  const { kostir: fjoldi, aett } = ERFIDLEIKAR[erfidleiki]
  if (jurtir.length < fjoldi) return null
  const nyjar = jurtir.filter((j) => !utiloka.includes(j.id))
  const rett = rnd(nyjar.length ? nyjar : jurtir)[0]
  const adrar = rnd(jurtir.filter((j) => j.id !== rett.id))
  const sama = adrar.filter((j) => rett.aett && j.aett === rett.aett)
  const olik = adrar.filter((j) => !sama.includes(j))
  const rod = aett === 'sama' ? [...sama, ...olik] : aett === 'ein' ? [...sama.slice(0, 1), ...olik, ...sama.slice(1)] : [...olik, ...sama]
  return { rett, kostir: rnd([rett, ...rod.slice(0, fjoldi - 1)]) }
}

/** Stig fyrir svar: 3 án vísbendingar, einu færra fyrir hverja, 0 fyrir rangt. */
export const stigFyrir = (rett: boolean, visbendingar: number) => (rett ? Math.max(1, HAMARK_STIG - visbendingar) : 0)

/** Nafnbót eftir heildarstigum umferðar. */
export function nafnbot(stig: number) {
  const hlutfall = stig / (SPURNINGAR * HAMARK_STIG)
  return hlutfall >= 0.9 ? L.nafnbaetur[4] : hlutfall >= 0.7 ? L.nafnbaetur[3] : hlutfall >= 0.5 ? L.nafnbaetur[2] : hlutfall >= 0.25 ? L.nafnbaetur[1] : L.nafnbaetur[0]
}

/** Staða umferðar, eins og hún kemur í földu reitunum. Öll gildi eru staðfest og takmörkuð. */
export type Stada = { erfidleiki: Erfidleiki; saga: [number, number][]; rod: number; besta: number }

export function lesaStodu(form: Record<string, unknown>): Stada {
  const e = String(form.erfidleiki ?? '')
  const erfidleiki: Erfidleiki = e in ERFIDLEIKAR ? (e as Erfidleiki) : 'venjulegt'
  const saga = String(form.saga ?? '')
    .split(',')
    .map((x) => x.split(':').map(Number) as [number, number])
    .filter(([id, s]) => Number.isInteger(id) && id > 0 && Number.isInteger(s) && s >= 0 && s <= HAMARK_STIG)
    .slice(0, SPURNINGAR)
  const tala = (v: unknown) => Math.min(SPURNINGAR, Math.max(0, Math.floor(Number(v) || 0)))
  return { erfidleiki, saga, rod: tala(form.rod), besta: tala(form.besta) }
}

const sagaTexti = (s: Stada['saga']) => s.map(([id, st]) => `${id}:${st}`).join(',')
const samtals = (s: Stada) => s.saga.reduce((a, [, st]) => a + st, 0)

/** Faldir reitir sem bera stöðuna á milli síðna. */
function Stodureitir(props: { s: Stada }) {
  return (
    <>
      <input type="hidden" name="erfidleiki" value={props.s.erfidleiki} />
      <input type="hidden" name="saga" value={sagaTexti(props.s.saga)} />
      <input type="hidden" name="rod" value={String(props.s.rod)} />
      <input type="hidden" name="besta" value={String(props.s.besta)} />
    </>
  )
}

/** Framvindan: tíu punktar, rétt (grænt), rangt, núverandi og eftir. */
function Framvinda(props: { s: Stada; nu: boolean }) {
  const nr = props.s.saga.length + (props.nu ? 1 : 0)
  return (
    <div class="leikur-stada vidmot">
      <p>
        <span>{L.spurningAf(Math.min(nr, SPURNINGAR), SPURNINGAR)}</span>
        <span>{L.stigSamtals(samtals(props.s))}</span>
        {props.s.rod >= 2 && <span class="leikur-rod">{L.iRod(props.s.rod)}</span>}
      </p>
      <ol class="leikur-framvinda" aria-hidden="true">
        {Array.from({ length: SPURNINGAR }, (_, i) => {
          const s = props.s.saga[i]
          const flokkur = s ? (s[1] > 0 ? 'rett' : 'rangt') : props.nu && i === props.s.saga.length ? 'nu' : ''
          return <li class={flokkur || undefined} />
        })}
      </ol>
    </div>
  )
}

/** Myndin án heitis jurtarinnar í alt-textanum, svo skjálesarar gefi ekki svarið upp. */
const nafnlaus = (m: Mynd | undefined) => (m ? { ...m, alt: L.myndAlt } : m)

/** Einkenni jurtar eftir sviðum. */
async function einkenni(db: D1Database, id: number): Promise<Map<EiginleikaSvid, string[]>> {
  const { results } = await db.prepare('SELECT svid, gildi FROM eiginleikar WHERE tegund_id = ?').bind(id).all<{ svid: string; gildi: string }>()
  const ut = new Map<EiginleikaSvid, string[]>()
  for (const r of results) {
    const s = eiginleikaSvid[r.svid as EiginleikaSvid]
    const heiti = s && (s.gildi as Record<string, string>)[r.gildi]
    if (heiti) ut.set(r.svid as EiginleikaSvid, [...(ut.get(r.svid as EiginleikaSvid) ?? []), r.gildi])
  }
  return ut
}

const gildaheiti = (svid: EiginleikaSvid, gildi: string[]) => gildi.map((g) => (eiginleikaSvid[svid].gildi as Record<string, string>)[g]).join(', ')

/**
 * Það sem hefði hjálpað: svið þar sem rétta jurtin er ólík þeirri sem var valin
 * (eða, ef svarið var rétt, fyrstu sviðin hennar). Mest tvö.
 */
export function hjalplegt(rett: Map<EiginleikaSvid, string[]>, valin: Map<EiginleikaSvid, string[]> | null) {
  const ut: [string, string][] = []
  for (const [svid, gildi] of rett) {
    if (ut.length >= 2) break
    const hin = valin?.get(svid)
    if (valin && hin && gildi.every((g) => hin.includes(g)) && hin.every((g) => gildi.includes(g))) continue
    ut.push([eiginleikaSvid[svid].merki, gildaheiti(svid, gildi)])
  }
  return ut
}

/** Vísbendingarnar tvær: 1) ætt og búsvæði, 2) fyrsti stafur og lengd heitisins. */
export function visbendingar(j: Leikjurt, ein: Map<EiginleikaSvid, string[]>): [string, string] {
  const bus = ein.get('busvaedi')
  const fyrri = [j.aett ? L.visAett(j.aett.replace(/\s*\(.*\)$/, '')) : null, bus ? L.visBusvaedi(gildaheiti('busvaedi', bus).toLowerCase()) : null]
    .filter(Boolean)
    .join(' ')
  return [fyrri || L.visEngin, L.visStafur(j.heiti.charAt(0).toUpperCase(), j.heiti.length)]
}

function Haus(props: { titill?: string; texti?: string; dokkt?: boolean; yfir?: string }) {
  return (
    <section class={`efnishaus${props.dokkt ? ' dokkt korn' : ''}`}>
      <div class="innri">
        {props.yfir && <p class="midi">{props.yfir}</p>}
        <h1>{props.titill ?? L.titill}</h1>
        {props.texti && <p class="inngangur">{props.texti}</p>}
      </div>
    </section>
  )
}

/** Upphafssíðan: veldu erfiðleikastig. */
function Upphaf(props: { t: Textar; fjoldi: number }) {
  return (
    <Rammi deila t={props.t} titill={L.titill} virk="grasavis">
      <Haus texti={L.inngangur} />
      <section class="flotur leikur">
        <div class="innri">
          <h2>{L.veldErfidleika}</h2>
          <form class="leikur-erfidleikar vidmot" method="post" action="/leikur">
            <input type="hidden" name="skref" value="byrja" />
            {(Object.keys(ERFIDLEIKAR) as Erfidleiki[]).filter((e) => ERFIDLEIKAR[e].kostir <= props.fjoldi).map((e) => (
              <button class="leikur-erfidleiki" type="submit" name="erfidleiki" value={e}>
                <strong>{L.erfidleikar[e].heiti}</strong>
                <span>{L.erfidleikar[e].lysing}</span>
              </button>
            ))}
          </form>
          <ul class="leikur-reglur">
            {L.reglur.map((r) => <li>{r}</li>)}
          </ul>
          <p class="aukatexti smatt">{L.fjoldiJurta(props.fjoldi)}</p>
          <p class="aukatexti smatt">{L.sveppir}</p>
        </div>
      </section>
    </Rammi>
  )
}

function Spurning(props: { t: Textar; s: Stada; rett: Leikjurt; kostir: Leikjurt[]; mynd?: Mynd; vis: number; visTexti: [string, string]; villa?: boolean }) {
  const { s, vis } = props
  return (
    <Rammi t={props.t} titill={L.titill} virk="grasavis">
      <section class="flotur leikur">
        <div class="innri">
          <Framvinda s={s} nu />
          <div class="leikur-grind">
            <figure class="leikur-mynd">
              <MyndTag mynd={nafnlaus(props.mynd)} lazy={false} />
            </figure>
            <form class="leikur-form vidmot" method="post" action="/leikur">
              <Stodureitir s={s} />
              <input type="hidden" name="rett" value={String(props.rett.id)} />
              <input type="hidden" name="kostir" value={props.kostir.map((k) => k.id).join(',')} />
              <input type="hidden" name="vis" value={String(vis)} />
              <fieldset>
                <legend>{L.spurning}</legend>
                {props.villa && <p class="villa" role="alert">{L.veldu}</p>}
                <div class="leikur-kostir">
                  {props.kostir.map((k) => (
                    <label>
                      <input type="radio" name="svar" value={String(k.id)} />
                      {k.heiti}
                    </label>
                  ))}
                </div>
              </fieldset>
              {vis > 0 && (
                <ol class="leikur-visbendingar">
                  {props.visTexti.slice(0, vis).map((v) => <li>{v}</li>)}
                </ol>
              )}
              <p class="leikur-stigibod aukatexti smatt">{L.gefur(stigFyrir(true, vis))}</p>
              <div class="leikur-takkar">
                <button class="takki" type="submit" name="skref" value="svara">{L.svara}</button>
                {vis < 2 && (
                  <button class="takki auka" type="submit" name="skref" value="visbending">
                    {vis === 0 ? L.visbending1 : L.visbending2}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </Rammi>
  )
}

const ofFair = async (c: Context<AppEnv>, t: Textar) =>
  c.html(
    <Rammi t={t} titill={L.titill} virk="grasavis">
      <Haus texti={L.fair} />
    </Rammi>,
  )

async function nySpurning(c: Context<AppEnv>, t: Textar, jurtir: Leikjurt[], s: Stada) {
  const sp = veljaSpurningu(jurtir, s.erfidleiki, s.saga.map(([id]) => id))
  if (!sp) return ofFair(c, t)
  const [myndir, ein] = await Promise.all([myndirEftirId(c.env.DB, [sp.rett.forsidumynd_id]), einkenni(c.env.DB, sp.rett.id)])
  return c.html(<Spurning t={t} s={s} rett={sp.rett} kostir={sp.kostir} mynd={myndir.get(sp.rett.forsidumynd_id)} vis={0} visTexti={visbendingar(sp.rett, ein)} />)
}

leikur.get('/leikur', async (c) => {
  c.header('Cache-Control', 'no-store')
  const db = c.env.DB
  const [t, jurtir] = await Promise.all([saekjaTexta(db), leikjurtir(db)])
  if (jurtir.length < ERFIDLEIKAR.lett.kostir) return ofFair(c, t)
  return c.html(<Upphaf t={t} fjoldi={jurtir.length} />)
})

leikur.post('/leikur', async (c) => {
  c.header('Cache-Control', 'no-store')
  const db = c.env.DB
  const form = await c.req.parseBody()
  const [t, jurtir] = await Promise.all([saekjaTexta(db), leikjurtir(db)])
  const eftirId = new Map(jurtir.map((j) => [j.id, j]))
  const skref = String(form.skref ?? 'svara')
  const s = lesaStodu(form)

  if (skref === 'byrja') return nySpurning(c, t, jurtir, { erfidleiki: s.erfidleiki, saga: [], rod: 0, besta: 0 })
  if (skref === 'naesta') {
    if (s.saga.length >= SPURNINGAR) return c.html(<Lok t={t} s={s} eftirId={eftirId} />)
    return nySpurning(c, t, jurtir, s)
  }

  const rett = eftirId.get(Number(form.rett))
  const kostir = String(form.kostir ?? '')
    .split(',')
    .map((x) => eftirId.get(Number(x)))
    .filter((x): x is Leikjurt => !!x)
    .slice(0, ERFIDLEIKAR.erfitt.kostir)
  // Ógild eða gömul spurning (t.d. jurt tekin úr birtingu): byrja upp á nýtt.
  if (!rett || !kostir.includes(rett) || s.saga.length >= SPURNINGAR) return c.redirect('/leikur', 303)
  const vis = Math.min(2, Math.max(0, Math.floor(Number(form.vis) || 0)))
  const synaAftur = async (nyVis: number, villa?: boolean) => {
    const [myndir, ein] = await Promise.all([myndirEftirId(db, [rett.forsidumynd_id]), einkenni(db, rett.id)])
    return c.html(
      <Spurning t={t} s={s} rett={rett} kostir={kostir} mynd={myndir.get(rett.forsidumynd_id)} vis={nyVis} visTexti={visbendingar(rett, ein)} villa={villa} />,
      villa ? 400 : 200,
    )
  }
  if (skref === 'visbending') return synaAftur(Math.min(2, vis + 1))

  const valin = eftirId.get(Number(form.svar))
  if (!valin || !kostir.includes(valin)) return synaAftur(vis, true)

  const retturSvar = valin.id === rett.id
  const fekk = stigFyrir(retturSvar, vis)
  const rod = retturSvar ? s.rod + 1 : 0
  const ny: Stada = { ...s, saga: [...s.saga, [rett.id, fekk]], rod, besta: Math.max(s.besta, rod) }
  const sidasta = ny.saga.length >= SPURNINGAR

  const [myndir, einRett, einValin, texti] = await Promise.all([
    myndirEftirId(db, [rett.forsidumynd_id]),
    einkenni(db, rett.id),
    retturSvar ? Promise.resolve(null) : einkenni(db, valin.id),
    db.prepare('SELECT slug, einkenni_md, varast_md FROM tegundir WHERE id = ?').bind(rett.id).first<{ slug: string; einkenni_md: string | null; varast_md: string | null }>().then((x) => thydaEina(x)),
  ])
  const hjalp = hjalplegt(einRett, einValin)
  const einkennaTexti = hjalp.length === 0 ? hreinnTexti(texti?.einkenni_md).split(/(?<=\.)\s/)[0] : ''
  const mynd = myndir.get(rett.forsidumynd_id)

  return c.html(
    <Rammi t={t} titill={L.titill} virk="grasavis">
      <Haus dokkt={retturSvar} yfir={retturSvar ? L.fekkStig(fekk) : L.titill} titill={retturSvar ? L.rett : L.rangt} texti={`${retturSvar ? '' : `${L.thuValdir(valin.heiti)} `}${L.rettSvar(rett.heiti)}`} />
      <section class="flotur leikur">
        <div class="innri">
          <Framvinda s={ny} nu={false} />
          <div class="leikur-grind">
            <figure class="leikur-mynd">
              <MyndTag mynd={mynd} lazy={false} />
              <figcaption>
                <MyndTilvisun mynd={mynd} />
              </figcaption>
            </figure>
            <div class="leikur-svar">
              <form class="vidmot leikur-afram" method="post" action="/leikur">
                <Stodureitir s={ny} />
                <button class="takki" type="submit" name="skref" value="naesta">{sidasta ? L.sjaNidurstodu : L.naesta}</button>
              </form>
              <ul class="leikur-nidurstada vidmot">
                {kostir.map((k) => (
                  <li class={k === rett ? 'rett' : k === valin ? 'rangt' : undefined}>
                    {k.heiti}
                    {k === rett && <strong>{` — ${L.rettMerki}`}</strong>}
                    {k === valin && k !== rett && <span>{` — ${L.thittVal}`}</span>}
                  </li>
                ))}
              </ul>
              {rett.latneskt_heiti && <p class="latina aukatexti">{`${rett.heiti} · ${rett.latneskt_heiti}`}</p>}
              {(hjalp.length > 0 || einkennaTexti) && (
                <>
                  <h2>{retturSvar ? L.hjalpar : L.munur}</h2>
                  {hjalp.length > 0 ? (
                    <dl class="eiginleikar">
                      {hjalp.map(([merki, gildi]) => (
                        <>
                          <dt>{merki}</dt>
                          <dd>{gildi}</dd>
                        </>
                      ))}
                    </dl>
                  ) : (
                    <p>{einkennaTexti}</p>
                  )}
                </>
              )}
              {texti?.varast_md && (
                <div class="varud">
                  <p><strong class="vidmot">{vefur.varud}</strong></p>
                  <Md texti={texti.varast_md} class="" />
                </div>
              )}
              <p class="vidmot">
                <a class="tengill" href={`/jurtir/${rett.slug}`}>{`${L.lesaMeira(rett.heiti)} →`}</a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Rammi>,
  )
})

/** Lokasíðan: stig, nafnbót og jurtirnar tíu. */
function Lok(props: { t: Textar; s: Stada; eftirId: Map<number, Leikjurt> }) {
  const { s } = props
  const stig = samtals(s)
  const rett = s.saga.filter(([, st]) => st > 0).length
  return (
    <Rammi deila={vefur.deila.leikur(stig, SPURNINGAR * HAMARK_STIG)} t={props.t} titill={L.titill} virk="grasavis">
      <Haus dokkt yfir={L.lokid(L.erfidleikar[s.erfidleiki].heiti)} titill={nafnbot(stig)} texti={L.lokTexti(stig, SPURNINGAR * HAMARK_STIG, rett, s.besta)} />
      <section class="flotur leikur">
        <div class="innri">
          <Framvinda s={s} nu={false} />
          <h2>{L.jurtirnar}</h2>
          <ol class="leikur-yfirlit vidmot">
            {s.saga.map(([id, st]) => {
              const j = props.eftirId.get(id)
              return (
                <li class={st > 0 ? 'rett' : 'rangt'}>
                  {j ? <a class="tengill" href={`/jurtir/${j.slug}`}>{j.heiti}</a> : L.ohekkt}
                  <span>{st > 0 ? L.stigStutt(st) : L.misstAf}</span>
                </li>
              )
            })}
          </ol>
          <form class="leikur-erfidleikar vidmot" method="post" action="/leikur">
            <input type="hidden" name="skref" value="byrja" />
            {(Object.keys(ERFIDLEIKAR) as Erfidleiki[]).map((e) => (
              <button class={`leikur-erfidleiki${e === s.erfidleiki ? ' valid' : ''}`} type="submit" name="erfidleiki" value={e}>
                <strong>{e === s.erfidleiki ? L.aftur : L.profa(L.erfidleikar[e].heiti)}</strong>
                <span>{L.erfidleikar[e].lysing}</span>
              </button>
            ))}
          </form>
        </div>
      </section>
    </Rammi>
  )
}
