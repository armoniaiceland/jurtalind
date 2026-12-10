// Leikurinn (SPEC.md 6e, verk 19): „Þekkirðu jurtina?“ á /leikur.
// Ein mynd og fjögur heiti. GET sýnir spurningu, POST svarsíðu. Án JavaScript,
// engin stig og ekkert vistað. Sveppir eru ekki í leiknum (SPEC 6e).

import { Hono, type Context } from 'hono'
import type { AppEnv } from '../env'
import { eiginleikaSvid, vefur, type EiginleikaSvid } from '../i18n/is'
import { hreinnTexti } from '../lib/leit'
import { saekjaTexta, type Mynd, type Textar } from '../lib/vefur'
import { Md, MyndTag, MyndTilvisun, Rammi } from '../views/vefur'
import { myndirEftirId } from './public'

export const leikur = new Hono<AppEnv>()

const L = vefur.leikur
const KOSTIR = 4

export type Leikjurt = { id: number; slug: string; heiti: string; latneskt_heiti: string | null; aett: string | null; forsidumynd_id: number }

/** Tegundir sem geta verið í leiknum: birtar jurtir með síðu og mynd. */
async function leikjurtir(db: D1Database) {
  const { results } = await db
    .prepare("SELECT id, slug, heiti, latneskt_heiti, aett, forsidumynd_id FROM tegundir WHERE stada = 'birt' AND riki = 'jurt' AND raektud = 0 AND sida = 1 AND forsidumynd_id IS NOT NULL")
    .all<Leikjurt>()
  return results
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
 * Velur rétta jurt (ekki þá sem var síðast) og þrjár aðrar. Ein úr sömu ætt ef til er,
 * svo spurningin verði ekki of auðveld; hinar af handahófi. Skilar null ef of fáar jurtir.
 */
export function veljaSpurningu(jurtir: Leikjurt[], fyrri: number | null, rnd: <T>(l: T[]) => T[] = stokka) {
  if (jurtir.length < KOSTIR) return null
  const mogulegar = jurtir.filter((j) => j.id !== fyrri)
  const rett = rnd(mogulegar)[0]
  const adrar = rnd(jurtir.filter((j) => j.id !== rett.id))
  const sama = adrar.find((j) => rett.aett && j.aett === rett.aett)
  const valdar = [...(sama ? [sama] : []), ...adrar.filter((j) => j !== sama)].slice(0, KOSTIR - 1)
  return { rett, kostir: rnd([rett, ...valdar]) }
}

/** Myndin án heitis jurtarinnar í alt-textanum, svo skjálesarar gefi ekki svarið upp. */
const nafnlaus = (m: Mynd | undefined) => (m ? { ...m, alt: L.myndAlt } : m)

/** Einkenni jurtar, flokkuð eftir sviðum: [[„Blómlitur“, „Hvítur, Bleikur“], …]. */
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

function Spurning(props: { t: Textar; rett: Leikjurt; kostir: Leikjurt[]; mynd?: Mynd; villa?: boolean }) {
  return (
    <Rammi t={props.t} titill={L.titill} virk="jurtir">
      <section class="efnishaus">
        <div class="innri">
          <h1>{L.titill}</h1>
          <p class="inngangur">{L.inngangur}</p>
        </div>
      </section>
      <section class="flotur leikur">
        <div class="innri leikur-grind">
          <figure class="leikur-mynd">
            <MyndTag mynd={nafnlaus(props.mynd)} lazy={false} />
          </figure>
          <form class="leikur-form vidmot" method="post" action="/leikur">
            <input type="hidden" name="rett" value={String(props.rett.id)} />
            <input type="hidden" name="kostir" value={props.kostir.map((k) => k.id).join(',')} />
            <fieldset>
              <legend>{L.spurning}</legend>
              {props.villa && <p class="villa" role="alert">{L.veldu}</p>}
              <div class="leikur-kostir">
                {props.kostir.map((k) => (
                  <label>
                    <input type="radio" name="svar" value={String(k.id)} required />
                    {k.heiti}
                  </label>
                ))}
              </div>
            </fieldset>
            <button class="takki" type="submit">{L.svara}</button>
          </form>
        </div>
      </section>
    </Rammi>
  )
}

const fannstEkki = async (c: Context<AppEnv>, t: Textar) =>
  c.html(
    <Rammi t={t} titill={L.titill} virk="jurtir">
      <section class="efnishaus">
        <div class="innri">
          <h1>{L.titill}</h1>
          <p class="inngangur">{L.fair}</p>
        </div>
      </section>
    </Rammi>,
  )

leikur.get('/leikur', async (c) => {
  c.header('Cache-Control', 'no-store')
  const db = c.env.DB
  const [t, jurtir] = await Promise.all([saekjaTexta(db), leikjurtir(db)])
  const fyrri = Number(c.req.query('fyrri')) || null
  const s = veljaSpurningu(jurtir, fyrri)
  if (!s) return fannstEkki(c, t)
  const myndir = await myndirEftirId(db, [s.rett.forsidumynd_id])
  return c.html(<Spurning t={t} rett={s.rett} kostir={s.kostir} mynd={myndir.get(s.rett.forsidumynd_id)} />)
})

leikur.post('/leikur', async (c) => {
  c.header('Cache-Control', 'no-store')
  const db = c.env.DB
  const form = await c.req.parseBody()
  const [t, jurtir] = await Promise.all([saekjaTexta(db), leikjurtir(db)])
  const eftirId = new Map(jurtir.map((j) => [j.id, j]))
  const rett = eftirId.get(Number(form.rett))
  const kostir = String(form.kostir ?? '')
    .split(',')
    .map((x) => eftirId.get(Number(x)))
    .filter((x): x is Leikjurt => !!x)
    .slice(0, KOSTIR)
  // Ógild eða gömul spurning (t.d. jurt tekin úr birtingu): ný spurning.
  if (!rett || !kostir.includes(rett)) return c.redirect('/leikur', 303)
  const valin = eftirId.get(Number(form.svar))
  if (!valin || !kostir.includes(valin)) {
    const myndir = await myndirEftirId(db, [rett.forsidumynd_id])
    return c.html(<Spurning t={t} rett={rett} kostir={kostir} mynd={myndir.get(rett.forsidumynd_id)} villa />, 400)
  }

  const retturSvar = valin.id === rett.id
  const [myndir, einRett, einValin, texti] = await Promise.all([
    myndirEftirId(db, [rett.forsidumynd_id]),
    einkenni(db, rett.id),
    retturSvar ? Promise.resolve(null) : einkenni(db, valin.id),
    db.prepare('SELECT einkenni_md, varast_md FROM tegundir WHERE id = ?').bind(rett.id).first<{ einkenni_md: string | null; varast_md: string | null }>(),
  ])
  const hjalp = hjalplegt(einRett, einValin)
  const einkennaTexti = hjalp.length === 0 ? hreinnTexti(texti?.einkenni_md).split(/(?<=\.)\s/)[0] : ''
  const mynd = myndir.get(rett.forsidumynd_id)

  return c.html(
    <Rammi t={t} titill={L.titill} virk="jurtir">
      <section class={`efnishaus${retturSvar ? ' dokkt korn' : ''}`}>
        <div class="innri">
          <p class="midi">{L.titill}</p>
          <h1>{retturSvar ? L.rett : L.rangt}</h1>
          <p class="inngangur">
            {!retturSvar && `${L.thuValdir(valin.heiti)} `}
            {L.rettSvar(rett.heiti)}
          </p>
        </div>
      </section>
      <section class="flotur leikur">
        <div class="innri leikur-grind">
          <figure class="leikur-mynd">
            <MyndTag mynd={mynd} lazy={false} />
            <figcaption>
              <MyndTilvisun mynd={mynd} />
            </figcaption>
          </figure>
          <div class="leikur-svar">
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
            <p>
              <a class="takki" href={`/leikur?fyrri=${rett.id}`}>{L.naesta}</a>
            </p>
            <p class="aukatexti smatt">{L.sveppir}</p>
          </div>
        </div>
      </section>
    </Rammi>,
  )
})
