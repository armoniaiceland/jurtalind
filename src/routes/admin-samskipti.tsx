// Biðröð grasakonunnar fyrir það sem lesendur senda inn (SPEC.md, 6h): spurningar,
// minningar og fundir, og athugasemdir. Hún getur lagað texta, svarað, birt, hafnað
// og eytt. Spurning birtist aðeins með svari.

import { Hono, type Context } from 'hono'
import type { AppEnv } from '../env'
import { admin, landshlutar, type Landshluti } from '../i18n/is'
import { HAMARK, nuna, TOFLUR, type Gerd } from '../lib/samskipti'
import { islenskRod } from '../lib/texti'
import { AdminRammi } from '../views/admin'
import { dagsetningStutt } from '../views/samskipti'
import { finnaEfni } from './samskipti'

const A = admin.samskipti
const GERDIR: Gerd[] = ['spurning', 'innsending', 'athugasemd']
const TEXTADALKUR: Record<Gerd, string> = { spurning: 'spurning', innsending: 'texti', athugasemd: 'texti' }
const AFGREITT = 15

type Faersla = {
  id: number
  nafn: string | null
  netfang?: string | null
  texti: string
  svar_md?: string | null
  tegund_id?: number | null
  stada: 'bidur' | 'birt' | 'hafnad'
  created_at: string
  // innsendingar
  tegund?: string
  byggdarlag?: string | null
  dags_athugunar?: string | null
  blomgun?: number
  reitur?: string | null
  landshluti?: string | null
  // athugasemdir
  efni?: string
  efni_id?: number
}

export async function fjoldiIBid(db: D1Database): Promise<number> {
  const r = await db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM spurningar WHERE stada = 'bidur')
            + (SELECT COUNT(*) FROM innsendingar WHERE stada = 'bidur')
            + (SELECT COUNT(*) FROM athugasemdir WHERE stada = 'bidur') AS n`,
    )
    .first<{ n: number }>()
  return r?.n ?? 0
}

function velja(gerd: Gerd, skilyrdi: string): string {
  const auka =
    gerd === 'spurning'
      ? 'netfang, svar_md, tegund_id'
      : gerd === 'innsending'
        ? 'netfang, tegund_id, tegund, byggdarlag, dags_athugunar, blomgun, reitur, landshluti'
        : 'svar_md, efni, efni_id'
  return `SELECT id, nafn, ${TEXTADALKUR[gerd]} AS texti, stada, created_at, ${auka} FROM ${TOFLUR[gerd]} WHERE ${skilyrdi}`
}

async function saekja(db: D1Database, gerd: Gerd) {
  const [bidur, afgreitt] = await Promise.all([
    db.prepare(`${velja(gerd, "stada = 'bidur'")} ORDER BY created_at`).all<Faersla>(),
    db.prepare(`${velja(gerd, "stada != 'bidur'")} ORDER BY created_at DESC LIMIT ${AFGREITT}`).all<Faersla>(),
  ])
  const efni = new Map<string, { titill: string; slod: string } | null>()
  if (gerd === 'athugasemd') {
    for (const f of [...bidur.results, ...afgreitt.results]) {
      const k = `${f.efni}:${f.efni_id}`
      if (!efni.has(k)) efni.set(k, await finnaEfni(db, f.efni!, f.efni_id!))
    }
  }
  return { bidur: bidur.results, afgreitt: afgreitt.results, efni }
}

type Tegundir = { id: number; heiti: string }[]

function FaerslaForm(props: { gerd: Gerd; f: Faersla; tegundir: Tegundir; efni?: { titill: string; slod: string } | null }) {
  const { gerd, f } = props
  const slod = `/admin/innsendingar/${gerd}/${f.id}`
  const k = `${gerd}-${f.id}`
  const fundur = gerd === 'innsending' && f.tegund === 'fundur'
  const lysing = [
    A.send(dagsetningStutt(f.created_at)),
    A.stada[f.stada],
    gerd === 'innsending' ? (fundur ? A.fundur(f.dags_athugunar ? dagsetningStutt(f.dags_athugunar) : null) : A.minning) : null,
    fundur && f.blomgun ? A.iBloma : null,
    f.byggdarlag || null,
    fundur && f.landshluti ? landshlutar[f.landshluti as Landshluti] : null,
  ].filter(Boolean)
  return (
    <article class="innsending-admin" id={k}>
      <p class="smatt aukatexti">{lysing.join(' · ')}</p>
      {gerd === 'athugasemd' && (
        <p class="smatt">
          {`${A.vid}: `}
          {props.efni ? (
            <a class="tengill" href={props.efni.slod}>{props.efni.titill}</a>
          ) : (
            <span class="aukatexti">{A.efniHorfid}</span>
          )}
        </p>
      )}
      {f.netfang && (
        <p class="smatt">
          {`${A.netfang}: `}
          <a class="tengill" href={`mailto:${f.netfang}`}>{f.netfang}</a>
        </p>
      )}
      <form class="form" method="post" action={slod}>
        <div class="reitur">
          <label for={`${k}-nafn`}>{A.nafn}</label>
          <input id={`${k}-nafn`} type="text" name="nafn" value={f.nafn ?? ''} maxlength={HAMARK.nafn} />
        </div>
        <div class="reitur">
          <label for={`${k}-texti`}>{A.gerdir[gerd].merki}</label>
          <textarea id={`${k}-texti`} name="texti" required maxlength={HAMARK.texti}>{f.texti}</textarea>
        </div>
        {gerd !== 'athugasemd' && (
          <div class="reitur">
            <label for={`${k}-jurt`}>{A.jurt}</label>
            <select id={`${k}-jurt`} name="tegund_id">
              <option value="">{A.engin}</option>
              {props.tegundir.map((t) => (
                <option value={String(t.id)} selected={t.id === f.tegund_id}>{t.heiti}</option>
              ))}
            </select>
          </div>
        )}
        {gerd !== 'innsending' && (
          <div class="reitur">
            <label for={`${k}-svar`}>{gerd === 'spurning' ? A.svar : A.svarValfrjalst}</label>
            <textarea id={`${k}-svar`} name="svar_md" class="md">{f.svar_md ?? ''}</textarea>
            {gerd === 'spurning' && <span class="hjalp">{A.svarSkylda}</span>}
          </div>
        )}
        <div class="flytihnappar">
          {f.stada !== 'birt' && <button class="takki" type="submit" name="adgerd" value="birta">{A.birta}</button>}
          {f.stada === 'birt' && <button class="takki" type="submit" name="adgerd" value="vista">{A.vista}</button>}
          {f.stada !== 'hafnad' && <button class="takki auka" type="submit" name="adgerd" value="hafna">{A.hafna}</button>}
        </div>
      </form>
      <form method="post" action={`${slod}/eyda`} data-stadfesta={A.eydaSpurning}>
        <button class="takki haetta" type="submit">{A.eyda}</button>
      </form>
    </article>
  )
}

const SKILABOD: Record<string, string> = { birt: A.birt, hafnad: A.hafnad, vistad: A.vistad, eytt: A.eytt }
const VILLUR: Record<string, string> = { svar: A.svarSkylda, texti: admin.form.skylda }

export const adminSamskipti = new Hono<AppEnv>()

adminSamskipti.get('/', async (c) => {
  const db = c.env.DB
  const [tegundirR, ...gogn] = await Promise.all([
    db.prepare('SELECT id, heiti FROM tegundir').all<{ id: number; heiti: string }>(),
    ...GERDIR.map((g) => saekja(db, g)),
  ])
  const tegundir = tegundirR.results.sort((a, b) => islenskRod(a.heiti, b.heiti))
  const alls = gogn.reduce((n, g) => n + g.bidur.length, 0)
  return c.html(
    <AdminRammi titill={A.titill} virk="innsendingar" skilabod={SKILABOD[c.req.query('s') ?? '']} villa={VILLUR[c.req.query('v') ?? '']}>
      <h1>{A.titill}</h1>
      <p class="aukatexti">{A.inngangur}</p>
      <p class="vidmot">{alls ? A.bida(alls) : A.ekkertBidur}</p>
      {GERDIR.map((gerd, i) => {
        const { bidur, afgreitt, efni } = gogn[i]
        const ef = (f: Faersla) => efni.get(`${f.efni}:${f.efni_id}`)
        return (
          <section class="innsendingar-hluti">
            <h2>{`${A.gerdir[gerd].fleirtala} (${bidur.length})`}</h2>
            {bidur.length ? bidur.map((f) => <FaerslaForm gerd={gerd} f={f} tegundir={tegundir} efni={ef(f)} />) : <p class="aukatexti">{A.ekkertBidur}</p>}
            {afgreitt.length > 0 && (
              <details>
                <summary class="vidmot">{`${A.afgreitt} (${afgreitt.length})`}</summary>
                {afgreitt.map((f) => <FaerslaForm gerd={gerd} f={f} tegundir={tegundir} efni={ef(f)} />)}
              </details>
            )}
          </section>
        )
      })}
    </AdminRammi>,
  )
})

function gerdOgId(c: Context<AppEnv>): [Gerd, number] | null {
  const gerd = c.req.param('gerd') as Gerd
  const id = Number(c.req.param('id'))
  return GERDIR.includes(gerd) && Number.isInteger(id) ? [gerd, id] : null
}

const til = (c: Context<AppEnv>, gerd: Gerd, id: number, q: string) => c.redirect(`/admin/innsendingar?${q}#${gerd}-${id}`, 303)

adminSamskipti.post('/:gerd/:id{[0-9]+}', async (c) => {
  const gi = gerdOgId(c)
  if (!gi) return c.notFound()
  const [gerd, id] = gi
  const db = c.env.DB
  const form = await c.req.parseBody()
  const s = (k: string, n: number) => (typeof form[k] === 'string' ? (form[k] as string).replace(/\r\n/g, '\n').trim().slice(0, n) : '')
  const texti = s('texti', HAMARK.texti)
  const nafn = s('nafn', HAMARK.nafn).replace(/\s+/g, ' ') || null
  const svar = s('svar_md', 20_000) || null
  const adgerd = form.adgerd === 'hafna' ? 'hafna' : form.adgerd === 'birta' ? 'birta' : 'vista'
  if (!texti) return til(c, gerd, id, 'v=texti')
  let tegundId: number | null = null
  if (gerd !== 'athugasemd' && s('tegund_id', 20)) {
    const t = await db.prepare('SELECT id FROM tegundir WHERE id = ?').bind(Number(s('tegund_id', 20))).first<{ id: number }>()
    tegundId = t?.id ?? null
  }
  const nu = await db.prepare(`SELECT stada FROM ${TOFLUR[gerd]} WHERE id = ?`).bind(id).first<{ stada: string }>()
  if (!nu) return c.notFound()
  const stada = adgerd === 'hafna' ? 'hafnad' : adgerd === 'birta' ? 'birt' : nu.stada
  if (gerd === 'spurning' && stada === 'birt' && !svar) return til(c, gerd, id, 'v=svar')

  const dalkar = [`${TEXTADALKUR[gerd]} = ?1`, 'nafn = ?2', 'stada = ?3']
  const gildi: unknown[] = [texti, nafn, stada]
  if (gerd !== 'innsending') {
    gildi.push(svar)
    dalkar.push(`svar_md = ?${gildi.length}`)
  }
  if (gerd !== 'athugasemd') {
    gildi.push(tegundId)
    dalkar.push(`tegund_id = ?${gildi.length}`)
  }
  if (gerd !== 'innsending' && stada === 'birt' && nu.stada !== 'birt') {
    gildi.push(nuna())
    dalkar.push(`birt_at = ?${gildi.length}`)
  }
  gildi.push(id)
  await db.prepare(`UPDATE ${TOFLUR[gerd]} SET ${dalkar.join(', ')} WHERE id = ?${gildi.length}`).bind(...gildi).run()
  return til(c, gerd, id, `s=${adgerd === 'birta' ? 'birt' : adgerd === 'hafna' ? 'hafnad' : 'vistad'}`)
})

adminSamskipti.post('/:gerd/:id{[0-9]+}/eyda', async (c) => {
  const gi = gerdOgId(c)
  if (!gi) return c.notFound()
  await c.env.DB.prepare(`DELETE FROM ${TOFLUR[gi[0]]} WHERE id = ?`).bind(gi[1]).run()
  return c.redirect('/admin/innsendingar?s=eytt', 303)
})
