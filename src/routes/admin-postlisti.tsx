// Mánaðarpósturinn í admin (SPEC.md 6m): fjöldi áskrifenda, póstar (drög og send),
// „Búa til drög“ úr tínsludagatalinu, nýju efni og einu spili, prufa og sending á alla.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { admin, manudir, tinsluhlutar } from '../i18n'
import { frettabrefspostur, sendaPosta } from '../lib/postlisti'
import { HLUTAR, iBili, saekjaTinslu } from '../lib/tinsla'
import { islenskRod } from '../lib/texti'
import { AdminRammi } from '../views/admin'
import { dagsetningStutt } from '../views/samskipti'
import { Md } from '../views/vefur'

const A = admin.postlisti
type Bref = { id: number; titill: string; efni_md: string; stada: 'drog' | 'sent'; sent_at: string | null; fjoldi: number | null; created_at: string }

export const adminPostlisti = new Hono<AppEnv>()

const prufunetfong = (env: AppEnv['Bindings']) => (env.TILKYNNING_NETFONG ?? '').split(',').map((s) => s.trim()).filter(Boolean)

async function stodur(db: D1Database) {
  const { results } = await db.prepare('SELECT stada, COUNT(*) AS n FROM askrifendur GROUP BY stada').all<{ stada: string; n: number }>()
  const n = (s: string) => results.find((r) => r.stada === s)?.n ?? 0
  return { stadfest: n('stadfest'), obirt: n('obirt'), afskrad: n('afskrad') }
}

/** Mánuðurinn sem næsti póstur fjallar um: þessi mánuður fram að 20., annars sá næsti. */
const postmanudur = (d = new Date()) => (d.getUTCDate() > 20 ? (d.getUTCMonth() + 1) % 12 : d.getUTCMonth()) + 1

/** Drög: það sem er í tínslu, nýtt efni síðustu 45 daga og eitt spil. Grasakonan lagar textann. */
export async function buaTilDrog(db: D1Database, m: number): Promise<{ titill: string; efni: string }> {
  const heiti = manudir[m - 1]
  const [bil, tegundir, nytt, spil] = await Promise.all([
    saekjaTinslu(db),
    db.prepare("SELECT id, slug, heiti, sida FROM tegundir WHERE stada = 'birt'").all<{ id: number; slug: string; heiti: string; sida: number }>(),
    db
      .prepare(
        `SELECT 'greinar' AS gerd, slug, titill, birt_at FROM greinar WHERE stada = 'birt' AND birt_at >= datetime('now', '-45 days')
         UNION ALL SELECT 'uppskriftir', slug, titill, birt_at FROM uppskriftir WHERE stada = 'birt' AND birt_at >= datetime('now', '-45 days')
         ORDER BY birt_at DESC LIMIT 6`,
      )
      .all<{ gerd: string; slug: string; titill: string }>(),
    db.prepare("SELECT s.slug, s.thema, s.spurning, t.heiti FROM spil s JOIN tegundir t ON t.id = s.tegund_id WHERE s.stada = 'birt' ORDER BY RANDOM() LIMIT 1").first<{ slug: string; thema: string; spurning: string; heiti: string }>(),
  ])
  const eftirId = new Map(tegundir.results.map((t) => [t.id, t]))
  const linur: string[] = []
  const syndar = new Set<number>()
  for (const h of HLUTAR) {
    const iHluta = bil
      .filter((b) => b.hluti === h && iBili(b.fra, b.til, m) && eftirId.has(b.tegund_id) && !syndar.has(b.tegund_id))
      .map((b) => eftirId.get(b.tegund_id)!)
      .sort((a, b) => islenskRod(a.heiti, b.heiti))
      .slice(0, 8)
    if (!iHluta.length) continue
    iHluta.forEach((t) => syndar.add(t.id))
    linur.push(`- **${tinsluhlutar[h]}:** ${iHluta.map((t) => (t.sida ? `[${t.heiti}](/jurtir/${t.slug})` : t.heiti)).join(', ')}`)
  }
  const kaflar = [
    `## ${A.iTinslu(heiti)}`,
    linur.length ? linur.join('\n') : '…',
    `[${A.sjaDagatal(heiti)} →](/dagatal/${m}) · [Tínslulisti til að prenta](/dagatal/${m}/listi)`,
  ]
  if (nytt.results.length) kaflar.push(`## ${A.nyttEfni}`, nytt.results.map((r) => `- [${r.titill}](/${r.gerd}/${r.slug})`).join('\n'))
  if (spil) kaflar.push(`## ${A.spil}: ${spil.thema}`, `**${spil.heiti}.** ${spil.spurning}`, `[Sjá spilið →](/grasavis/${spil.slug})`)
  kaflar.push(A.kvedja)
  return { titill: A.titillDroga(heiti), efni: kaflar.join('\n\n') }
}

adminPostlisti.get('/', async (c) => {
  const db = c.env.DB
  const [s, bref, askr] = await Promise.all([
    stodur(db),
    db.prepare('SELECT * FROM frettabref ORDER BY created_at DESC LIMIT 100').all<Bref>(),
    db.prepare("SELECT netfang, uppruni, COALESCE(stadfest_at, created_at) AS skrad FROM askrifendur WHERE stada = 'stadfest' ORDER BY skrad DESC").all<{ netfang: string; uppruni: string | null; skrad: string }>(),
  ])
  const m = postmanudur()
  const sk = c.req.query('s')
  return c.html(
    <AdminRammi titill={A.titill} virk="postlisti" skilabod={sk === 'eytt' ? A.eytt : undefined}>
      <p class="inngangur">{A.inngangur}</p>
      {!c.env.RESEND_API_KEY && <p class="skilabod villa">{A.enginLykill}</p>}
      <p class="vidmot">
        <strong>{A.askrifendur(s.stadfest)}</strong>
        {s.obirt > 0 && <> · {A.obirtir(s.obirt)}</>} · {A.afskradir(s.afskrad)}
      </p>
      <div class="admin-hnappar">
        <form method="post" action="/admin/postlisti/nyr">
          <input type="hidden" name="manudur" value={String(m)} />
          <button class="takki" type="submit" name="drog" value="1">{A.drog(manudir[m - 1])}</button>
        </form>
        <form method="post" action="/admin/postlisti/nyr">
          <button class="takki auka" type="submit">{A.nyr}</button>
        </form>
      </div>
      {bref.results.length === 0 ? (
        <p class="aukatexti">{A.engir}</p>
      ) : (
        <ul class="listi">
          {bref.results.map((b) => (
            <li>
              <a class="tengill" href={`/admin/postlisti/${b.id}`}>{b.titill}</a>{' '}
              <span class="smatt aukatexti">
                {b.stada === 'sent' ? A.sent(b.fjoldi ?? 0, dagsetningStutt(b.sent_at!)) : `${A.drogMerki} · ${dagsetningStutt(b.created_at)}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      <h2>{A.netfong}</h2>
      {askr.results.length === 0 ? (
        <p class="aukatexti">{A.engirAskrifendur}</p>
      ) : (
        <>
          <p class="aukatexti smatt">{A.netfongSkyring}</p>
          <table class="askrifendatafla vidmot">
            <thead>
              <tr><th scope="col">{A.netfong}</th><th scope="col">{A.skrad}</th><th scope="col">{A.uppruni}</th></tr>
            </thead>
            <tbody>
              {askr.results.map((a) => (
                <tr>
                  <td><a class="tengill" href={`mailto:${a.netfang}`}>{a.netfang}</a></td>
                  <td>{dagsetningStutt(a.skrad)}</td>
                  <td>{a.uppruni ? (A.upprunar[a.uppruni] ?? a.uppruni) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </AdminRammi>,
  )
})

adminPostlisti.post('/nyr', async (c) => {
  const form = await c.req.parseBody()
  const m = Number(form.manudur)
  const { titill, efni } = form.drog === '1' && m >= 1 && m <= 12 ? await buaTilDrog(c.env.DB, m) : { titill: A.nyr, efni: '' }
  const r = await c.env.DB.prepare('INSERT INTO frettabref (titill, efni_md) VALUES (?, ?) RETURNING id').bind(titill, efni).first<{ id: number }>()
  return c.redirect(`/admin/postlisti/${r!.id}`, 303)
})

adminPostlisti.get('/:id{[0-9]+}', async (c) => {
  const db = c.env.DB
  const b = await db.prepare('SELECT * FROM frettabref WHERE id = ?').bind(Number(c.req.param('id'))).first<Bref>()
  if (!b) return c.notFound()
  const s = await stodur(db)
  const sk = c.req.query('s')
  const skilabod = sk === 'vistad' ? A.vistad : sk === 'prufa' ? A.prufaSend : sk === 'sent' ? A.sendingTokst(b.fjoldi ?? 0) : undefined
  const sent = b.stada === 'sent'
  return c.html(
    <AdminRammi titill={b.titill} virk="postlisti" skilabod={skilabod} villa={sk === 'villa' ? A.sendingMistokst : undefined}>
      <p class="vidmot smatt">
        <a class="tengill" href="/admin/postlisti">{`← ${A.titill}`}</a>
        {sent && ` · ${A.sent(b.fjoldi ?? 0, dagsetningStutt(b.sent_at!))}`}
      </p>
      <form class="form" method="post" action={`/admin/postlisti/${b.id}`}>
        <div class="reitur">
          <label for="pb-titill">{A.titillReitur}</label>
          <input id="pb-titill" type="text" name="titill" required maxlength={150} value={b.titill} disabled={sent} />
        </div>
        <div class="reitur">
          <label for="pb-efni">{A.efni}</label>
          <textarea id="pb-efni" name="efni_md" rows={22} disabled={sent}>{b.efni_md}</textarea>
        </div>
        {!sent && <button class="takki" type="submit">{A.vista}</button>}
      </form>
      <h2>{A.forskodun}</h2>
      <div class="postur-forskodun">
        <h1>{b.titill}</h1>
        <Md texti={b.efni_md} />
      </div>
      {!sent && (
        <>
          {prufunetfong(c.env).length > 0 && (
            <form class="form" method="post" action={`/admin/postlisti/${b.id}/prufa`}>
              <div class="reitur">
                <label for="pb-prufa">{A.prufa}</label>
                <select id="pb-prufa" name="til">
                  {prufunetfong(c.env).map((n) => <option value={n}>{n}</option>)}
                </select>
              </div>
              <button class="takki auka" type="submit">{A.prufa.replace(' á', '')}</button>
            </form>
          )}
          <form class="form" method="post" action={`/admin/postlisti/${b.id}/senda`}>
            <label class="gatreitur">
              <input type="checkbox" name="viss" value="1" required />
              <span>{A.stadfestaSendingu}</span>
            </label>
            <button class="takki" type="submit" disabled={s.stadfest === 0}>{A.senda(s.stadfest)}</button>
          </form>
          <form method="post" action={`/admin/postlisti/${b.id}/eyda`}>
            <button class="tengill-takki smatt" type="submit">{A.eyda}</button>
          </form>
        </>
      )}
    </AdminRammi>,
  )
})

adminPostlisti.post('/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'))
  const form = await c.req.parseBody()
  const titill = String(form.titill ?? '').replace(/\s+/g, ' ').trim().slice(0, 150) || A.nyr
  const efni = String(form.efni_md ?? '').replace(/\r\n/g, '\n').slice(0, 50_000)
  await c.env.DB.prepare("UPDATE frettabref SET titill = ?, efni_md = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ? AND stada = 'drog'").bind(titill, efni, id).run()
  return c.redirect(`/admin/postlisti/${id}?s=vistad`, 303)
})

adminPostlisti.post('/:id{[0-9]+}/prufa', async (c) => {
  const id = Number(c.req.param('id'))
  const til = String((await c.req.parseBody()).til ?? '')
  const b = await c.env.DB.prepare("SELECT * FROM frettabref WHERE id = ? AND stada = 'drog'").bind(id).first<Bref>()
  if (!b || !prufunetfong(c.env).includes(til)) return c.redirect(`/admin/postlisti/${id}?s=villa`, 303)
  const ok = await sendaPosta(c.env, [frettabrefspostur(til, 'prufa-' + 'x'.repeat(20), `[Prufa] ${b.titill}`, b.efni_md)]).catch(() => false)
  return c.redirect(`/admin/postlisti/${id}?s=${ok ? 'prufa' : 'villa'}`, 303)
})

adminPostlisti.post('/:id{[0-9]+}/senda', async (c) => {
  const db = c.env.DB
  const id = Number(c.req.param('id'))
  if ((await c.req.parseBody()).viss !== '1') return c.redirect(`/admin/postlisti/${id}`, 303)
  // Merkt sent fyrst, svo tvísmellur sendi ekki tvisvar.
  const b = await db.prepare("UPDATE frettabref SET stada = 'sent', sent_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ? AND stada = 'drog' RETURNING *").bind(id).first<Bref>()
  if (!b) return c.redirect(`/admin/postlisti/${id}`, 303)
  const { results } = await db.prepare("SELECT netfang, lykill FROM askrifendur WHERE stada = 'stadfest'").all<{ netfang: string; lykill: string }>()
  const ok = await sendaPosta(c.env, results.map((a) => frettabrefspostur(a.netfang, a.lykill, b.titill, b.efni_md))).catch(() => false)
  if (!ok) {
    await db.prepare("UPDATE frettabref SET stada = 'drog', sent_at = NULL WHERE id = ?").bind(id).run()
    return c.redirect(`/admin/postlisti/${id}?s=villa`, 303)
  }
  await db.prepare('UPDATE frettabref SET fjoldi = ? WHERE id = ?').bind(results.length, id).run()
  return c.redirect(`/admin/postlisti/${id}?s=sent`, 303)
})

adminPostlisti.post('/:id{[0-9]+}/eyda', async (c) => {
  await c.env.DB.prepare("DELETE FROM frettabref WHERE id = ? AND stada = 'drog'").bind(Number(c.req.param('id'))).run()
  return c.redirect('/admin/postlisti?s=eytt', 303)
})
