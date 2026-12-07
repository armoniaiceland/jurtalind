import { Hono, type Context } from 'hono'
import { deleteCookie, setCookie } from 'hono/cookie'
import type { AppEnv } from '../env'
import { admin, breytanlegirTextar, valkostir, vefmyndaRaufar } from '../i18n/is'
import { eyda, finnaGerd, efnisgerdir, saekjaRod, saekjaTengsl, slugLaust, stadfesta, vista, type Efnisgerd, type Formgogn } from '../lib/efni'
import { buaTilSetu, stadfestaLykilord } from '../lib/lykilord'
import { myndSlod, type Mynd } from '../lib/vefur'
import { erInnskrad, KAKA, krefjastInnskraningar, oruggAfturSlod, SETA_SEK } from '../middleware/auth'
import { AdminRammi, Gatreitir, Myndreitur, Reitur, type FormSamhengi } from '../views/admin'
import { Merki } from '../views/merki'
import { eydaMynd } from './api'

export const adminApp = new Hono<AppEnv>()

const HAMARK_TILRAUNA = 10
const TILRAUNA_GLUGGI_MIN = 15

// --- Innskráning (opið) ------------------------------------------------------

function InnskraningSida(props: { aftur: string; villa?: string }) {
  return (
    <html lang="is">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>{admin.innskraning.titill}</title>
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body class="innskraning">
        <form method="post" action="/admin/innskraning">
          <Merki />
          <h1>{admin.innskraning.titill}</h1>
          {props.villa && <p class="villa" role="alert">{props.villa}</p>}
          <input type="hidden" name="aftur" value={props.aftur} />
          <div class="reitur">
            <label for="lykilord">{admin.innskraning.lykilord}</label>
            <input type="password" id="lykilord" name="lykilord" autocomplete="current-password" required autofocus />
          </div>
          <button class="takki" type="submit">{admin.innskraning.hnappur}</button>
          <a class="tengill vidmot" href="/">{admin.innskraning.aftur}</a>
        </form>
      </body>
    </html>
  )
}

adminApp.get('/innskraning', async (c) => {
  const aftur = oruggAfturSlod(c.req.query('aftur'))
  if (await erInnskrad(c)) return c.redirect(aftur, 303)
  c.header('Cache-Control', 'no-store')
  return c.html(<InnskraningSida aftur={aftur} />)
})

adminApp.post('/innskraning', async (c) => {
  c.header('Cache-Control', 'no-store')
  const form = await c.req.parseBody()
  const aftur = oruggAfturSlod(typeof form.aftur === 'string' ? form.aftur : undefined)
  const { ADMIN_LYKILORD_HASH: hash, SESSION_LYKILL: lykill } = c.env
  if (!hash || !lykill) return c.html(<InnskraningSida aftur={aftur} villa={admin.innskraning.ekkiUppsett} />, 503)

  const ip = c.req.header('cf-connecting-ip') ?? 'stadbundid'
  const db = c.env.DB
  const fra = new Date(Date.now() - TILRAUNA_GLUGGI_MIN * 60_000).toISOString()
  const fjoldi = await db.prepare('SELECT COUNT(*) AS n FROM innskraningar WHERE ip = ? AND timi > ?').bind(ip, fra).first<{ n: number }>()
  if ((fjoldi?.n ?? 0) >= HAMARK_TILRAUNA) {
    return c.html(<InnskraningSida aftur={aftur} villa={admin.innskraning.ofMargar} />, 429)
  }

  const lykilord = typeof form.lykilord === 'string' ? form.lykilord : ''
  if (!(await stadfestaLykilord(lykilord, hash))) {
    await db.batch([
      db.prepare('INSERT INTO innskraningar (ip) VALUES (?)').bind(ip),
      db.prepare('DELETE FROM innskraningar WHERE timi < ?').bind(new Date(Date.now() - 86_400_000).toISOString()),
    ])
    return c.html(<InnskraningSida aftur={aftur} villa={admin.innskraning.rangt} />, 401)
  }

  const rennurUt = Math.floor(Date.now() / 1000) + SETA_SEK
  setCookie(c, KAKA, await buaTilSetu(lykill, hash, rennurUt), {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    path: '/',
    maxAge: SETA_SEK,
  })
  return c.redirect(aftur, 303)
})

adminApp.post('/utskra', (c) => {
  deleteCookie(c, KAKA, { path: '/', secure: true })
  return c.redirect('/', 303)
})

// --- Allt hér fyrir neðan krefst innskráningar --------------------------------

adminApp.use('*', krefjastInnskraningar)

async function samhengi(db: D1Database): Promise<FormSamhengi> {
  const [m, t] = await Promise.all([
    db.prepare('SELECT * FROM myndir ORDER BY id DESC LIMIT 500').all<Mynd>(),
    db.prepare('SELECT id, heiti FROM tegundir ORDER BY heiti COLLATE NOCASE').all<{ id: number; heiti: string }>(),
  ])
  return { myndir: m.results, tegundir: t.results }
}

function skilabodUrSlod(c: Context<AppEnv>) {
  const s = c.req.query('s')
  return s === 'vistad' ? admin.form.vistad : s === 'eytt' ? admin.form.eytt : undefined
}

// --- Yfirlit ---------------------------------------------------------------

adminApp.get('/', async (c) => {
  const db = c.env.DB
  const listar = await Promise.all(
    Object.values(efnisgerdir).map(async (g) => {
      const r = await db.prepare(`SELECT id, ${g.titill} AS titill, stada FROM ${g.tafla} ORDER BY ${g.rodun} LIMIT 8`).all<{ id: number; titill: string; stada: string }>()
      return { g, radir: r.results }
    }),
  )
  return c.html(
    <AdminRammi titill={admin.valmynd.yfirlit} virk="yfirlit" skilabod={skilabodUrSlod(c)}>
      <div class="flytihnappar">
        <a class="takki adal" href="/admin/dagbok/ny">{admin.yfirlit.nyDagbok}</a>
        <a class="takki auka" href="/admin/greinar/ny">{admin.yfirlit.nytt(admin.gerdir.greinar.eintala)}</a>
        <a class="takki auka" href="/admin/tegundir/ny">{admin.yfirlit.nytt(admin.gerdir.tegundir.eintala)}</a>
        <a class="takki auka" href="/admin/uppskriftir/ny">{admin.yfirlit.nytt(admin.gerdir.uppskriftir.eintala)}</a>
        <a class="takki auka" href="/admin/spil/ny">{admin.yfirlit.nytt(admin.gerdir.spil.eintala)}</a>
      </div>
      {listar.map(({ g, radir }) => (
        <section>
          <h2>
            <a class="tengill" href={`/admin/${g.lykill}`}>{admin.gerdir[g.lykill].fleirtala}</a>
          </h2>
          <Rodalisti g={g} radir={radir} />
        </section>
      ))}
    </AdminRammi>,
  )
})

function Rodalisti(props: { g: Efnisgerd; radir: { id: number; titill: string; stada: string }[] }) {
  if (!props.radir.length) return <p class="aukatexti">{admin.yfirlit.engin}</p>
  return (
    <ul class="tafla">
      {props.radir.map((r) => (
        <li>
          <a href={`/admin/${props.g.lykill}/${r.id}`}>
            <span>{r.titill || `#${r.id}`}</span>
            <span class={`stada-merki ${r.stada}`}>{valkostir.stada[r.stada as 'drog' | 'birt']}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

// --- Textar vefsins ---------------------------------------------------------

adminApp.get('/textar', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT lykill, gildi FROM textar').all<{ lykill: string; gildi: string }>()
  const gildi = new Map(results.map((r) => [r.lykill, r.gildi]))
  const hopar = [...new Set(breytanlegirTextar.map((t) => t.hopur))]
  return c.html(
    <AdminRammi titill={admin.valmynd.textar} virk="textar" skilabod={skilabodUrSlod(c)}>
      <h1>{admin.valmynd.textar}</h1>
      <p class="aukatexti">{admin.textar.hjalp}</p>
      <form class="form" method="post" action="/admin/textar">
        {hopar.map((h) => (
          <section id={h === 'Um-síðan' ? 'um' : undefined}>
            <h2>{h}</h2>
            <div class="form">
              {breytanlegirTextar
                .filter((t) => t.hopur === h)
                .map((t) => {
                  const id = `t-${t.lykill.replace('.', '-')}`
                  const v = gildi.get(t.lykill) ?? ''
                  const marglina = 'langur' in t || 'md' in t
                  return (
                    <div class="reitur">
                      <label for={id}>{t.merki}</label>
                      {marglina ? (
                        <textarea id={id} name={t.lykill} class={'md' in t ? 'md' : undefined} placeholder={t.sjalfgefid}>{v}</textarea>
                      ) : (
                        <input type="text" id={id} name={t.lykill} value={v} placeholder={t.sjalfgefid} maxlength={300} />
                      )}
                      {'md' in t && <span class="hjalp">{admin.form.mdHjalp}</span>}
                    </div>
                  )
                })}
            </div>
          </section>
        ))}
        <div class="vista-stika">
          <button class="takki" type="submit">{admin.form.vista}</button>
        </div>
      </form>
    </AdminRammi>,
  )
})

adminApp.post('/textar', async (c) => {
  const form = await c.req.parseBody()
  const db = c.env.DB
  const skipanir: D1PreparedStatement[] = []
  for (const t of breytanlegirTextar) {
    const v = form[t.lykill]
    const gildi = typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, 20_000) : ''
    skipanir.push(
      gildi
        ? db.prepare("INSERT INTO textar (lykill, gildi, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now')) ON CONFLICT(lykill) DO UPDATE SET gildi = excluded.gildi, updated_at = excluded.updated_at").bind(t.lykill, gildi)
        : db.prepare('DELETE FROM textar WHERE lykill = ?').bind(t.lykill),
    )
  }
  await db.batch(skipanir)
  return c.redirect('/admin/textar?s=vistad', 303)
})

// --- Myndir vefsins ---------------------------------------------------------

adminApp.get('/vefmyndir', async (c) => {
  const db = c.env.DB
  const [ctx, v] = await Promise.all([samhengi(db), db.prepare('SELECT lykill, mynd_id FROM vefmyndir').all<{ lykill: string; mynd_id: number }>()])
  const valdar = new Map(v.results.map((r) => [r.lykill, String(r.mynd_id)]))
  return c.html(
    <AdminRammi titill={admin.valmynd.vefmyndir} virk="vefmyndir" skilabod={skilabodUrSlod(c)}>
      <h1>{admin.valmynd.vefmyndir}</h1>
      <form class="form" method="post" action="/admin/vefmyndir">
        {vefmyndaRaufar.map((r) => (
          <Myndreitur
            nafn={r.lykill}
            merki={r.merki}
            valin={valdar.get(r.lykill) ?? ''}
            myndir={ctx.myndir}
            sjalfgefid={r.sjalfgefid === 'myndband' ? admin.mynd.sjalfgefin : admin.mynd.engin}
          />
        ))}
        <div class="vista-stika">
          <button class="takki" type="submit">{admin.form.vista}</button>
        </div>
      </form>
    </AdminRammi>,
  )
})

adminApp.post('/vefmyndir', async (c) => {
  const form = await c.req.parseBody()
  const db = c.env.DB
  const skipanir = vefmyndaRaufar.map((r) => {
    const id = Number(form[r.lykill])
    return Number.isInteger(id) && id > 0
      ? db.prepare("INSERT INTO vefmyndir (lykill, mynd_id, updated_at) SELECT ?, id, strftime('%Y-%m-%dT%H:%M:%SZ','now') FROM myndir WHERE id = ? ON CONFLICT(lykill) DO UPDATE SET mynd_id = excluded.mynd_id, updated_at = excluded.updated_at").bind(r.lykill, id)
      : db.prepare('DELETE FROM vefmyndir WHERE lykill = ?').bind(r.lykill)
  })
  await db.batch(skipanir)
  return c.redirect('/admin/vefmyndir?s=vistad', 303)
})

// --- Myndasafn --------------------------------------------------------------

adminApp.get('/myndasafn', async (c) => {
  const { myndir } = await samhengi(c.env.DB)
  return c.html(
    <AdminRammi titill={admin.valmynd.myndasafn} virk="myndasafn" skilabod={skilabodUrSlod(c)}>
      <h1>{admin.valmynd.myndasafn}</h1>
      <Myndreitur nafn="ny_mynd" merki={admin.mynd.ny} valin="" myndir={[]} anVals />
      {myndir.length === 0 ? (
        <p class="aukatexti">{admin.mynd.engarMyndir}</p>
      ) : (
        <div class="myndasafn">
          {myndir.map((m) => (
            <figure>
              <img src={myndSlod(m.r2_key_litil ?? m.r2_key)} alt={m.alt} loading="lazy" />
              <form class="form" method="post" action={`/admin/myndasafn/${m.id}`}>
                <div class="reitur">
                  <label for={`alt-${m.id}`} class="smatt">{`#${m.id} · ${admin.mynd.alt}`}</label>
                  <input type="text" id={`alt-${m.id}`} name="alt" value={m.alt} maxlength={300} required />
                </div>
                <button class="takki auka" type="submit">{admin.form.vista}</button>
              </form>
              <form method="post" action={`/admin/myndasafn/${m.id}/eyda`} data-stadfesta={admin.mynd.eydaSpurning}>
                <button class="takki haetta" type="submit">{admin.form.eyda}</button>
              </form>
            </figure>
          ))}
        </div>
      )}
    </AdminRammi>,
  )
})

adminApp.post('/myndasafn/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const form = await c.req.parseBody()
  const alt = typeof form.alt === 'string' ? form.alt.trim().slice(0, 300) : ''
  if (Number.isInteger(id) && alt) await c.env.DB.prepare('UPDATE myndir SET alt = ? WHERE id = ?').bind(alt, id).run()
  return c.redirect('/admin/myndasafn?s=vistad', 303)
})

adminApp.post('/myndasafn/:id/eyda', async (c) => {
  const id = Number(c.req.param('id'))
  if (Number.isInteger(id)) await eydaMynd(c.env, id)
  return c.redirect('/admin/myndasafn?s=eytt', 303)
})

// --- Efni: greinar, tegundir, uppskriftir, dagbók, spil ----------------------

adminApp.get('/:gerd', async (c) => {
  const g = finnaGerd(c.req.param('gerd'))
  if (!g) return c.notFound()
  const r = await c.env.DB.prepare(`SELECT id, ${g.titill} AS titill, stada FROM ${g.tafla} ORDER BY ${g.rodun}`).all<{ id: number; titill: string; stada: string }>()
  return c.html(
    <AdminRammi titill={admin.gerdir[g.lykill].fleirtala} virk={g.lykill} skilabod={skilabodUrSlod(c)}>
      <h1>{admin.gerdir[g.lykill].fleirtala}</h1>
      <p>
        <a class="takki" href={`/admin/${g.lykill}/ny`}>{admin.yfirlit.nytt(admin.gerdir[g.lykill].eintala)}</a>
      </p>
      <Rodalisti g={g} radir={r.results} />
    </AdminRammi>,
  )
})

function EfnisForm(props: {
  g: Efnisgerd
  id: number | null
  gildi: Record<string, unknown>
  tegundir: string[]
  nytjar: string[]
  villur: Record<string, string>
  ctx: FormSamhengi
  skilabod?: string
}) {
  const { g, id, ctx } = props
  const heiti = admin.gerdir[g.lykill]
  const opinber = id && props.gildi.stada === 'birt' ? g.opinberSlod?.(props.gildi) : null
  const action = id ? `/admin/${g.lykill}/${id}` : `/admin/${g.lykill}/ny`
  return (
    <AdminRammi
      titill={id ? heiti.eintala : heiti.ny}
      virk={g.lykill}
      skilabod={props.skilabod}
      villa={Object.keys(props.villur).length ? admin.form.villur : undefined}
    >
      <p>
        <a class="tengill vidmot" href={`/admin/${g.lykill}`}>{`← ${heiti.fleirtala}`}</a>
      </p>
      <h1>{id ? String(props.gildi[g.titill] ?? heiti.eintala) : heiti.ny}</h1>
      {opinber && (
        <p>
          <a class="tengill vidmot" href={opinber}>{admin.form.skodaASidu}</a>
        </p>
      )}
      <form class="form" method="post" action={action}>
        {g.reitir.map((r) => (
          <Reitur reitur={r} gildi={props.gildi[r.nafn]} villa={props.villur[r.nafn]} ctx={ctx} />
        ))}
        {g.nytjar && <Gatreitir nafn="nytjar" merki={admin.reitir.nytjar} kostir={Object.entries(valkostir.nytjar)} valdir={props.nytjar} />}
        {g.tegundaTengsl && ctx.tegundir.length > 0 && (
          <Gatreitir nafn="tegundir" merki={admin.reitir.tegundir} kostir={ctx.tegundir.map((t) => [String(t.id), t.heiti])} valdir={props.tegundir} />
        )}
        <div class="vista-stika">
          <button class="takki" type="submit">{admin.form.vista}</button>
          <a class="takki auka" href={`/admin/${g.lykill}`}>{admin.form.haettaVid}</a>
        </div>
      </form>
      {id && (
        <form method="post" action={`/admin/${g.lykill}/${id}/eyda`} data-stadfesta={admin.form.eydaSpurning}>
          <button class="takki haetta" type="submit">{admin.form.eyda}</button>
        </form>
      )}
    </AdminRammi>
  )
}

adminApp.get('/:gerd/ny', async (c) => {
  const g = finnaGerd(c.req.param('gerd'))
  if (!g) return c.notFound()
  const gildi: Record<string, unknown> = {}
  for (const r of g.reitir) if (r.sjalfgefid) gildi[r.nafn] = r.sjalfgefid()
  // Staður man síðasta gildi (SPEC: „+ Dagbók“ á 30 sekúndum).
  if (g.lykill === 'dagbok') {
    const s = await c.env.DB.prepare("SELECT stadur FROM dagbok WHERE stadur IS NOT NULL AND stadur != '' ORDER BY id DESC LIMIT 1").first<{ stadur: string }>()
    if (s) gildi.stadur = s.stadur
  }
  return c.html(<EfnisForm g={g} id={null} gildi={gildi} tegundir={[]} nytjar={[]} villur={{}} ctx={await samhengi(c.env.DB)} />)
})

adminApp.get('/:gerd/:id{[0-9]+}', async (c) => {
  const g = finnaGerd(c.req.param('gerd'))
  if (!g) return c.notFound()
  const id = Number(c.req.param('id'))
  const db = c.env.DB
  const rod = await saekjaRod(db, g, id)
  if (!rod) return c.notFound()
  const [tengsl, ctx] = await Promise.all([saekjaTengsl(db, g, id), samhengi(db)])
  return c.html(
    <EfnisForm g={g} id={id} gildi={rod} tegundir={tengsl.tegundir.map(String)} nytjar={tengsl.nytjar} villur={{}} ctx={ctx} skilabod={skilabodUrSlod(c)} />,
  )
})

async function vistaEfni(c: Context<AppEnv>, g: Efnisgerd, id: number | null) {
  const db = c.env.DB
  const form = (await c.req.parseBody({ all: true })) as Formgogn
  const n = stadfesta(g, form)
  const endurbirta = async (villur: Record<string, string>) => {
    const listi = (k: string) => {
      const v = form[k]
      return v === undefined ? [] : Array.isArray(v) ? v : [v]
    }
    return c.html(
      <EfnisForm g={g} id={id} gildi={form} tegundir={listi('tegundir')} nytjar={listi('nytjar')} villur={villur} ctx={await samhengi(db)} />,
      400,
    )
  }
  if (!n.ok) return endurbirta(n.villur)

  if ('slug' in n.gildi && n.gildi.slug) {
    const sleginnInn = typeof form.slug === 'string' && form.slug.trim() !== ''
    let slug = String(n.gildi.slug)
    if (!(await slugLaust(db, g, slug, id))) {
      if (sleginnInn) return endurbirta({ slug: 'slugTekid' })
      // Sjálfvirk slóð: bæta við -2, -3 … þar til hún er laus.
      let i = 2
      while (!(await slugLaust(db, g, `${slug}-${i}`, id))) i++
      slug = `${slug}-${i}`
    }
    n.gildi.slug = slug
  } else if (g.slugUr) {
    return endurbirta({ [g.slugUr]: 'skylda' })
  }

  const nyttId = await vista(db, g, id, n)
  return c.redirect(`/admin/${g.lykill}/${nyttId}?s=vistad`, 303)
}

adminApp.post('/:gerd/ny', async (c) => {
  const g = finnaGerd(c.req.param('gerd'))
  if (!g) return c.notFound()
  return vistaEfni(c, g, null)
})

adminApp.post('/:gerd/:id{[0-9]+}', async (c) => {
  const g = finnaGerd(c.req.param('gerd'))
  if (!g) return c.notFound()
  const id = Number(c.req.param('id'))
  if (!(await saekjaRod(c.env.DB, g, id))) return c.notFound()
  return vistaEfni(c, g, id)
})

adminApp.post('/:gerd/:id{[0-9]+}/eyda', async (c) => {
  const g = finnaGerd(c.req.param('gerd'))
  if (!g) return c.notFound()
  const id = Number(c.req.param('id'))
  if (!(await eyda(c.env.DB, g, id))) {
    if (!(await saekjaRod(c.env.DB, g, id))) return c.notFound()
    return c.html(
      <AdminRammi titill={admin.gerdir[g.lykill].eintala} virk={g.lykill} villa={admin.form.ekkiHaegtAdEyda}>
        <p>
          <a class="takki auka" href={`/admin/${g.lykill}/${id}`}>{admin.form.tilBaka}</a>
        </p>
      </AdminRammi>,
      409,
    )
  }
  return c.redirect(`/admin/${g.lykill}?s=eytt`, 303)
})
