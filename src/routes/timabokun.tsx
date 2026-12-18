// Tímabókun hjá Guðný Láru (SPEC.md 6i): /boka. Gestur sendir ósk um tíma; ekkert birtist
// á vefnum og Guðný hefur samband til að ákveða dag og tíma. Sama ruslvörn og formin í 6h:
// gildra, Turnstile og takmörk á IP-tölu. Bókanirnar eru í /admin/timabokanir.

import { Hono, type Context } from 'hono'
import type { AppEnv } from '../env'
import { enska, sjalfgefinUmMynd, vefur } from '../i18n'
import { HAMARK, hreinsa, netfangsreitur, opidFyrirInnsendingum, textareitur, type Villur } from '../lib/samskipti'
import { textiUrMd, VEFUR } from '../lib/seo'
import { bokunarSkeyti, tilkynna } from '../lib/tilkynning'
import { saekjaTexta } from '../lib/vefur'
import { sammaUppruni } from '../middleware/auth'
import { Formlok, Formreitur, Lokad } from '../views/samskipti'
import { Md, Rammi } from '../views/vefur'
import { lokaathugun, takkGildra, type Form } from './samskipti'

export const timabokun = new Hono<AppEnv>()
timabokun.use('*', sammaUppruni)

const T = vefur.timabokun
const S = vefur.samskipti
export const HVERNIG = ['stadnum', 'sima', 'fjarfundi', 'skiptir_ekki'] as const
export const TIMAR = ['morgun', 'eftir', 'kvold'] as const
const HAMARK_SIMI = 40
const HAMARK_DAGAR = 500

type Gildi = { nafn?: string; netfang?: string; simi?: string; hvernig?: string; dagsetning?: string; timi?: string[]; dagar?: string; erindi?: string }

const idag = () => new Date().toISOString().slice(0, 10)

async function bokunarsida(c: Context<AppEnv>, g: Gildi, villur: Villur, stada: 200 | 400 = 200) {
  const t = await saekjaTexta(c.env.DB)
  if (stada !== 200) c.header('Cache-Control', 'no-store')
  const hvernig = g.hvernig ?? 'skiptir_ekki'
  return c.html(
    <Rammi
      t={t}
      titill={T.titill}
      lysing={t('sidur.boka_inngangur')}
      virk="boka"
      mynd="/myndir/gudny-lara.webp"
      gogn={{
        '@type': 'Person',
        name: 'Guðný Lára Gunnarsdóttir',
        jobTitle: 'Grasalæknir',
        description: textiUrMd(t('sidur.boka_um'), 300),
        image: `${VEFUR}/myndir/gudny-lara.webp`,
        url: `${VEFUR}/boka`,
        knowsAbout: ['Grasalækningar', 'Íslenskar lækningajurtir', 'Reiki', 'Tónheilun', 'Yoga nidra', 'Yin yoga'],
        worksFor: { '@type': 'Organization', name: 'Armonia', url: 'https://armonia.is' },
        sameAs: ['https://armonia.is', 'https://retreatsiceland.com'],
      }}
    >
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{t('sidur.boka_inngangur')}</p>
        </div>
      </section>
      <section class="flotur lesendasida">
        <div class="innri tvo-svaedi">
          <aside class="um-gudnyju">
            <img src={sjalfgefinUmMynd.slod} alt={sjalfgefinUmMynd.alt} width={sjalfgefinUmMynd.breidd} height={sjalfgefinUmMynd.haed} loading="lazy" />
            <h2>{T.umTitill}</h2>
            <Md texti={t('sidur.boka_um')} />
            {!enska() && (
              <p class="vidmot">
                <a class="tengill" href="/grasalaeknir">{vefur.grasalaeknir.tengill}</a>
              </p>
            )}
          </aside>
          <div>
          {Object.keys(villur).length > 0 && <p class="skilabod villa" role="alert">{S.villur.form}</p>}
          {opidFyrirInnsendingum(c.env) ? (
            <form class="form lesendaform bokunarform" method="post" action="/boka">
              <Formreitur id="b-nafn" merki={T.nafn} villa={villur.nafn}>
                <input id="b-nafn" type="text" name="nafn" required value={g.nafn ?? ''} maxlength={HAMARK.nafn} autocomplete="name" />
              </Formreitur>
              <Formreitur id="b-netfang" merki={T.netfang} villa={villur.netfang}>
                <input id="b-netfang" type="email" name="netfang" required value={g.netfang ?? ''} maxlength={HAMARK.netfang} autocomplete="email" />
              </Formreitur>
              <Formreitur id="b-simi" merki={T.simi} villa={villur.simi}>
                <input id="b-simi" type="tel" name="simi" value={g.simi ?? ''} maxlength={HAMARK_SIMI} autocomplete="tel" />
              </Formreitur>
              <fieldset class="reitur">
                <legend>{T.hvernig}</legend>
                {HVERNIG.map((h) => (
                  <label class="gatreitur">
                    <input type="radio" name="hvernig" value={h} checked={hvernig === h} />
                    <span>{T.hvernigValkostir[h]}</span>
                  </label>
                ))}
              </fieldset>
              <Formreitur id="b-dagsetning" merki={T.dagsetning} villa={villur.dagsetning}>
                <input id="b-dagsetning" type="date" name="dagsetning" min={idag()} value={g.dagsetning ?? ''} />
              </Formreitur>
              <fieldset class="reitur">
                <legend>{T.timi}</legend>
                {TIMAR.map((k) => (
                  <label class="gatreitur">
                    <input type="checkbox" name="timi" value={k} checked={g.timi?.includes(k)} />
                    <span>{T.timiValkostir[k]}</span>
                  </label>
                ))}
              </fieldset>
              <Formreitur id="b-dagar" merki={T.dagar} villa={villur.dagar} hjalp={T.dagarHjalp}>
                <textarea id="b-dagar" name="dagar" rows={2} maxlength={HAMARK_DAGAR}>{g.dagar ?? ''}</textarea>
              </Formreitur>
              <Formreitur id="b-erindi" merki={T.erindi} villa={villur.erindi} hjalp={T.erindiHjalp}>
                <textarea id="b-erindi" name="erindi" required maxlength={HAMARK.texti}>{g.erindi ?? ''}</textarea>
              </Formreitur>
              <Formlok sitekey={c.env.TURNSTILE_SITEKEY} villur={villur} hnappur={T.senda} samthykki={T.samthykki} yfirferd={T.yfirferd} />
            </form>
          ) : (
            <Lokad />
          )}
          </div>
        </div>
      </section>
    </Rammi>,
    stada,
  )
}

timabokun.get('/boka', (c) => bokunarsida(c, {}, {}))

timabokun.post('/boka', async (c) => {
  if (!opidFyrirInnsendingum(c.env)) return c.text(S.lokad, 403)
  const db = c.env.DB
  const form = (await c.req.parseBody({ all: true })) as Form
  const fyrsta = (k: string) => (Array.isArray(form[k]) ? (form[k] as unknown[])[0] : form[k])
  const villur: Villur = {}
  const timiInn = ([] as unknown[]).concat(form.timi ?? [])
  const g: Gildi = {
    nafn: hreinsa(fyrsta('nafn')).replace(/\s+/g, ' '),
    netfang: hreinsa(fyrsta('netfang')),
    simi: hreinsa(fyrsta('simi')).replace(/\s+/g, ' '),
    hvernig: hreinsa(fyrsta('hvernig')),
    dagsetning: hreinsa(fyrsta('dagsetning')),
    timi: TIMAR.filter((k) => timiInn.includes(k)),
    dagar: hreinsa(fyrsta('dagar')),
    erindi: hreinsa(fyrsta('erindi')),
  }
  const nafn = textareitur(villur, 'nafn', g.nafn!, { skylda: true, hamark: HAMARK.nafn })
  const netfang = netfangsreitur(villur, g.netfang!, true)
  const simi = textareitur(villur, 'simi', g.simi!, { hamark: HAMARK_SIMI })
  if (simi && !/^[+0-9 ()-]{3,}$/.test(simi)) villur.simi = 'ogilt'
  const hvernig = (HVERNIG as readonly string[]).includes(g.hvernig!) ? g.hvernig! : 'skiptir_ekki'
  let dagsetning: string | null = null
  if (g.dagsetning) {
    const d = new Date(g.dagsetning + 'T00:00:00Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g.dagsetning) || Number.isNaN(d.getTime()) || g.dagsetning < idag() || d.getTime() > Date.now() + 2 * 365 * 86400_000) villur.dagsetning = 'ogilt'
    else dagsetning = g.dagsetning
  }
  const dagar = textareitur(villur, 'dagar', g.dagar!, { hamark: HAMARK_DAGAR })
  const erindi = textareitur(villur, 'erindi', g.erindi!, { skylda: true, hamark: HAMARK.texti })
  const nidurstada = await lokaathugun(c, form, villur)
  if (nidurstada === 'gildra') return takkGildra(c, await saekjaTexta(db))
  if (nidurstada === 'villa') return bokunarsida(c, g, villur, 400)
  // Ef ekki tekst að vista (t.d. dagskvóti D1 búinn) fer óskin samt til Guðnýjar í tölvupósti.
  const vistad = await db
    .prepare('INSERT INTO timabokanir (nafn, netfang, simi, hvernig, dagsetning, timi, dagar, erindi) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(nafn, netfang, simi, hvernig, dagsetning, g.timi!.join(',') || null, dagar, erindi)
    .run()
    .then(() => true, () => false)
  const slod = new URL('/admin/timabokanir', c.req.url).toString()
  const skeyti = bokunarSkeyti({ nafn: nafn!, netfang: netfang!, simi, hvernig, dagsetning, timi: g.timi!, dagar, erindi: erindi! }, slod)
  if (!vistad) skeyti.texti = `${T.tilkynning.ekkiVistad}\n\n${skeyti.texti}`
  await tilkynna(c, skeyti)
  return c.redirect('/boka/takk', 303)
})

timabokun.get('/boka/takk', async (c) => {
  const t = await saekjaTexta(c.env.DB)
  c.header('Cache-Control', 'no-store')
  return c.html(
    <Rammi t={t} titill={T.takk}>
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.takk}</h1>
          <p class="inngangur">{T.takkTexti}</p>
          <p>
            <a class="tengill vidmot" href="/">{T.aForsidu}</a>
          </p>
        </div>
      </section>
    </Rammi>,
  )
})
