// Tímabókanir í admin (SPEC.md 6i): listi yfir óskir um tíma, eftir stöðu. Guðný hefur
// samband (tengill opnar tölvupóst), skrifar minnispunkta, merkir staðfest eða lokið og eyðir.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { admin, vefur } from '../i18n/is'
import { AdminRammi } from '../views/admin'
import { dagsetningStutt } from '../views/samskipti'

const A = admin.timabokanir
const T = vefur.timabokun
const STODUR = ['ny', 'stadfest', 'lokid'] as const

type Bokun = {
  id: number
  nafn: string
  netfang: string
  simi: string | null
  hvernig: keyof typeof T.hvernigValkostir
  dagsetning: string | null
  timi: string | null
  dagar: string | null
  erindi: string
  minnispunktar: string | null
  stada: (typeof STODUR)[number]
  created_at: string
}

export const adminTimabokanir = new Hono<AppEnv>()

export async function fjoldiNyrraBokana(db: D1Database): Promise<number> {
  const r = await db.prepare("SELECT COUNT(*) AS n FROM timabokanir WHERE stada = 'ny'").first<{ n: number }>()
  return r?.n ?? 0
}

function Bokunarspjald(props: { b: Bokun }) {
  const { b } = props
  const timar = (b.timi ?? '').split(',').filter((k) => k in T.timiValkostir).map((k) => T.timiValkostir[k as keyof typeof T.timiValkostir])
  const postur = `mailto:${encodeURIComponent(b.netfang)}?subject=${encodeURIComponent(A.tolvupostur(b.nafn))}`
  return (
    <article class="innsending-admin" id={`b-${b.id}`}>
      <p class="vidmot smatt">
        {A.send} {dagsetningStutt(b.created_at)} · {A.stadaEintala[b.stada]}
      </p>
      <h3>{b.nafn}</h3>
      <dl class="bokun-upplysingar">
        <dt>{A.netfang}</dt>
        <dd>
          <a class="tengill" href={postur}>{b.netfang}</a>
        </dd>
        {b.simi && (
          <>
            <dt>{A.simi}</dt>
            <dd>
              <a class="tengill" href={`tel:${b.simi.replace(/[^+0-9]/g, '')}`}>{b.simi}</a>
            </dd>
          </>
        )}
        <dt>{A.hvernig}</dt>
        <dd>{T.hvernigValkostir[b.hvernig]}</dd>
        {b.dagsetning && (
          <>
            <dt>{A.dagsetning}</dt>
            <dd>{dagsetningStutt(b.dagsetning)}</dd>
          </>
        )}
        {timar.length > 0 && (
          <>
            <dt>{A.timi}</dt>
            <dd>{timar.join(', ')}</dd>
          </>
        )}
        {b.dagar && (
          <>
            <dt>{A.dagar}</dt>
            <dd class="forsnidid">{b.dagar}</dd>
          </>
        )}
        <dt>{A.erindi}</dt>
        <dd class="forsnidid">{b.erindi}</dd>
      </dl>
      <p>
        <a class="takki auka" href={postur}>{A.svara}</a>
      </p>
      <form class="form" method="post" action={`/admin/timabokanir/${b.id}`}>
        <div class="reitur">
          <label for={`m-${b.id}`}>{A.minnispunktar}</label>
          <textarea id={`m-${b.id}`} name="minnispunktar" rows={2} maxlength={2000}>{b.minnispunktar ?? ''}</textarea>
        </div>
        <div class="flytihnappar">
          <button class="takki auka" type="submit" name="adgerd" value="vista">{A.vista}</button>
          {b.stada !== 'stadfest' && <button class="takki auka" type="submit" name="adgerd" value="stadfest">{A.stadfesta}</button>}
          {b.stada !== 'lokid' && <button class="takki auka" type="submit" name="adgerd" value="lokid">{A.ljuka}</button>}
        </div>
      </form>
      <form method="post" action={`/admin/timabokanir/${b.id}/eyda`}>
        <details>
          <summary class="vidmot smatt">{A.eyda}</summary>
          <p>{A.eydaSpurning}</p>
          <button class="takki haetta" type="submit">{A.eyda}</button>
        </details>
      </form>
    </article>
  )
}

adminTimabokanir.get('/', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM timabokanir ORDER BY created_at DESC LIMIT 300').all<Bokun>()
  const s = c.req.query('s')
  return c.html(
    <AdminRammi titill={A.titill} virk="timabokanir" skilabod={s === 'vistad' ? A.vistad : s === 'eytt' ? A.eytt : undefined}>
      <h1>{A.titill}</h1>
      <p class="aukatexti">{A.inngangur}</p>
      {results.length === 0 && <p class="aukatexti">{A.engar}</p>}
      {STODUR.map((st) => {
        const listi = results.filter((b) => b.stada === st)
        if (!listi.length) return null
        const efni = listi.map((b) => <Bokunarspjald b={b} />)
        return (
          <section class="innsendingar-hluti">
            {st === 'lokid' ? (
              <details>
                <summary class="vidmot">{`${A.stada[st]} (${listi.length})`}</summary>
                {efni}
              </details>
            ) : (
              <>
                <h2>{`${A.stada[st]} (${listi.length})`}</h2>
                {efni}
              </>
            )}
          </section>
        )
      })}
    </AdminRammi>,
  )
})

adminTimabokanir.post('/:id{[0-9]+}', async (c) => {
  const id = Number(c.req.param('id'))
  const form = await c.req.parseBody()
  const minn = typeof form.minnispunktar === 'string' ? form.minnispunktar.replace(/\r\n/g, '\n').trim().slice(0, 2000) || null : null
  const adgerd = form.adgerd
  const db = c.env.DB
  if (adgerd === 'stadfest' || adgerd === 'lokid') {
    await db.prepare('UPDATE timabokanir SET minnispunktar = ?, stada = ? WHERE id = ?').bind(minn, adgerd, id).run()
  } else {
    await db.prepare('UPDATE timabokanir SET minnispunktar = ? WHERE id = ?').bind(minn, id).run()
  }
  return c.redirect(`/admin/timabokanir?s=vistad#b-${id}`, 303)
})

adminTimabokanir.post('/:id{[0-9]+}/eyda', async (c) => {
  await c.env.DB.prepare('DELETE FROM timabokanir WHERE id = ?').bind(Number(c.req.param('id'))).run()
  return c.redirect('/admin/timabokanir?s=eytt', 303)
})
