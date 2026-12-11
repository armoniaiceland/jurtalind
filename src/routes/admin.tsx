import { Hono, type Context } from 'hono'
import type { AppEnv } from '../env'
import { admin, breytanlegirTextar, eiginleikaSvid, manudir, tinsluhlutar, valkostir, vefmyndaRaufar } from '../i18n/is'
import { eyda, finnaGerd, efnisgerdir, saekjaRod, saekjaTengsl, slugLaust, stadfesta, tinsluReitur, vista, type Efnisgerd, type Formgogn } from '../lib/efni'
import { myndSlod, type Mynd } from '../lib/vefur'
import { HLUTAR } from '../lib/tinsla'
import { aetlun, framkvaema, heitiNytja, MEST_BAETI, type Aetlun, type Hofnun } from '../lib/innflutningur'
import { krefjastInnskraningar } from '../middleware/auth'
import { AdminRammi, Gatreitir, Myndreitur, Reitur, type FormSamhengi } from '../views/admin'
import { eydaMynd } from './api'
import { adminSamskipti, fjoldiIBid } from './admin-samskipti'
import { adminTimabokanir, fjoldiNyrraBokana } from './admin-timabokanir'
import { adminPostlisti } from './admin-postlisti'

export const adminApp = new Hono<AppEnv>()

// --- Allt krefst innskráningar (Cloudflare Access, sjá middleware/auth.ts) -----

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
  const bidur = fjoldiIBid(db)
  const bokanir = fjoldiNyrraBokana(db)
  const listar = await Promise.all(
    Object.values(efnisgerdir).map(async (g) => {
      const r = await db.prepare(`SELECT id, ${g.titill} AS titill, stada FROM ${g.tafla} ORDER BY ${g.rodun} LIMIT 8`).all<{ id: number; titill: string; stada: string }>()
      return { g, radir: r.results }
    }),
  )
  return c.html(
    <AdminRammi titill={admin.valmynd.yfirlit} virk="yfirlit" skilabod={skilabodUrSlod(c)}>
      {(await bidur) > 0 && (
        <p class="skilabod" role="status">
          <a class="tengill" href="/admin/innsendingar">{`${admin.samskipti.bida(await bidur)} →`}</a>
        </p>
      )}
      {(await bokanir) > 0 && (
        <p class="skilabod" role="status">
          <a class="tengill" href="/admin/timabokanir">{`${admin.timabokanir.nyjar(await bokanir)} →`}</a>
        </p>
      )}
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
                  // Reiturinn sýnir núverandi texta, eigin eða sjálfgefinn, svo hægt sé að breyta honum.
                  const v = gildi.get(t.lykill) ?? t.sjalfgefid
                  const marglina = 'langur' in t || 'md' in t
                  return (
                    <div class="reitur">
                      <label for={id}>{t.merki}</label>
                      {marglina ? (
                        <textarea id={id} name={t.lykill} class={'md' in t ? 'md' : undefined}>{v}</textarea>
                      ) : (
                        <input type="text" id={id} name={t.lykill} value={v} maxlength={300} />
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
    let gildi = typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, 20_000) : ''
    // Óbreyttur sjálfgefinn texti er ekki vistaður, svo síðari lagfæringar á honum skili sér.
    if (gildi === t.sjalfgefid.trim()) gildi = ''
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
            sjalfgefid={r.sjalfgefid === 'myndband' ? admin.mynd.sjalfgefin : r.sjalfgefid === 'gudny' ? admin.mynd.sjalfgefinUm : r.sjalfgefid === 'bakhlid' ? admin.mynd.sjalfgefinBakhlid : admin.mynd.engin}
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
                {(
                  [
                    ['hofundur', admin.mynd.hofundur],
                    ['leyfi', admin.mynd.leyfi],
                    ['leyfi_slod', admin.mynd.leyfiSlod],
                    ['heimild_slod', admin.mynd.heimildSlod],
                  ] as const
                ).map(([k, merki]) => (
                  <div class="reitur">
                    <label for={`${k}-${m.id}`} class="smatt">{merki}</label>
                    <input type="text" id={`${k}-${m.id}`} name={k} value={m[k] ?? ''} maxlength={500} />
                  </div>
                ))}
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
  const texti = (k: string, n = 500) => (typeof form[k] === 'string' ? (form[k] as string).trim().slice(0, n) : '') || null
  const slod = (k: string) => {
    const v = texti(k)
    return v && /^https:\/\//.test(v) ? v : null
  }
  const alt = texti('alt', 300)
  if (Number.isInteger(id) && alt) {
    await c.env.DB.prepare('UPDATE myndir SET alt = ?, hofundur = ?, leyfi = ?, leyfi_slod = ?, heimild_slod = ? WHERE id = ?')
      .bind(alt, texti('hofundur', 200), texti('leyfi', 100), slod('leyfi_slod'), slod('heimild_slod'), id)
      .run()
  }
  return c.redirect('/admin/myndasafn?s=vistad', 303)
})

adminApp.post('/myndasafn/:id/eyda', async (c) => {
  const id = Number(c.req.param('id'))
  if (Number.isInteger(id)) await eydaMynd(c.env, id)
  return c.redirect('/admin/myndasafn?s=eytt', 303)
})

// --- Innflutningur tegundaskrár úr CSV (SPEC.md, 6b) ------------------------

const inn = admin.innflutningur
const SYNIDAEMI =
  'Heiti;Latneskt heiti;Önnur heiti;Ætt;Ríki;Nytjar;Stutt lýsing\r\n' +
  'Blóðberg;Thymus praecox subsp. arcticus;Brúðberg;Varablómaætt (Lamiaceae);jurt;te, krydd;Lágvaxinn ilmandi smárunni á melum og í mólendi.\r\n' +
  'Lerkisveppur;Suillus grevillei;;Pípusveppaætt (Suillaceae);sveppur;matur;Vex með lerki.\r\n'

function astaeda(h: Hofnun): string {
  switch (h.tegund) {
    case 'heitiVantar':
      return inn.astaedur.heitiVantar
    case 'ogiltRiki':
      return inn.astaedur.ogiltRiki(h.gildi)
    case 'othekktarNytjar':
      return inn.astaedur.othekktarNytjar(h.gildi.join(', '))
    case 'ofLangt':
      return inn.astaedur.ofLangt(admin.reitir[h.dalkur])
    case 'tvitekid':
      return inn.astaedur.tvitekid(h.lina)
    case 'slodTekin':
      return inn.astaedur.slodTekin(h.slod)
  }
}

function Innflutningsform(props: { villa?: string; texti?: string }) {
  return (
    <AdminRammi titill={inn.titill} virk="tegundir" villa={props.villa}>
      <p>
        <a class="tengill vidmot" href="/admin/tegundir">{`← ${admin.gerdir.tegundir.fleirtala}`}</a>
      </p>
      <h1>{inn.titill}</h1>
      <div class="innflutningur-hjalp">
        <p>{inn.inngangur}</p>
        <p>{inn.dalkar}</p>
        <p>{inn.nytjarHjalp(Object.values(valkostir.nytjar).join(', '))}</p>
        <p>{inn.tomirReitir}</p>
        <p>
          <a class="tengill vidmot" href="/admin/tegundir/innflutningur/synidaemi.csv" download>{inn.synidaemi}</a>
        </p>
      </div>
      <form class="form" method="post" action="/admin/tegundir/innflutningur" enctype="multipart/form-data">
        <div class="reitur">
          <label for="r-skra">{inn.skra}</label>
          <input id="r-skra" type="file" name="skra" accept=".csv,.tsv,.txt,text/csv,text/plain" />
        </div>
        <div class="reitur">
          <label for="r-texti">{inn.eda}</label>
          <textarea id="r-texti" name="texti" class="md" spellcheck={false}>{props.texti ?? ''}</textarea>
        </div>
        <div class="vista-stika">
          <button class="takki" type="submit">{inn.forskoda}</button>
        </div>
      </form>
    </AdminRammi>
  )
}

function Yfirlit(props: { a: Aetlun; texti: string }) {
  const { a } = props
  const merki = (d: string) => admin.reitir[d as keyof typeof admin.reitir] ?? d
  return (
    <AdminRammi titill={inn.yfirlit} virk="tegundir">
      <p>
        <a class="tengill vidmot" href="/admin/tegundir/innflutningur">{`← ${inn.byrjaAftur}`}</a>
      </p>
      <h1>{inn.yfirlit}</h1>
      {a.hunsadirDalkar.length > 0 && <p class="skilabod villa">{inn.hunsadir(a.hunsadirDalkar.join(', '))}</p>}
      <ul class="innflutningur-tolur">
        <li>{inn.nyjar(a.nyjar.length)}</li>
        <li>{inn.breyttar(a.breyttar.length)}</li>
        <li>{inn.obreyttar(a.obreyttar)}</li>
        <li>{inn.hafnadar(a.hafnadar.length)}</li>
      </ul>
      {a.nyjar.length + a.breyttar.length > 0 ? (
        <form method="post" action="/admin/tegundir/innflutningur/vista">
          <input type="hidden" name="texti" value={props.texti} />
          <button class="takki" type="submit">{inn.vista(a.nyjar.length, a.breyttar.length)}</button>
        </form>
      ) : (
        <p class="aukatexti">{inn.ekkertAdVista}</p>
      )}
      {a.hafnadar.length > 0 && (
        <section>
          <h2>{inn.hafnadar(a.hafnadar.length)}</h2>
          <ul class="innflutningur-listi">
            {a.hafnadar.map((h) => (
              <li>
                <span class="innflutningur-lina">{inn.lina(h.lina)}</span> <strong>{h.heiti || inn.tomt}</strong>
                <span class="innflutningur-astaeda">{astaeda(h.astaeda)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {a.nyjar.length > 0 && (
        <section>
          <h2>{inn.nyjar(a.nyjar.length)}</h2>
          <ul class="innflutningur-listi">
            {a.nyjar.map((n) => (
              <li>
                <span class="innflutningur-lina">{inn.lina(n.lina)}</span> <strong>{n.gildi.heiti}</strong>
                {n.gildi.latneskt_heiti && <em> {n.gildi.latneskt_heiti}</em>}
                {n.gildi.nytjar?.length ? <span class="innflutningur-astaeda">{`${admin.reitir.nytjar}: ${heitiNytja(n.gildi.nytjar)}`}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      )}
      {a.breyttar.length > 0 && (
        <section>
          <h2>{inn.breyttar(a.breyttar.length)}</h2>
          <ul class="innflutningur-listi">
            {a.breyttar.map((b) => (
              <li>
                <span class="innflutningur-lina">{inn.lina(b.lina)}</span>{' '}
                <a class="tengill" href={`/admin/tegundir/${b.id}`}>{b.heiti}</a>
                <dl class="innflutningur-breytingar">
                  {b.breytingar.map((x) => (
                    <>
                      <dt>{merki(x.dalkur)}</dt>
                      <dd>
                        <del>{x.gamalt || inn.tomt}</del> → <ins>{x.nytt}</ins>
                      </dd>
                    </>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AdminRammi>
  )
}

/** CSV-textinn úr skránni eða textareitnum; `null` ef skráin er yfir hámarki. */
async function lesaInnflutningstexta(c: Context<AppEnv>): Promise<string | null> {
  const form = await c.req.parseBody()
  const skra = form.skra
  if (skra instanceof File && skra.size > 0) return skra.size > MEST_BAETI ? null : await skra.text()
  return typeof form.texti === 'string' ? form.texti : ''
}

// --- Frá lesendum (SPEC.md, 6h) ---------------------------------------------

adminApp.route('/innsendingar', adminSamskipti)
adminApp.route('/timabokanir', adminTimabokanir)
adminApp.route('/postlisti', adminPostlisti)

adminApp.get('/tegundir/innflutningur', (c) => c.html(<Innflutningsform />))

adminApp.get('/tegundir/innflutningur/synidaemi.csv', (c) => {
  c.header('Content-Type', 'text/csv; charset=utf-8')
  c.header('Content-Disposition', 'attachment; filename="tegundaskra-synidaemi.csv"')
  return c.body('\uFEFF' + SYNIDAEMI)
})

adminApp.post('/tegundir/innflutningur', async (c) => {
  const texti = await lesaInnflutningstexta(c)
  if (texti === null) return c.html(<Innflutningsform villa={inn.villur.ofStort} />, 400)
  const a = await aetlun(c.env.DB, texti)
  if ('villa' in a) return c.html(<Innflutningsform villa={inn.villur[a.villa]} texti={a.villa === 'ofStort' ? '' : texti} />, 400)
  return c.html(<Yfirlit a={a} texti={texti} />)
})

adminApp.post('/tegundir/innflutningur/vista', async (c) => {
  const texti = await lesaInnflutningstexta(c)
  if (texti === null) return c.html(<Innflutningsform villa={inn.villur.ofStort} />, 400)
  // Áætlunin er reiknuð aftur á vistunartíma; yfirlitið sjálft er aldrei tekið trúanlegt.
  const a = await aetlun(c.env.DB, texti)
  if ('villa' in a) return c.html(<Innflutningsform villa={inn.villur[a.villa]} />, 400)
  const { nyjar, breyttar } = await framkvaema(c.env.DB, a)
  return c.html(
    <AdminRammi titill={inn.titill} virk="tegundir" skilabod={inn.vistad(nyjar, breyttar)}>
      <p>
        <a class="takki" href="/admin/tegundir">{admin.gerdir.tegundir.fleirtala}</a>{' '}
        <a class="takki auka" href="/admin/tegundir/innflutningur">{inn.byrjaAftur}</a>
      </p>
    </AdminRammi>,
  )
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
        {g.lykill === 'tegundir' && (
          <>
            {' '}
            <a class="takki auka" href="/admin/tegundir/innflutningur">{admin.innflutningur.tengill}</a>
          </>
        )}
      </p>
      <Rodalisti g={g} radir={r.results} />
    </AdminRammi>,
  )
})

/** Tínslutími eftir hlutum (SPEC 6g): frá- og til-mánuður og athugasemd fyrir hvern hluta. */
function TinsluReitir(props: { gildi: Record<string, unknown>; villa: boolean }) {
  const skrad = HLUTAR.filter((h) => props.gildi[tinsluReitur(h, 'fra')])
  const R = admin.reitir
  const manadarval = (nafn: string, merki: string) => {
    const gildi = String(props.gildi[nafn] ?? '')
    return (
      <label>
        <span class="smatt">{merki}</span>
        <select name={nafn}>
          <option value="">–</option>
          {manudir.map((m, i) => (
            <option value={String(i + 1)} selected={gildi === String(i + 1)}>{m}</option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <details class="eiginleikar-admin tinsla-admin" open={skrad.length > 0 || props.villa}>
      <summary class="vidmot">{`${R.tinslaHlutar} (${skrad.length})`}</summary>
      <p class="hjalp">{R.tinslaHlutarHjalp}</p>
      {props.villa && <p class="villa" role="alert">{R.tinslaVilla}</p>}
      {HLUTAR.map((h) => (
        <fieldset class="tinsla-hluti">
          <legend>{tinsluhlutar[h]}</legend>
          {manadarval(tinsluReitur(h, 'fra'), R.tinslaFra)}
          {manadarval(tinsluReitur(h, 'til'), R.tinslaTil)}
          <label class="tinsla-ath">
            <span class="smatt">{R.tinslaAth}</span>
            <input type="text" name={tinsluReitur(h, 'ath')} maxlength={200} value={String(props.gildi[tinsluReitur(h, 'ath')] ?? '')} />
          </label>
        </fieldset>
      ))}
    </details>
  )
}

function EfnisForm(props: {
  g: Efnisgerd
  id: number | null
  gildi: Record<string, unknown>
  tegundir: string[]
  nytjar: string[]
  eiginleikar: string[]
  /** Reitir tínsluhluta, sjá tinsluReitur í src/lib/efni.ts. */
  tinsla: Record<string, unknown>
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
        {g.eiginleikar && (
          <details class="eiginleikar-admin" open={props.eiginleikar.length > 0}>
            <summary class="vidmot">{`${admin.reitir.eiginleikar} (${props.eiginleikar.length})`}</summary>
            <p class="hjalp">{admin.reitir.eiginleikarHjalp}</p>
            {Object.entries(eiginleikaSvid).map(([svid, s]) => (
              <Gatreitir
                nafn="eiginleikar"
                merki={s.riki === 'sveppur' ? `${s.merki} (${valkostir.riki.sveppur.toLowerCase()})` : s.merki}
                kostir={Object.entries(s.gildi).map(([k, v]) => [`${svid}:${k}`, v])}
                valdir={props.eiginleikar}
              />
            ))}
          </details>
        )}
        {g.tinsla && <TinsluReitir gildi={props.tinsla} villa={!!props.villur.tinsla} />}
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
  return c.html(<EfnisForm g={g} id={null} gildi={gildi} tegundir={[]} nytjar={[]} eiginleikar={[]} tinsla={{}} villur={{}} ctx={await samhengi(c.env.DB)} />)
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
    <EfnisForm g={g} id={id} gildi={rod} tegundir={tengsl.tegundir.map(String)} nytjar={tengsl.nytjar} eiginleikar={tengsl.eiginleikar} tinsla={tengsl.tinsla} villur={{}} ctx={ctx} skilabod={skilabodUrSlod(c)} />,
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
      <EfnisForm g={g} id={id} gildi={form} tegundir={listi('tegundir')} nytjar={listi('nytjar')} eiginleikar={listi('eiginleikar')} tinsla={form} villur={villur} ctx={await samhengi(db)} />,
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
