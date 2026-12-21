import { Kynningar } from '../views/deila'
import { jurtabokarVerkfaeri, leikjaVerkfaeri, thatttakaVerkfaeri, Verkfaerispjold } from '../views/verkfaeri'
import { Hono, type Context } from 'hono'
import type { Child } from 'hono/jsx'
import type { AppEnv } from '../env'
import { enska, tungumal, manudir, manudirStutt, tinsluhlutar, sjalfgefidMyndband, sjalfgefinBakhlid, sjalfgefinUmMynd, valkostir, vefur, type VefmyndaLykill } from '../i18n'
import { erThyttSpil, thyda, thydaEfni, thydaEfnislista, thydaEina, thydaSpil } from '../lib/thydingar'
import { escape } from '../lib/markdown'
import { baekur, gamlarBaekur, bokaleitarord, bokaleitartexti, finnaBok, leitaIBokum, saekjaBokarsidu, saekjaBokartexta, type Bok, type BokSlug } from '../lib/baekur'
import { hreinnTexti, leita, merkja, MEST_LEITARORD, type Hluti, type Skjal } from '../lib/leit'
import { myndSlod, saekjaTexta, saekjaVefmyndir, type Mynd, type Textar } from '../lib/vefur'
import { algild, linurUrMd, textiUrMd, VEFUR } from '../lib/seo'
import { islenskRod } from '../lib/texti'
import { opidFyrirInnsendingum } from '../lib/samskipti'
import { LesendurJurtar, saekjaAthugasemdir, saekjaLesendurJurtar } from './samskipti'
import { Athugasemdir, TaktuThatt } from '../views/samskipti'
import { saekjaFundi } from './kort'
import { birtarSidur } from './sidur'
import { Fyrirvari, NotkunFaersla, notkunTegundar } from './notkun'
import { Manadarkafli, TinsluRaema, type TinsluJurt } from '../views/dagatal'
import { Raektunarkafli } from '../views/raektun'
import { Skraningarform } from '../views/postlisti'
import { manudirIBilum, saekjaTinslu } from '../lib/tinsla'
import { spurtUmTegund } from '../lib/spurt'
import { Adalmynd, Md, MyndTag, MyndTilvisun, Rammi } from '../views/vefur'
import { Utbreidslukort } from '../views/kort'
import { FRIDADAR_AEDPLONTUR } from '../data/fridadar-plontur'

export const opinbert = new Hono<AppEnv>()

opinbert.use('*', async (c, next) => {
  await next()
  if (!c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'public, max-age=60')
})

type Rod = Record<string, any>

/** Sækir myndir eftir id í einni fyrirspurn. */
export async function myndirEftirId(db: D1Database, ids: (number | null | undefined)[]): Promise<Map<number, Mynd>> {
  const hrein = [...new Set(ids.filter((i): i is number => typeof i === 'number'))]
  if (!hrein.length) return new Map()
  // D1 leyfir mest 100 breytur í fyrirspurn, svo myndirnar eru sóttar í skömmtum.
  const skammtar: number[][] = []
  for (let i = 0; i < hrein.length; i += 90) skammtar.push(hrein.slice(i, i + 90))
  const svor = await Promise.all(
    skammtar.map((s) => db.prepare(`SELECT * FROM myndir WHERE id IN (${s.map(() => '?').join(',')})`).bind(...s).all<Mynd>()),
  )
  return new Map(svor.flatMap((r) => r.results).map((m) => [m.id, m]))
}

export function ekkiFundid(c: Context<AppEnv>, t: Textar) {
  c.status(404)
  c.header('Cache-Control', 'no-store')
  return c.html(
    <Rammi titill={vefur.fannstEkki} t={t} villusida>
      <section class="efnishaus">
        <div class="innri">
          <h1>{vefur.fannstEkki}</h1>
          <p class="inngangur">{vefur.fannstEkkiTexti}</p>
          <p>
            <a class="takki" href="/">{vefur.aForsidu}</a>
          </p>
        </div>
      </section>
    </Rammi>,
  )
}

/** Annar helmingur hetjunnar: valin mynd, eða gegnsær (þá sést sameiginlega myndbandið undir). */
function Flotur(props: { mynd: Mynd | undefined; hlid: 'vinstri' | 'haegri' }) {
  return <div class={`hlid ${props.hlid}${props.mynd ? ' med-mynd' : ''}`}>{props.mynd && <MyndTag mynd={props.mynd} lazy={false} />}</div>
}

/** Eitt sameiginlegt myndband undir báðum helmingum, ef annar hvor þeirra hefur enga mynd. */
function Myndband() {
  const v = sjalfgefidMyndband
  return (
    <div class="bakgrunnur">
      <img src={v.poster} alt={v.alt} />
      <video class="myndband" autoplay muted loop playsinline poster={v.poster} aria-hidden="true">
        <source src={v.mp4} type="video/mp4" />
        <source src={v.webm} type="video/webm" />
      </video>
    </div>
  )
}

// --- Forsíða ----------------------------------------------------------------

opinbert.get('/', async (c) => {
  const db = c.env.DB
  const [t, vm, greinar, tegundir, spilFjoldi, svar, upplysingasidur, tinslubil, minningar, fundir] = await Promise.all([
    saekjaTexta(db),
    saekjaVefmyndir(db),
    db.prepare("SELECT id, slug, titill, flokkur, inngangur_md, forsidumynd_id FROM greinar WHERE stada = 'birt' ORDER BY birt_at DESC").all<Rod>().then((r) => ({ results: thydaEfnislista('greinar', r.results).slice(0, 3) })),
    db.prepare("SELECT id, slug, heiti, latneskt_heiti, tinsla_fra, tinsla_til, forsidumynd_id, sida FROM tegundir WHERE stada = 'birt' ORDER BY heiti").all<Rod>(),
    slembispil(db, 1).then((x) => ({ n: x.length })),
    db
      .prepare("SELECT id, nafn, spurning, svar_md, birt_at FROM spurningar WHERE stada = 'birt' AND svar_md IS NOT NULL ORDER BY birt_at DESC LIMIT 1")
      .first<{ id: number; nafn: string | null; spurning: string; svar_md: string; birt_at: string }>(),
    birtarSidur(db),
    saekjaTinslu(db),
    db
      .prepare(
        `SELECT i.id, i.nafn, i.byggdarlag, i.texti, i.created_at, t.slug, t.heiti
         FROM innsendingar i LEFT JOIN tegundir t ON t.id = i.tegund_id AND t.stada = 'birt'
         WHERE i.tegund = 'minning' AND i.stada = 'birt' AND i.texti IS NOT NULL ORDER BY i.created_at DESC LIMIT 2`,
      )
      .all<{ id: number; nafn: string | null; byggdarlag: string | null; texti: string | null; created_at: string; slug: string | null; heiti: string | null }>(),
    saekjaFundi(db, { tegund: '', manudur: null, blomgun: false }),
  ])
  // Mynd í leikjareitnum: ný jurt á hverjum degi, úr jurtum sem hafa mynd.
  const en = enska()
  tegundir.results = thyda(tegundir.results)
  const medMynd = tegundir.results.filter((r) => r.forsidumynd_id && r.sida)
  const leikjurt = medMynd.length ? medMynd[Math.floor(Date.now() / 86400_000) % medMynd.length] : undefined
  const leikmynd = leikjurt ? (await myndirEftirId(db, [leikjurt.forsidumynd_id as number])).get(leikjurt.forsidumynd_id as number) : undefined
  const fundareitir = new Map<string, number>()
  for (const f of fundir) if (f.reitur) fundareitir.set(f.reitur, (fundareitir.get(f.reitur) ?? 0) + 1)
  const tinsluJurtir: TinsluJurt[] = tegundir.results
    .map((r) => ({
      slug: String(r.slug),
      heiti: String(r.heiti),
      latneskt_heiti: (r.latneskt_heiti as string | null) ?? null,
      bil: tinslubil.filter((b) => b.tegund_id === r.id),
    }))
    .filter((j) => j.bil.length > 0)
  const myndir = await myndirEftirId(db, [
    ...greinar.results.map((r) => r.forsidumynd_id),
  ])
  const bordi = tegundir.results.filter((r) => r.sida).slice(0, 12)
  // Smellt á mánuð í mánaðaröðinni: kaflinn sýnir þann mánuð (án JavaScript).
  const qm = Number(c.req.query('manudur'))
  const valinnManudur = Number.isInteger(qm) && qm >= 1 && qm <= 12 ? qm : undefined

  return c.html(
    <Rammi
      t={t}
      virk="forsida"
      lysing={t('forsida.inngangur')}
      gogn={{
        '@type': 'WebSite',
        name: vefur.nafn,
        url: VEFUR,
        inLanguage: tungumal(),
        description: t('forsida.inngangur'),
        publisher: { '@type': 'Organization', name: 'Armonia ehf.', url: 'https://armonia.is' },
        potentialAction: { '@type': 'SearchAction', target: `${VEFUR}/leit?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
      }}
    >
      <section class="hetja">
        {(!vm.get('forsida.vinstri' as VefmyndaLykill) || !vm.get('forsida.haegri' as VefmyndaLykill)) && <Myndband />}
        <Flotur mynd={vm.get('forsida.vinstri' as VefmyndaLykill)} hlid="vinstri" />
        <Flotur mynd={vm.get('forsida.haegri' as VefmyndaLykill)} hlid="haegri" />
        <h1 class="titill">
          <span class="a">{t('forsida.titill_a')}</span> <span class="b">{t('forsida.titill_b')}</span>
        </h1>
      </section>
      <div class="hetja-stika">
        <div class="innri">
          <p class="inngangur">{t('forsida.inngangur')}</p>
          <a class="takki" href="/jurtir">{t('forsida.hnappur')}</a>
        </div>
      </div>
      {bordi.length > 0 && (
        <nav class="bordi" aria-label={vefur.sidur.jurtir}>
          <div class="renna">
            {[0, 1].map((afrit) =>
              bordi.map((r) => (
                <a href={`/jurtir/${r.slug}`} aria-hidden={afrit ? 'true' : undefined} tabindex={afrit ? -1 : undefined}>
                  {r.heiti} {r.latneskt_heiti && <i>{r.latneskt_heiti}</i>}
                </a>
              )),
            )}
          </div>
        </nav>
      )}

      <section class="flotur renna-inn">
        <div class="innri kafli">
          <div>
            <p class="midi">§ I — {vefur.sidur.jurtir}</p>
            <h2>{t('forsida.jurtabok_titill')}</h2>
            <p class="inngangur">{t('forsida.jurtabok_texti')}</p>
            <p class="vidmot"><a class="tengill" href="/jurtir">{`${vefur.verkfaeri.opnaJurtabokina} →`}</a></p>
          </div>
          <Verkfaerispjold merki={vefur.verkfaeri.jurtabokVerkfaeri} atridi={en ? ['greina', 'skra', 'dagatal', 'leikur'] : jurtabokarVerkfaeri} />
        </div>
      </section>

      {(!en || greinar.results.length > 0) && <section class="flotur renna-inn">
        <div class="innri kafli">
          <div>
            <p class="midi">§ II — {vefur.sidur.efni}</p>
            <h2>{t('forsida.greinar_titill')}</h2>
          </div>
          <div>
            {greinar.results.length === 0 ? (
              <p class="aukatexti">{vefur.ekkertEnn}</p>
            ) : (
              <div class="spjold">
                {greinar.results.map((g) => (
                  <a class="spjald" href={`/greinar/${g.slug}`}>
                    <div class="mynd">
                      <MyndTag mynd={myndir.get(g.forsidumynd_id)} litil />
                    </div>
                    <p class="smatt aukatexti">{valkostir.flokkur[g.flokkur as keyof typeof valkostir.flokkur]}</p>
                    <h3>{g.titill}</h3>
                  </a>
                ))}
              </div>
            )}
            <p>
              <a class="tengill vidmot" href="/greinar">{vefur.allar.greinar}</a>
            </p>
          </div>
        </div>
      </section>}

      <Manadarkafli
        jurtir={tinsluJurtir}
        t={t}
        tinslusida={!en && upplysingasidur.has('tinsla')}
        manudur={valinnManudur}
        slod={(n) => (n === new Date().getMonth() + 1 ? '/#manudur' : `/?manudur=${n}#manudur`)}
      />

      <section class="flotur renna-inn">
        <div class="innri">
          <div class="kafli leikir-haus">
            <div>
              <p class="midi">{`${en && greinar.results.length === 0 ? '§ II' : '§ III'} — ${vefur.valmyndarheiti.grasavis}`}</p>
              <h2>{t('forsida.grasavis_titill')}</h2>
            </div>
            <p class="inngangur">{t('forsida.grasavis_texti')}</p>
          </div>
          <div class="leikjareitir">
            {<article class="leikjareitur spilareitur">
              <p class="leikjareitur-merki vidmot">{vefur.sidur.grasavis}</p>
              <h3>{vefur.grasavis.dragaDagsins}</h3>
              {spilFjoldi?.n ? <Dragaform texti={vefur.forsidaLeikir.draga} stokkur class="drag-stokkur" bakmynd={vm.get('grasavis.bakhlid' as VefmyndaLykill)} /> : <p class="aukatexti">{vefur.grasavis.engin}</p>}
            </article>}
            <article class="leikjareitur leikreitur">
              <p class="leikjareitur-merki vidmot">{vefur.forsidaLeikir.leikur}</p>
              <h3>{vefur.verkfaeri.leikur.titill}</h3>
              <a class="leikur-gata" href="/leikur" tabindex={-1} aria-hidden="true">
                {leikmynd ? <MyndTag mynd={leikmynd} litil /> : null}
                <span class="leikur-gata-spurn">?</span>
              </a>
              <ol class="leikur-gata-stika" aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => <li class={i < 3 ? 'rett' : i === 3 ? 'nu' : undefined} />)}
              </ol>
              <p class="leikjareitur-texti">{vefur.verkfaeri.leikur.lysing}</p>
              <a class="takki" href="/leikur">{vefur.forsidaLeikir.byrja}</a>
            </article>
          </div>
        </div>
      </section>

      {!en && <TaktuThatt merki={`§ IV — ${vefur.taktuThatt.titill}`} titill={t('forsida.thatt_titill')} texti={t('forsida.thatt_texti')} svar={svar} minningar={minningar.results} fundir={{ reitir: fundareitir, fjoldi: fundir.length }} />}

      {!en && <section class="flotur ljost-2 renna-inn">
        <div class="innri kafli">
          <div>
            <p class="midi">§ V — {vefur.sidur.baekur}</p>
            <h2>{t('forsida.baekur_titill')}</h2>
          </div>
          <div>
            <p class="inngangur">{t('forsida.baekur_texti')}</p>
            <div class="forsida-baekur">
              {gamlarBaekur.map((b) => (
                <a class="forsida-bok" href={`/baekur/${b.slug}`}>
                  <img src={b.titilsida.slod.replace(/\.webp$/, '-268.webp')} alt={vefur.baekur.titilsida(vefur.baekur.um[b.slug].titill)} width={268} height={Math.round((b.titilsida.haed * 268) / b.titilsida.breidd)} loading="lazy" />
                  <span class="vidmot">
                    {vefur.baekur.um[b.slug].titill} · {vefur.baekur.um[b.slug].ar}
                  </span>
                </a>
              ))}
            </div>
            <Bokaleit q="" merki={vefur.baekur.leitReitur} />
            <p class="forsida-bokatenglar">
              <a class="tengill vidmot" href="/baekur">{vefur.baekur.allar} →</a>
              <a class="tengill vidmot" href="/baekur?flokkur=fraedirit">{vefur.baekur.flokkar.fraedirit} →</a>
              <a class="tengill vidmot" href="/baekur?flokkur=nyrri">{vefur.baekur.nyrri.titill} →</a>
              <a class="tengill vidmot" href="/baekur?flokkur=vefir">{vefur.baekur.vefir.titill} →</a>
            </p>
          </div>
        </div>
      </section>}

      {!en && (
        <section class="flotur dokkt korn postlistablokk">
          <div class="innri">
            <p class="midi">{vefur.postlisti.titill}</p>
            <h2>{vefur.postlisti.gluggiTitill}</h2>
            <p class="inngangur">{vefur.postlisti.stutt}</p>
            <Skraningarform uppruni="forsida" />
          </div>
        </section>
      )}

      <Kynningar />
    </Rammi>,
  )
})

function DagbokListi(props: { radir: Rod[]; myndir: Map<number, Mynd> }) {
  if (props.radir.length === 0) return <p class="aukatexti">{vefur.ekkertEnn}</p>
  return (
    <ul class="listi dagbok">
      {props.radir.map((d) => (
        <li id={`faersla-${d.id}`}>
          <div class="flotur-litill">
            <p class="smatt aukatexti">
              {dagsetning(d.dags)}
              {d.stadur ? ` · ${d.stadur}` : ''}
            </p>
            <MyndTag mynd={props.myndir.get(d.mynd_id)} />
            <Md texti={d.texti_md} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function dagsetning(iso: string): string {
  const [a, m, d] = iso.split('-').map(Number)
  return `${d}. ${manudir[m - 1].toLowerCase()} ${a}`
}

// --- Listasíður -------------------------------------------------------------

function ListaHaus(props: { titill: string; undirtitill?: string; inngangur: string; children?: Child }) {
  return (
    <section class="efnishaus">
      <div class="innri">
        <h1>
          {props.titill}
          {props.undirtitill && <span class="undirtitill">{props.undirtitill}</span>}
        </h1>
        <p class="inngangur">{props.inngangur}</p>
        {props.children}
      </div>
    </section>
  )
}

/**
 * Greinar og uppskriftir á einni síðu. `gerd` velur aðra hvora (flipar), og þegar önnur er valin
 * má sía eftir flokki greinar eða tegund uppskriftar (`flokkur`). Nýjast fyrst.
 */
opinbert.get('/greinar', async (c) => {
  const db = c.env.DB
  const V = vefur.verkfaeri
  const [t, g, u] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT id, slug, titill, flokkur, forsidumynd_id, birt_at FROM greinar WHERE stada = 'birt'").all<Rod>(),
    db.prepare("SELECT id, slug, titill, tegund AS flokkur, forsidumynd_id, birt_at FROM uppskriftir WHERE stada = 'birt'").all<Rod>(),
  ])
  type Gerd = 'greinar' | 'uppskriftir'
  const allt: Rod[] = [
    ...thydaEfnislista('greinar', g.results).map((r: Rod) => ({ ...r, gerd: 'greinar' })),
    ...thydaEfnislista('uppskriftir', u.results).map((r: Rod) => ({ ...r, gerd: 'uppskriftir' })),
  ]
  allt.sort((a, b) => String(b.birt_at ?? '').localeCompare(String(a.birt_at ?? '')))
  const qGerd = c.req.query('gerd')
  const gerd: Gerd | '' = qGerd === 'greinar' || qGerd === 'uppskriftir' ? qGerd : ''
  const flokkaheiti = (d: Gerd) => (d === 'greinar' ? valkostir.flokkur : valkostir.uppskriftartegund) as Record<string, string>
  const afGerd = gerd ? allt.filter((x) => x.gerd === gerd) : allt
  const undirflokkar = gerd
    ? Object.keys(flokkaheiti(gerd)).map((f) => ({ f, n: afGerd.filter((x) => x.flokkur === f).length })).filter((x) => x.n > 0)
    : []
  const flokkur = undirflokkar.some((x) => x.f === c.req.query('flokkur')) ? (c.req.query('flokkur') as string) : ''
  const listi = flokkur ? afGerd.filter((x) => x.flokkur === flokkur) : afGerd
  const gerdir = (['', 'greinar', 'uppskriftir'] as const)
    .map((d) => ({ d, n: d ? allt.filter((x) => x.gerd === d).length : allt.length }))
    .filter((x) => x.d === '' || x.n > 0)
  const myndir = await myndirEftirId(db, listi.map((r) => r.forsidumynd_id))
  const slod = (d: string, f = '') => `/greinar${d ? `?gerd=${d}${f ? `&flokkur=${f}` : ''}` : ''}#efni-listi`
  const titill = gerd ? (flokkur ? `${flokkaheiti(gerd)[flokkur]} · ${V.efnisgerdir[gerd]}` : V.efnisgerdir[gerd]) : vefur.sidur.efni
  return c.html(
    <Rammi t={t} titill={titill} virk="efni" breyta={gerd === 'uppskriftir' ? '/admin/uppskriftir' : '/admin/greinar'}>
      <ListaHaus titill={vefur.sidur.efni} inngangur={t('sidur.efni_inngangur')} />
      <section class="flotur jurtabok" id="efni-listi">
        <div class="innri">
          {gerdir.length > 2 && (
            <nav class="flipar vidmot" aria-label={V.flokkarMerki}>
              {gerdir.map(({ d, n }) => (
                <a href={slod(d)} aria-current={gerd === d && !flokkur ? 'page' : gerd === d ? 'true' : undefined}>
                  {V.efnisgerdir[d]} <span class="fjoldi">{n}</span>
                </a>
              ))}
            </nav>
          )}
          {gerd && undirflokkar.length > 1 && (
            <nav class="flipar undir vidmot" aria-label={V.undirflokkarMerki}>
              {undirflokkar.map(({ f, n }) => (
                <a href={flokkur === f ? slod(gerd) : slod(gerd, f)} aria-current={flokkur === f ? 'page' : undefined}>
                  {flokkaheiti(gerd)[f]} <span class="fjoldi">{n}</span>
                </a>
              ))}
            </nav>
          )}
          {listi.length === 0 ? <p class="aukatexti">{allt.length === 0 ? vefur.ekkertEnn : V.ekkertEfni}</p> : (
            <div class="spjold">
              {listi.map((r) => (
                <a class="spjald breitt" href={`/${r.gerd}/${r.slug}`}>
                  <div class="mynd"><MyndTag mynd={myndir.get(r.forsidumynd_id)} litil /></div>
                  <p class="smatt aukatexti">{`${V.efnisgerdEintala[r.gerd as Gerd]} · ${flokkaheiti(r.gerd as Gerd)[String(r.flokkur)] ?? ''}`}</p>
                  <h2 class="spjald-titill">{r.titill}</h2>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </Rammi>,
  )
})

const deilimynd = (m: Mynd | undefined) => (m ? myndSlod(m.r2_key) : undefined)
const hofundurVefs = { '@type': 'Person', name: 'Guðný Lára Gunnarsdóttir', jobTitle: 'Grasalæknir', url: `${VEFUR}/um` }

opinbert.get('/greinar/:slug', async (c) => {
  const db = c.env.DB
  const [t, g] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT * FROM greinar WHERE slug = ? AND stada = 'birt'").bind(c.req.param('slug')).first<Rod>().then((x) => thydaEfni('greinar', x)),
  ])
  if (!g) return ekkiFundid(c, t)
  const en = enska()
  const [myndir, teg, aths] = await Promise.all([
    myndirEftirId(db, [g.forsidumynd_id]),
    db.prepare("SELECT t.slug, t.heiti FROM grein_tegund gt JOIN tegundir t ON t.id = gt.tegund_id WHERE gt.grein_id = ? AND t.stada = 'birt' ORDER BY t.heiti").bind(g.id).all<Rod>(),
    saekjaAthugasemdir(db, 'grein', g.id),
  ])
  return c.html(
    <Rammi deila
      t={t}
      titill={g.titill}
      virk="efni"
      breyta={`/admin/greinar/${g.id}`}
      lysing={textiUrMd(g.inngangur_md) ?? textiUrMd(g.meginmal_md)}
      mynd={deilimynd(myndir.get(g.forsidumynd_id))}
      gerd="article"
      gogn={{
        '@type': 'Article',
        headline: g.titill,
        description: textiUrMd(g.inngangur_md) ?? textiUrMd(g.meginmal_md),
        image: deilimynd(myndir.get(g.forsidumynd_id)) ? algild(deilimynd(myndir.get(g.forsidumynd_id))!) : undefined,
        datePublished: g.birt_at ?? g.created_at,
        dateModified: g.updated_at,
        inLanguage: tungumal(),
        author: hofundurVefs,
        mainEntityOfPage: `${VEFUR}${en ? '/en' : ''}/greinar/${g.slug}`,
      }}
    >
      <article>
        <header class="efnishaus">
          <div class="innri">
            <p class="midi">{valkostir.flokkur[g.flokkur as keyof typeof valkostir.flokkur]}</p>
            <h1>{g.titill}</h1>
            <Md texti={g.inngangur_md} class="inngangur meginmal" />
          </div>
        </header>
        <Adalmynd mynd={myndir.get(g.forsidumynd_id)} />
        <div class="flotur">
          <div class="innri">
            {!enska() && vefur.baekur.myndband.greinar[g.slug] && <Kynningarmyndband slug={vefur.baekur.myndband.greinar[g.slug]} />}
            <Md texti={g.meginmal_md} />
            {g.heimildir_md && (
              <section class="meginmal">
                <h2>{vefur.heimildir}</h2>
                <Md texti={g.heimildir_md} class="smatt" />
              </section>
            )}
            <TegundaTenglar radir={thyda(teg.results)} />
            {!en && <Athugasemdir efni="grein" efniId={g.id} radir={aths} opid={opidFyrirInnsendingum(c.env)} sitekey={c.env.TURNSTILE_SITEKEY} />}
          </div>
        </div>
      </article>
    </Rammi>,
  )
})

function TegundaTenglar(props: { radir: Rod[] }) {
  if (!props.radir.length) return null
  return (
    <section class="meginmal">
      <h2>{vefur.tengdarTegundir}</h2>
      <p class="vidmot">
        {props.radir.map((r, i) => (
          <>
            {i > 0 && ' · '}
            <a class="tengill" href={`/jurtir/${r.slug}`}>{r.heiti}</a>
          </>
        ))}
      </p>
    </section>
  )
}

opinbert.get('/taktu-thatt', async (c) => {
  const t = await saekjaTexta(c.env.DB)
  return c.html(
    <Rammi t={t} titill={vefur.sidur.takaThatt} virk="takaThatt" lysing={vefur.verkfaeri.takaThattInngangur}>
      <ListaHaus titill={vefur.sidur.samfelagFyrirsogn} inngangur={vefur.verkfaeri.takaThattInngangur}>
        <Verkfaerispjold merki={vefur.sidur.takaThatt} atridi={thatttakaVerkfaeri} />
      </ListaHaus>
    </Rammi>,
  )
})

opinbert.get('/leikir', async (c) => {
  const t = await saekjaTexta(c.env.DB)
  const V = vefur.verkfaeri
  return c.html(
    <Rammi deila t={t} titill={V.leikirTitill} virk="grasavis" lysing={V.leikirInngangur}>
      <ListaHaus titill={V.leikirTitill} inngangur={V.leikirInngangur}>
        <Verkfaerispjold merki={V.leikir} atridi={leikjaVerkfaeri} />
      </ListaHaus>
    </Rammi>,
  )
})

opinbert.get('/jurtir', async (c) => {
  const db = c.env.DB
  const [t, r, greinanlegar, notkunFjoldi, tinslubil] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT id, slug, heiti, latneskt_heiti, stutt_lysing, tinsla_fra, tinsla_til, forsidumynd_id, riki, hopur, raektud FROM tegundir WHERE stada = 'birt' AND sida = 1").all<Rod>(),
    db.prepare("SELECT COUNT(DISTINCT e.tegund_id) AS n FROM eiginleikar e JOIN tegundir t ON t.id = e.tegund_id WHERE t.stada = 'birt'").first<{ n: number }>(),
    db.prepare("SELECT COUNT(*) AS n FROM notkun n JOIN tegundir t ON t.id = n.tegund_id WHERE n.stada = 'birt' AND t.stada = 'birt'").first<{ n: number }>(),
    saekjaTinslu(db),
  ])
  r.results = thyda(r.results)
  r.results.sort((a, b) => islenskRod(String(a.heiti), String(b.heiti)))
  // „Varist“: eitraðar villtar jurtir og sveppir (sömu og á /eitradar-plontur) og friðaðar tegundir.
  // Tegundir án nytja eru aðeins í þeim flipa; hinar eru líka í sínum venjulega flokki.
  const medNytjar = new Set(
    (await db.prepare('SELECT DISTINCT tegund_id FROM nytjar').all<{ tegund_id: number }>()).results.map((x) => x.tegund_id),
  )
  const varastSlug = new Set([
    ...vefur.eitradar.flokkar.filter((f) => f.lykill === 'jurtir' || f.lykill === 'sveppir').flatMap((f) => f.slugs),
    ...FRIDADAR_AEDPLONTUR.flatMap((x) => (x.slug ? [x.slug] : [])),
  ])
  const anNytja = (x: Rod) => !medNytjar.has(x.id as number)
  const varist = (x: Rod) => anNytja(x) || varastSlug.has(String(x.slug))
  // Flokkar Jurtabókarinnar: sveppir eftir ríki, ber eftir tínslu hlutans „ber“, ræktaðar jurtir í
  // „Garðinum“ (ekki með villtum jurtum, nema berjunum), annað eftir `hopur`.
  const berId = new Set(tinslubil.filter((b) => b.hluti === 'ber').map((b) => b.tegund_id))
  const iFlokki = (x: Rod, f: string) =>
    f === 'varist' ? varist(x)
    : anNytja(x) ? false
    : f === '' ? true
    : f === 'sveppur' ? x.riki === 'sveppur'
    : f === 'ber' ? berId.has(x.id as number)
    : f === 'gardur' ? x.raektud === 1
    : x.riki !== 'sveppur' && x.raektud !== 1 && x.hopur === f
  const flokkar = (Object.keys(vefur.verkfaeri.flokkar) as (keyof typeof vefur.verkfaeri.flokkar)[])
    .map((f) => ({ f, n: r.results.filter((x) => iFlokki(x, f)).length }))
    .filter((x) => x.n > 0)
  const valinn = flokkar.some((x) => x.f === c.req.query('flokkur')) ? (c.req.query('flokkur') as string) : ''
  const listi = r.results.filter((x) => iFlokki(x, valinn))
  const myndir = await myndirEftirId(db, listi.map((x) => x.forsidumynd_id))
  return c.html(
    <Rammi t={t} titill={valinn ? `${vefur.verkfaeri.flokkar[valinn as keyof typeof vefur.verkfaeri.flokkar]} · ${vefur.sidur.jurtir}` : vefur.sidur.jurtir} virk="jurtir" breyta="/admin/tegundir">
      <ListaHaus titill={vefur.sidur.jurtir} undirtitill={vefur.verkfaeri.jurtabokUndirtitill} inngangur={t('sidur.jurtir_inngangur')}>
        <Verkfaerispjold
          merki={vefur.verkfaeri.jurtabokVerkfaeri}
          atridi={jurtabokarVerkfaeri.filter((k) =>
            enska() && k !== 'greina' && k !== 'skra' && k !== 'dagatal' && k !== 'raektun' ? false
            : k === 'greina' ? (greinanlegar?.n ?? 0) > 0
            : k === 'notkun' ? (notkunFjoldi?.n ?? 0) > 0
            : k === 'dagatal' ? tinslubil.length > 0
            : true)}
        />
      </ListaHaus>
      <section class="flotur jurtabok" id="tegundir">
        <div class="innri">
          {flokkar.length > 2 && (
            <nav class="flipar vidmot" aria-label={vefur.verkfaeri.flokkarMerki}>
              {flokkar.map(({ f, n }) => (
                <a href={f ? `/jurtir?flokkur=${f}#tegundir` : '/jurtir#tegundir'} aria-current={valinn === f ? 'page' : undefined}>
                  {vefur.verkfaeri.flokkar[f]} <span class="fjoldi">{n}</span>
                </a>
              ))}
            </nav>
          )}
          {valinn === 'varist' && (
            <p class="aukatexti">
              {vefur.verkfaeri.varistTexti}{' '}
              <a class="tengill" href="/eitradar-plontur">{vefur.eitradar.titill} →</a>
            </p>
          )}
          {valinn === 'gardur' && (
            <p class="aukatexti">
              {vefur.verkfaeri.gardurTexti}{' '}
              <a class="tengill vidmot" href="/raektun">{`${vefur.raektun.sjaDagatal} →`}</a>
            </p>
          )}
          {listi.length === 0 ? <p class="aukatexti">{r.results.length === 0 ? vefur.ekkertEnn : vefur.verkfaeri.ekkertIFlokki}</p> : (
            <ul class="listi">
              {listi.map((x) => (
                <li>
                  <a class="rod" href={`/jurtir/${x.slug}`}>
                    <div class="smamynd"><MyndTag mynd={myndir.get(x.forsidumynd_id)} litil /></div>
                    <div>
                      <h3>{x.heiti}</h3>
                      {x.latneskt_heiti && <p class="latina aukatexti">{x.latneskt_heiti}</p>}
                      {((bil) =>
                        bil.length > 0 && (
                          <TinsluRaema
                            manudir={manudirIBilum(bil)}
                            merki={bil.map((b) => vefur.dagatal.hlutiOgBil(tinsluhlutar[b.hluti], vefur.dagatal.bil(manudirStutt[b.fra - 1], manudirStutt[b.til - 1]))).join(', ')}
                          />
                        ))(tinslubil.filter((b) => b.tegund_id === x.id))}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Rammi>,
  )
})

opinbert.get('/jurtir/:slug', async (c) => {
  const db = c.env.DB
  const [t, j] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT * FROM tegundir WHERE slug = ? AND stada = 'birt'").bind(c.req.param('slug')).first<Rod>().then((x) => thydaEina(x)),
  ])
  if (!j) return ekkiFundid(c, t)
  const en = enska()
  const [myndir, upp, nyt, lesendur, aths, upplysingasidur, notk, tinslubil, fundaradir, utbr] = await Promise.all([
    myndirEftirId(db, [j.forsidumynd_id]),
    db.prepare("SELECT u.slug, u.titill FROM uppskrift_tegund ut JOIN uppskriftir u ON u.id = ut.uppskrift_id WHERE ut.tegund_id = ? AND u.stada = 'birt' ORDER BY u.titill").bind(j.id).all<Rod>(),
    db.prepare('SELECT nytjar FROM nytjar WHERE tegund_id = ?').bind(j.id).all<Rod>(),
    saekjaLesendurJurtar(db, j.id),
    saekjaAthugasemdir(db, 'tegund', j.id),
    birtarSidur(db),
    notkunTegundar(db, j.id),
    saekjaTinslu(db, j.id),
    j.fela_a_korti
      ? null
      : db.prepare("SELECT reitur FROM innsendingar WHERE tegund = 'fundur' AND stada = 'birt' AND tegund_id = ?").bind(j.id).all<{ reitur: string | null }>(),
    // Útbreiðsla er falin með sama haki og fundir, fyrir sjaldgæfar og friðaðar tegundir.
    j.fela_a_korti
      ? null
      : Promise.all([
          db.prepare('SELECT reitur FROM utbreidsla WHERE tegund_id = ?').bind(j.id).all<{ reitur: string }>(),
          db.prepare('SELECT gbif_key FROM utbreidsla_uppruni WHERE tegund_id = ?').bind(j.id).first<{ gbif_key: number }>(),
        ]),
  ])
  const fundir = fundaradir ? { n: fundaradir.results.length } : null
  const fundareitir = (fundaradir?.results ?? []).map((r) => r.reitur).filter((r): r is string => !!r)
  const utbreidslureitir = utbr ? utbr[0].results.map((r) => r.reitur) : []
  const gbifKey = utbr?.[1]?.gbif_key
  const mynd = myndir.get(j.forsidumynd_id)
  // Leitarorð í <title> og viðbót við lýsingu (SPEC.md 6j): t.d. „– lækningajurt“.
  const nytjaflokkar = new Set(nyt.results.map((n) => n.nytjar as string))
  const L = vefur.tegundLeit
  const leitarord =
    j.riki === 'sveppur'
      ? nytjaflokkar.has('matur') ? L.matsveppur : null
      : nytjaflokkar.has('laekningar') ? L.laekningajurt
      : nytjaflokkar.has('te') ? L.tejurt
      : nytjaflokkar.has('matur') ? L.matjurt
      : nytjaflokkar.has('litun') ? L.litunarjurt
      : nytjaflokkar.size > 0 ? L.nytjajurt
      : null
  const spurt = spurtUmTegund(j as { heiti: string; riki: string; hopur?: string | null; busvaedi_md?: string | null; varast_md?: string | null }, tinslubil, [...nytjaflokkar])
  const grunntitill = j.latneskt_heiti ? `${j.heiti} (${j.latneskt_heiti})` : j.heiti
  const leitarlysing = j.stutt_lysing && nytjaflokkar.size > 0 && j.stutt_lysing.length + L.lysingVidbot.length < 160 ? `${j.stutt_lysing} ${L.lysingVidbot}` : (j.stutt_lysing ?? undefined)
  return c.html(
    <Rammi deila
      t={t}
      titill={leitarord ? `${grunntitill} – ${leitarord}` : grunntitill}
      virk="jurtir"
      lysing={leitarlysing}
      breyta={`/admin/tegundir/${j.id}`}
      mynd={deilimynd(mynd)}
      gerd="article"
      gogn={[{
        '@type': 'Article',
        headline: j.heiti,
        alternativeHeadline: j.latneskt_heiti ?? undefined,
        description: j.stutt_lysing ?? undefined,
        image: deilimynd(mynd) ? algild(deilimynd(mynd)!) : undefined,
        dateModified: j.updated_at,
        inLanguage: tungumal(),
        author: hofundurVefs,
        about: { '@type': 'Taxon', name: j.latneskt_heiti ?? j.heiti, alternateName: j.heiti },
        mainEntityOfPage: `${VEFUR}/jurtir/${j.slug}`,
      },
      ...(spurt.length > 0
        ? [{ '@type': 'FAQPage', mainEntity: spurt.map((x) => ({ '@type': 'Question', name: x.s, acceptedAnswer: { '@type': 'Answer', text: x.svar } })) }]
        : [])]}
    >
      <article>
        <header class="efnishaus dokkt korn">
          <div class="innri">
            <p class="midi">{valkostir.riki[j.riki as 'jurt' | 'sveppur']}</p>
            <h1 class={j.heiti.length > 12 ? 'risi langt' : 'risi'}>{j.heiti}</h1>
            {j.latneskt_heiti && <p class="inngangur latina">{j.latneskt_heiti}</p>}
          </div>
        </header>
        <Adalmynd mynd={mynd} />
        <div class="flotur">
          <div class="innri">
            {j.stutt_lysing && <p class="inngangur meginmal">{j.stutt_lysing}</p>}
            <Md texti={j.inngangur_md} />
            <dl class="eiginleikar">
              {j.aett && (<><dt>{vefur.aett}</dt><dd>{j.aett}</dd></>)}
              {j.onnur_heiti && (<><dt>{vefur.onnurHeiti}</dt><dd>{j.onnur_heiti}</dd></>)}
              {nyt.results.length > 0 && (
                <>
                  <dt>{vefur.nytjar}</dt>
                  <dd>{nyt.results.map((n) => valkostir.nytjar[n.nytjar as keyof typeof valkostir.nytjar]).join(', ')}</dd>
                </>
              )}
              {tinslubil.length > 0 && (
                <>
                  <dt>{j.raektud ? vefur.raektun.uppskera : vefur.tinsla}</dt>
                  <dd>
                    <ul class="tinsla-hlutar">
                      {tinslubil.map((b) => {
                        const texti = vefur.dagatal.bil(manudirStutt[b.fra - 1], manudirStutt[b.til - 1])
                        return (
                          <li>
                            <p class="vidmot smatt">
                              {/* Einn hluti sem nær yfir alla jurtina þarf ekki heiti. */}
                              {tinslubil.length > 1 || (b.hluti !== 'heil' && b.hluti !== 'sveppur')
                                ? vefur.dagatal.hlutiOgBil(tinsluhlutar[b.hluti], texti)
                                : texti}
                              {!en && b.athugasemd && <span class="aukatexti">{` · ${b.athugasemd}`}</span>}
                            </p>
                            <TinsluRaema manudir={manudirIBilum([b])} merki={`${tinsluhlutar[b.hluti]}: ${texti}`} />
                          </li>
                        )
                      })}
                    </ul>
                    <a class="tengill vidmot smatt" href={`/dagatal/${new Date().getMonth() + 1}`}>{`${vefur.dagatal.sjaDagatal} →`}</a>
                  </dd>
                </>
              )}
              {!en && (fundir?.n ?? 0) > 0 && (
                <>
                  <dt>{vefur.kort.titill}</dt>
                  <dd>
                    <a class="tengill vidmot" href={`/kort?tegund=${encodeURIComponent(j.slug)}`}>{`${vefur.kort.aJurtasidu(fundir!.n)} →`}</a>
                  </dd>
                </>
              )}
            </dl>
            {j.varast_md && (
              <div class="varud">
                <p><strong class="vidmot">{vefur.varud}</strong></p>
                <Md texti={j.varast_md} class="" />
              </div>
            )}
            {!en && j.riki === 'sveppur' && upplysingasidur.has('sveppir-varud') && (
              <p class="vidmot">
                <a class="tengill" href="/s/sveppir-varud">{`${vefur.upplysingar.sveppavarud} →`}</a>
              </p>
            )}
            {j.einkenni_md && (<section class="meginmal"><h2>{vefur.einkenni}</h2><Md texti={j.einkenni_md} /></section>)}
            {j.busvaedi_md && (<section class="meginmal"><h2>{vefur.busvaedi}</h2><Md texti={j.busvaedi_md} /></section>)}
            {(j.raektud === 1 || !!j.raektun_md) && <Raektunarkafli j={j} />}
            {utbreidslureitir.length > 0 && (
              <section class="meginmal utbreidsla" id="utbreidsla">
                <h2>{vefur.utbreidsla.titill}</h2>
                <p>{vefur.utbreidsla.texti(utbreidslureitir.length)}</p>
                <figure>
                  <Utbreidslukort heiti={j.heiti} reitir={utbreidslureitir} fundir={fundareitir} />
                  <figcaption>
                    <ul class="kort-skyring vidmot smatt">
                      <li class="s-utbreidsla">{vefur.utbreidsla.skyringUtbreidsla}</li>
                      {fundareitir.length > 0 && <li class="s-fundir">{vefur.utbreidsla.skyringFundir}</li>}
                    </ul>
                  </figcaption>
                </figure>
                <p class="smatt aukatexti">
                  {vefur.utbreidsla.heimild}
                  {gbifKey && (
                    <>
                      {' '}
                      <a class="tengill" href={`https://www.gbif.org/occurrence/search?country=IS&taxon_key=${gbifKey}`} rel="noopener">{vefur.utbreidsla.gbif}</a>
                    </>
                  )}
                </p>
                {!en && (
                  <p class="vidmot">
                    <a class="tengill" href={`/kort?tegund=${encodeURIComponent(j.slug)}`}>{`${vefur.utbreidsla.skodaKort} →`}</a>
                  </p>
                )}
              </section>
            )}
            {j.frodleikur_md && (<section class="meginmal"><h2>{vefur.frodleikur}</h2><Md texti={j.frodleikur_md} /></section>)}
            {!en && notk.length > 0 && (
              <section class="meginmal" id="notkun">
                <h2>{vefur.notkun.aJurtasidu}</h2>
                <Fyrirvari tengill={upplysingasidur.has('fyrirvari')} />
                <ol class="notkun-listi">
                  {notk.map((f) => (
                    <NotkunFaersla f={f} fyrirsogn="kvilli" />
                  ))}
                </ol>
              </section>
            )}
            {spurt.length > 0 && (
              <section class="meginmal spurt" id="spurt">
                <h2>{vefur.tegundSpurt.titill}</h2>
                {spurt.map((x) => (
                  <>
                    <h3>{x.s}</h3>
                    <p>{x.svar}</p>
                  </>
                ))}
              </section>
            )}
            {!en && upp.results.length > 0 && (
              <section class="meginmal">
                <h2>{vefur.tengdarUppskriftir}</h2>
                <ul>
                  {upp.results.map((u) => (<li><a class="tengill" href={`/uppskriftir/${u.slug}`}>{u.titill}</a></li>))}
                </ul>
              </section>
            )}
            {!en && <p>
              <a class="tengill vidmot" href={`/baekur?q=${encodeURIComponent(j.heiti)}`}>
                {vefur.baekur.jurtILeit(j.heiti)} →
              </a>
            </p>}
            {!en && <LesendurJurtar slug={j.slug} gogn={lesendur} />}
            {!en && <Athugasemdir efni="tegund" efniId={j.id} radir={aths} opid={opidFyrirInnsendingum(c.env)} sitekey={c.env.TURNSTILE_SITEKEY} />}
          </div>
        </div>
      </article>
    </Rammi>,
  )
})

/** Tími á ISO 8601-sniði (PT1H30M) úr mínútum, eða ekkert. */
const isoTimi = (min: unknown) => {
  if (typeof min !== 'number' || !Number.isFinite(min) || min <= 0) return undefined
  const k = Math.floor(min / 60)
  const m = min % 60
  return `PT${k ? `${k}H` : ''}${m ? `${m}M` : ''}`
}

/** Uppskriftartegundir sem eru ekki matur eða drykkur: birtar sem HowTo, ekki Recipe (Google Recipe er fyrir mat). */
const EKKI_MATUR = new Set(['smyrsl', 'olia', 'bad'])

/**
 * Structured data uppskriftar (SPEC.md 6j). Matur og drykkir fá Recipe með leitarorðum og tímum;
 * smyrsl, olíur og böð fá HowTo. Myndir eða myndbönd við hvert skref eru ekki til, svo þau vantar.
 */
function uppskriftarGogn(u: Rod, jurtir: Rod[], mynd: string | undefined) {
  const flokkur = valkostir.uppskriftartegund[u.tegund as keyof typeof valkostir.uppskriftartegund]
  const skref = linurUrMd(u.adferd_md).map((text) => ({ '@type': 'HowToStep', text }))
  const hraefni = linurUrMd(u.hraefni_md)
  const undirb = isoTimi(u.undirbuningur_min)
  const eldun = isoTimi(u.eldun_min)
  const samtals = isoTimi(((u.undirbuningur_min as number | null) ?? 0) + ((u.eldun_min as number | null) ?? 0))
  const sameiginlegt = {
    name: u.titill,
    description: textiUrMd(u.inngangur_md) ?? undefined,
    image: mynd ? algild(mynd) : undefined,
    datePublished: u.birt_at ?? u.created_at,
    inLanguage: tungumal(),
    author: hofundurVefs,
  }
  if (EKKI_MATUR.has(u.tegund as string))
    return { '@type': 'HowTo', ...sameiginlegt, supply: hraefni.map((name) => ({ '@type': 'HowToSupply', name })), step: skref, totalTime: samtals }
  return {
    '@type': 'Recipe',
    ...sameiginlegt,
    recipeCategory: flokkur,
    recipeCuisine: enska() ? 'Icelandic' : 'Íslensk',
    keywords: [...(u.tegund === 'annad' ? [] : [flokkur]), ...jurtir.map((j) => j.heiti as string), enska() ? 'Icelandic herbs' : 'íslenskar jurtir'].join(', '),
    recipeIngredient: hraefni,
    recipeInstructions: skref,
    prepTime: undirb,
    cookTime: eldun,
    totalTime: samtals,
  }
}

// Uppskriftir eru á sameiginlegu síðunni með greinum.
opinbert.get('/uppskriftir', (c) => c.redirect('/greinar?gerd=uppskriftir', 301))

opinbert.get('/uppskriftir/:slug', async (c) => {
  const db = c.env.DB
  const [t, u] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT * FROM uppskriftir WHERE slug = ? AND stada = 'birt'").bind(c.req.param('slug')).first<Rod>().then((x) => thydaEfni('uppskriftir', x)),
  ])
  if (!u) return ekkiFundid(c, t)
  const en = enska()
  const [myndir, teg, aths] = await Promise.all([
    myndirEftirId(db, [u.forsidumynd_id]),
    db.prepare("SELECT t.slug, t.heiti FROM uppskrift_tegund ut JOIN tegundir t ON t.id = ut.tegund_id WHERE ut.uppskrift_id = ? AND t.stada = 'birt' ORDER BY t.heiti").bind(u.id).all<Rod>(),
    saekjaAthugasemdir(db, 'uppskrift', u.id),
  ])
  return c.html(
    <Rammi deila
      t={t}
      titill={u.titill}
      virk="efni"
      breyta={`/admin/uppskriftir/${u.id}`}
      lysing={textiUrMd(u.inngangur_md) ?? textiUrMd(u.adferd_md)}
      mynd={deilimynd(myndir.get(u.forsidumynd_id))}
      gerd="article"
      gogn={uppskriftarGogn(u, thyda(teg.results), deilimynd(myndir.get(u.forsidumynd_id)))}
    >
      <article>
        <header class="efnishaus">
          <div class="innri">
            <p class="midi">{valkostir.uppskriftartegund[u.tegund as keyof typeof valkostir.uppskriftartegund]}</p>
            <h1>{u.titill}</h1>
            <Md texti={u.inngangur_md} class="inngangur meginmal" />
          </div>
        </header>
        <Adalmynd mynd={myndir.get(u.forsidumynd_id)} />
        <div class="flotur">
          <div class="innri">
            {u.hraefni_md && (<section class="meginmal"><h2>{vefur.hraefni}</h2><Md texti={u.hraefni_md} /></section>)}
            {u.adferd_md && (<section class="meginmal"><h2>{vefur.adferd}</h2><Md texti={u.adferd_md} /></section>)}
            {u.vinnubok_md && (<section class="meginmal"><h2>{vefur.vinnubok}</h2><Md texti={u.vinnubok_md} /></section>)}
            <TegundaTenglar radir={thyda(teg.results)} />
            {!en && <Athugasemdir efni="uppskrift" efniId={u.id} radir={aths} opid={opidFyrirInnsendingum(c.env)} sitekey={c.env.TURNSTILE_SITEKEY} />}
          </div>
        </div>
      </article>
    </Rammi>,
  )
})

opinbert.get('/grasakarfan', async (c) => {
  const db = c.env.DB
  const [t, r] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT * FROM dagbok WHERE stada = 'birt' ORDER BY dags DESC, id DESC LIMIT 50").all<Rod>(),
  ])
  const myndir = await myndirEftirId(db, r.results.map((x) => x.mynd_id))
  return c.html(
    <Rammi t={t} titill={vefur.sidur.grasakarfan} virk="grasakarfan" breyta="/admin/dagbok">
      <ListaHaus titill={vefur.sidur.grasakarfan} inngangur={t('sidur.grasakarfan_inngangur')} />
      <section class="flotur">
        <div class="innri meginmal">
          <DagbokListi radir={r.results} myndir={myndir} />
        </div>
      </section>
    </Rammi>,
  )
})

opinbert.get('/grasakarfan/rss.xml', async (c) => {
  const r = await c.env.DB.prepare("SELECT id, dags, stadur, texti_md FROM dagbok WHERE stada = 'birt' ORDER BY dags DESC, id DESC LIMIT 30").all<Rod>()
  const uppruni = new URL(c.req.url).origin
  const items = r.results
    .map((d) => {
      const titill = `${dagsetning(d.dags)}${d.stadur ? ` · ${d.stadur}` : ''}`
      const slod = `${uppruni}/grasakarfan#faersla-${d.id}`
      return `<item><title>${escape(titill)}</title><link>${escape(slod)}</link><guid>${escape(slod)}</guid><pubDate>${new Date(`${d.dags}T12:00:00Z`).toUTCString()}</pubDate><description>${escape(d.texti_md ?? '')}</description></item>`
    })
    .join('')
  const xml = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>${escape(`${vefur.sidur.grasakarfan} · ${vefur.nafn}`)}</title><link>${escape(uppruni)}/grasakarfan</link><description>${escape(vefur.sidur.grasakarfan)}</description><language>is</language>${items}</channel></rss>`
  return c.body(xml, 200, { 'Content-Type': 'application/rss+xml; charset=utf-8' })
})

opinbert.get('/um', async (c) => {
  const db = c.env.DB
  const [t, vm] = await Promise.all([saekjaTexta(db), saekjaVefmyndir(db)])
  const mynd = vm.get('um.mynd' as VefmyndaLykill)
  return c.html(
    <Rammi t={t} titill={t('um.titill')} virk="um" breyta="/admin/textar#um">
      <section class="efnishaus">
        <div class="innri">
          <h1>{t('um.titill')}</h1>
          <p class="inngangur">{t('um.inngangur')}</p>
        </div>
      </section>
      <section class="flotur">
        <div class="innri um-grind">
          <Md texti={t('um.meginmal')} />
          <figure class="um-mynd">
            {mynd ? (
              <>
                <MyndTag mynd={mynd} lazy={false} />
                {mynd.hofundur && (
                  <figcaption>
                    <MyndTilvisun mynd={mynd} />
                  </figcaption>
                )}
              </>
            ) : (
              <img src={sjalfgefinUmMynd.slod} alt={sjalfgefinUmMynd.alt} width={sjalfgefinUmMynd.breidd} height={sjalfgefinUmMynd.haed} />
            )}
          </figure>
        </div>
      </section>
    </Rammi>,
  )
})

// --- Grasavís -----------------------------------------------------------------

/** Dráttarhnappur. Virkar án JS: POST og 303 á spilið. `fra` útilokar spilið sem er opið. */
function Dragaform(props: { texti: string; fra?: string; stokkur?: boolean; class?: string; bakmynd?: Mynd }) {
  return (
    <form method="post" action="/grasavis/draga" class={`dragaform ${props.class ?? ''}`}>
      {props.fra && <input type="hidden" name="fra" value={props.fra} />}
      {/* Stokkurinn sjálfur er líka hnappur fyrir mús og fingur; lyklaborð og skjálesarar nota textahnappinn. */}
      {props.stokkur && (
        <button type="submit" class="stokkur-hnappur" tabindex={-1} aria-hidden="true">
          <div class="spil-kort lokad">
            <Bakhlid mynd={props.bakmynd} />
          </div>
        </button>
      )}
      <button type="submit" class="takki">
        {props.texti}
      </button>
    </form>
  )
}

/** Bakhlið spils: ljósmynd (valin í admin, annars sjálfgefin) undir grænni slæðu, sama á öllum spilum. */
function Bakhlid(props: { mynd?: Mynd }) {
  const m = props.mynd
  return (
    <div class="spil-hlid spil-bakhlid" aria-hidden="true">
      {m ? <MyndTag mynd={m} litil lazy={false} /> : <img src={sjalfgefinBakhlid.slod} alt={sjalfgefinBakhlid.alt} />}
      <span class="spil-bakmerki">{vefur.sidur.grasavis}</span>
    </div>
  )
}

/** Eitt spil, framhlið og bakhlið. Í lestri er heiti spilsins h2 (síðan hefur sína h1) og `seinkun` raðar snúningnum. */
function Spil(props: { s: Rod; mynd?: Mynd; bakmynd?: Mynd; lestur?: boolean; nr?: number }) {
  const { s } = props
  const id = `spil-titill${props.nr ?? ''}`
  const Titill = props.lestur ? 'h2' : 'h1'
  const Undir = props.lestur ? 'h3' : 'h2'
  return (
    <article class={`spil-kort${props.nr ? ` spil-nr-${props.nr}` : ''}`} aria-labelledby={id}>
      <div class="spil-hlid spil-framhlid">
        {props.mynd && (
          <div class="spil-mynd">
            <MyndTag mynd={props.mynd} lazy={false} litil={props.lestur} />
          </div>
        )}
        <div class="spil-texti">
          <Titill id={id}>
            <span class="spil-jurt">{s.heiti}</span>
            <span class="spil-thema">{s.thema}</span>
          </Titill>
          {s.latneskt_heiti && <p class="latina aukatexti">{s.latneskt_heiti}</p>}
          <p class="spil-sjon">{s.sjon}</p>
          <Undir>{vefur.grasavis.heilraedi}</Undir>
          <p>{s.heilraedi}</p>
          <Undir>{vefur.grasavis.spurning}</Undir>
          <p class="spil-spurning">{s.spurning}</p>
        </div>
      </div>
      <Bakhlid mynd={props.bakmynd} />
    </article>
  )
}

/** Þriggja spila lestur: POST og 303 á /grasavis/lestur/:a/:b/:c. */
function Lestrarform(props: { texti: string; auka?: boolean }) {
  return (
    <form method="post" action="/grasavis/lestur" class="dragaform">
      <button type="submit" class={props.auka ? 'takki auka' : 'takki'}>{props.texti}</button>
    </form>
  )
}

/** Slembin birt spil; á ensku aðeins þau sem eru þýdd. */
async function slembispil(db: D1Database, fjoldi: number, an = ''): Promise<string[]> {
  const { results } = await db
    .prepare("SELECT s.slug, t.slug AS tegund FROM spil s JOIN tegundir t ON t.id = s.tegund_id WHERE s.stada = 'birt' AND s.slug != ? ORDER BY random()")
    .bind(an)
    .all<{ slug: string; tegund: string }>()
  return results.filter((r) => !enska() || erThyttSpil(r.slug, r.tegund)).slice(0, fjoldi).map((r) => r.slug)
}

const SPIL_SQL = `SELECT s.*, t.slug AS tegund_slug, t.heiti, t.latneskt_heiti, t.sida, t.stada AS tegund_stada, t.forsidumynd_id
  FROM spil s JOIN tegundir t ON t.id = s.tegund_id WHERE s.stada = 'birt'`

opinbert.post('/grasavis/lestur', async (c) => {
  c.header('Cache-Control', 'no-store')
  const valin = await slembispil(c.env.DB, 3)
  if (valin.length < 3) return c.redirect('/grasavis', 303)
  return c.redirect(`/grasavis/lestur/${valin.map(encodeURIComponent).join('/')}`, 303)
})

opinbert.get('/grasavis/lestur/:a/:b/:c', async (c) => {
  const db = c.env.DB
  const slugs = [c.req.param('a'), c.req.param('b'), c.req.param('c')]
  const [t, vm, spilin] = await Promise.all([
    saekjaTexta(db),
    saekjaVefmyndir(db),
    db.prepare(`${SPIL_SQL} AND s.slug IN (?1, ?2, ?3)`).bind(...slugs).all<Rod>(),
  ])
  // Þrjú ólík, birt spil; annars er slóðin ekki til.
  const radad = slugs.map((sl) => thydaSpil(spilin.results.find((s) => s.slug === sl)))
  if (new Set(slugs).size < 3 || radad.some((s) => !s)) return ekkiFundid(c, t)
  const myndir = await myndirEftirId(db, radad.map((s) => s!.mynd_id ?? s!.forsidumynd_id))
  const G = vefur.grasavis
  return c.html(
    <Rammi t={t} titill={G.lestur.titill} virk="grasavis" lysing={G.lestur.inngangur}>
      <section class="efnishaus">
        <div class="innri">
          <p class="midi">{vefur.sidur.grasavis}</p>
          <h1>{G.lestur.titill}</h1>
          <p class="inngangur">{G.lestur.inngangur}</p>
        </div>
      </section>
      <section class="flotur grasavis-svid lestur-svid">
        <div class="innri">
          <ol class="lestur">
            {radad.map((s, i) => (
              <li>
                <p class="lestur-stada vidmot">
                  <span class="lestur-nr">{`${i + 1}`}</span>
                  {G.lestur.stodur[i]}
                </p>
                <div class="spil-stokkur">
                  <Spil s={s!} mynd={myndir.get(s!.mynd_id ?? s!.forsidumynd_id)} bakmynd={vm.get('grasavis.bakhlid' as VefmyndaLykill)} lestur nr={i + 1} />
                </div>
                {s!.sida === 1 && s!.tegund_stada === 'birt' && (
                  <p class="vidmot smatt lestur-tengill">
                    <a class="tengill" href={`/jurtir/${s!.tegund_slug}`}>{`${G.jurtabok(String(s!.heiti))} →`}</a>
                  </p>
                )}
              </li>
            ))}
          </ol>
          <div class="spil-takkar">
            <Lestrarform texti={G.lestur.nyr} />
            <Dragaform texti={G.draga} class="lestur-eitt" />
          </div>
          <p class="smatt aukatexti spil-tilvisun">
            {radad.map((s) => myndir.get(s!.mynd_id ?? s!.forsidumynd_id)).filter((m) => m?.hofundur).map((m, i) => (
              <>
                {i > 0 && <br />}
                <MyndTilvisun mynd={m} />
              </>
            ))}
          </p>
        </div>
      </section>
    </Rammi>,
  )
})

opinbert.get('/grasavis', async (c) => {
  const db = c.env.DB
  const [t, vm, spilin] = await Promise.all([
    saekjaTexta(db),
    saekjaVefmyndir(db),
    slembispil(db, 3),
  ])
  const fjoldi = { n: spilin.length }
  return c.html(
    <Rammi deila t={t} titill={vefur.sidur.grasavis} virk="grasavis" lysing={t('sidur.grasavis_inngangur')}>
      <section class="efnishaus">
        <div class="innri">
          <p class="midi">{vefur.valmyndarheiti.grasavis}</p>
          <h1>{vefur.sidur.grasavis}</h1>
          <p class="inngangur">{t('sidur.grasavis_inngangur')}</p>
        </div>
      </section>
      <section class="flotur grasavis-svid">
        <div class="innri">
          {fjoldi?.n ? <Dragaform texti={vefur.grasavis.draga} stokkur class="drag-stokkur" bakmynd={vm.get('grasavis.bakhlid' as VefmyndaLykill)} /> : <p class="aukatexti">{vefur.grasavis.engin}</p>}
          {(fjoldi?.n ?? 0) >= 3 && (
            <div class="lestur-kynning">
              <h2>{vefur.grasavis.lestur.titill}</h2>
              <p>{vefur.grasavis.lestur.kynning}</p>
              <ol class="lestur-stodur vidmot">
                {vefur.grasavis.lestur.stodur.map((s) => (
                  <li>{s}</li>
                ))}
              </ol>
              <Lestrarform texti={vefur.grasavis.lestur.draga} auka />
            </div>
          )}
        </div>
      </section>
    </Rammi>,
  )
})

opinbert.post('/grasavis/draga', async (c) => {
  const form = await c.req.parseBody()
  const fra = typeof form.fra === 'string' ? form.fra : ''
  const db = c.env.DB
  const [spil] = (await slembispil(db, 1, fra)).concat(await slembispil(db, 1))
  c.header('Cache-Control', 'no-store')
  return c.redirect(spil ? `/grasavis/${spil}` : '/grasavis', 303)
})

opinbert.get('/grasavis/:slug', async (c) => {
  const db = c.env.DB
  const [t, vm, s] = await Promise.all([
    saekjaTexta(db),
    saekjaVefmyndir(db),
    db
      .prepare(
        `SELECT s.*, t.slug AS tegund_slug, t.heiti, t.latneskt_heiti, t.sida, t.stada AS tegund_stada, t.forsidumynd_id
         FROM spil s JOIN tegundir t ON t.id = s.tegund_id WHERE s.slug = ? AND s.stada = 'birt'`,
      )
      .bind(c.req.param('slug'))
      .first<Rod>()
      .then((x) => thydaSpil(x)),
  ])
  if (!s) return ekkiFundid(c, t)
  const myndir = await myndirEftirId(db, [s.mynd_id ?? s.forsidumynd_id])
  const mynd = myndir.get(s.mynd_id ?? s.forsidumynd_id)
  const jurtabok = s.sida === 1 && s.tegund_stada === 'birt'
  return c.html(
    <Rammi deila t={t} titill={vefur.grasavis.titill(s.heiti, s.thema)} virk="grasavis" lysing={s.heilraedi}>
      <section class="flotur grasavis-svid">
        <div class="innri">
          <p class="midi">{vefur.sidur.grasavis}</p>
          <div class="spil-stokkur">
            <Spil s={s} mynd={mynd} bakmynd={vm.get('grasavis.bakhlid' as VefmyndaLykill)} />
          </div>
          <div class="spil-takkar">
            <Dragaform texti={vefur.grasavis.annad} fra={s.slug} />
            <Lestrarform texti={vefur.grasavis.lestur.draga} auka />
            {jurtabok && (
              <a class="tengill vidmot" href={`/jurtir/${s.tegund_slug}`}>
                {vefur.grasavis.jurtabok(s.heiti)} →
              </a>
            )}
          </div>
          {mynd?.hofundur && (
            <p class="smatt aukatexti spil-tilvisun">
              <MyndTilvisun mynd={mynd} />
            </p>
          )}
        </div>
      </section>
    </Rammi>,
  )
})

// --- Gamlar jurtabækur ------------------------------------------------------------

function Bokaleit(props: { q: string; bok?: BokSlug; merki: string }) {
  const B = vefur.baekur
  return (
    <form class="leitarform" action={props.bok ? `/baekur/${props.bok}` : '/baekur'} method="get" role="search">
      <label class="visually-hidden" for="bok-q">{props.merki}</label>
      <input id="bok-q" type="search" name="q" value={props.q} placeholder={props.merki} maxlength={MEST_LEITARORD} />
      <button class="takki" type="submit">{B.leitHnappur}</button>
    </form>
  )
}

function Bokarnidurstodur(props: { q: string; svar: Awaited<ReturnType<typeof leitaIBokum>>; synaBok: boolean }) {
  const B = vefur.baekur
  const { nidurstodur, fleiri } = props.svar
  if (!props.q) return null
  if (!nidurstodur.length)
    return (
      <div class="bokaleit-svar">
        <p class="inngangur">{B.ekkert(props.q)}</p>
        <p class="aukatexti">{B.abending}</p>
      </div>
    )
  return (
    <div class="bokaleit-svar">
      <p class="vidmot aukatexti">{B.fjoldi(nidurstodur.length, fleiri)}</p>
      <ul class="listi leitarlisti bokaleit-listi">
        {nidurstodur.map((n) => {
          const bok = finnaBok(n.bok)!
          return (
            <li>
              <a class="rod" href={`/baekur/${bok.slug}/s/${n.sida}?q=${encodeURIComponent(props.q)}#m`}>
                <div>
                  <p class="smatt aukatexti vidmot">
                    {props.synaBok ? `${B.um[n.bok].titill} · ` : ''}
                    {B.sida(n.sida)}
                  </p>
                  <p class="utdrattur">{n.utdrattur.map((h) => (h.merkt ? <mark>{h.texti}</mark> : h.texti))}</p>
                </div>
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Kynningarmyndband bókar: smámynd sem vísar á YouTube. Ekkert er sótt frá YouTube nema smellt sé. */
function Kynningarmyndband(props: { slug: string }) {
  const M = vefur.baekur.myndband
  const m = M.listi[props.slug]
  if (!m) return null
  return (
    <figure class="kynningarmyndband">
      <a href={m.slod} rel="noopener" target="_blank" aria-label={`${M.horfa}: ${m.titill} (${M.aYoutube})`}>
        <img src={m.mynd} alt="" width={m.breidd} height={m.haed} loading="lazy" />
        <span class="kynningarmyndband-spila" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="40" height="40"><path d="M9 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
        </span>
      </a>
      <figcaption class="vidmot smatt">
        <span class="midi">{M.merki}</span> {m.titill} · <a class="tengill" href={m.slod} rel="noopener" target="_blank">{M.aYoutube} ↗</a>
      </figcaption>
    </figure>
  )
}

function Bokarspjald(props: { slug: BokSlug; tengill?: boolean }) {
  const B = vefur.baekur
  const bok = finnaBok(props.slug)!
  const um = B.um[props.slug]
  const mynd = <img src={bok.titilsida.slod} alt={B.titilsida(um.titill)} width={bok.titilsida.breidd} height={bok.titilsida.haed} loading="lazy" />
  return (
    <article class="bok">
      <div class="bok-kapa">{props.tengill ? <a href={`/baekur/${bok.slug}`}>{mynd}</a> : mynd}</div>
      <div class="bok-um">
        <p class="midi">
          {um.hofundur} · {um.ar}
        </p>
        {props.tengill ? (
          <h2>
            <a href={`/baekur/${bok.slug}`}>{um.titill}</a>
          </h2>
        ) : (
          <h1>{um.titill}</h1>
        )}
        {um.fulltHeiti !== um.titill && <p class="bok-fullt-heiti">{um.fulltHeiti}</p>}
        <p>{um.lysing}</p>
        <p class="smatt aukatexti">
          {um.utgafa} {B.sidurFjoldi(bok.sidur)}.
        </p>
        <div class="bok-takkar">
          <a class="takki" href={`/baekur/${bok.slug}/texti`}>
            {B.lesaTexta}
          </a>
          {props.tengill ? (
            <>
              <a class="takki auka" href={`/baekur/${bok.slug}`}>
                {B.lesa}
              </a>
              <a class="tengill vidmot" href={bok.pdf}>
                {B.saekjaTengill(bok.mb)}
              </a>
            </>
          ) : (
            <a class="takki auka" href={bok.pdf}>
              {B.saekja(bok.mb)}
            </a>
          )}
          {'uppruni' in bok && (
            <a class="tengill vidmot" href={bok.uppruni.slod}>
              {B.uppruni[bok.uppruni.merki]} →
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

opinbert.get('/baekur', async (c) => {
  const db = c.env.DB
  const B = vefur.baekur
  const fl = c.req.query('flokkur')
  const listaflokkur = fl === 'nyrri' || fl === 'fraedirit' ? fl : null
  const vefir = fl === 'vefir'
  const nyrri = listaflokkur !== null || vefir
  const L = listaflokkur ? B[listaflokkur] : B.nyrri
  const q = nyrri ? '' : (c.req.query('q') ?? '').trim().slice(0, MEST_LEITARORD)
  const [t, svar] = await Promise.all([saekjaTexta(db), nyrri ? null : leitaIBokum(db, q)])
  const flipar = (
    <nav class="flipar vidmot" aria-label={B.flokkarMerki}>
      <a href="/baekur" aria-current={nyrri ? undefined : 'page'}>
        {B.flokkar.gamlar} <span class="fjoldi">{gamlarBaekur.length}</span>
      </a>
      <a href="/baekur?flokkur=fraedirit" aria-current={listaflokkur === 'fraedirit' ? 'page' : undefined}>
        {B.flokkar.fraedirit} <span class="fjoldi">{B.fraedirit.listi.length}</span>
      </a>
      <a href="/baekur?flokkur=nyrri" aria-current={listaflokkur === 'nyrri' ? 'page' : undefined}>
        {B.flokkar.nyrri} <span class="fjoldi">{B.nyrri.listi.length}</span>
      </a>
      <a href="/baekur?flokkur=vefir" aria-current={vefir ? 'page' : undefined}>
        {B.flokkar.vefir} <span class="fjoldi">{B.vefir.listi.length}</span>
      </a>
    </nav>
  )
  if (vefir)
    return c.html(
      <Rammi t={t} titill={B.vefir.titill} lysing={B.vefir.inngangur} virk="baekur">
        <section class="efnishaus">
          <div class="innri">
            {flipar}
            <h1>{B.vefir.titill}</h1>
            <p class="inngangur">{B.vefir.inngangur}</p>
          </div>
        </section>
        <section class="flotur">
          <div class="innri">
            <ul class="jurtavefir">
              {B.vefir.listi.map((v) => (
                <li>
                  <h2>
                    <a class="tengill" href={v.slod} rel="noopener">{v.titill}</a>
                  </h2>
                  <p class="vidmot smatt aukatexti">{v.hver}</p>
                  <p>{v.lysing}</p>
                  <p class="vidmot smatt">
                    <a class="tengill" href={v.slod} rel="noopener">{`${B.vefir.opna}: ${new URL(v.slod).hostname.replace(/^www\./, '')} ↗`}</a>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Rammi>,
    )
  if (nyrri)
    return c.html(
      <Rammi deila={listaflokkur === 'fraedirit' ? true : undefined} t={t} titill={L.titill} lysing={L.inngangur} virk="baekur">
        <section class="efnishaus">
          <div class="innri">
            {flipar}
            <h1>{L.titill}</h1>
            <p class="inngangur">{L.inngangur}</p>
          </div>
        </section>
        <section class="flotur">
          <div class="innri">
            <ul class="nyrri-baekur">
              {(L.listi as readonly { titill: string; hofundur: string; ar: string; lysing: string; slod: string; hvar: string; mynd: string; staerd?: string }[]).map((b) => (
                <li>
                  <a class="nyrri-kapa" href={b.slod} rel="noopener" tabindex={-1} aria-hidden="true">
                    <img src={b.mynd} alt="" loading="lazy" width="120" />
                  </a>
                  <h2>
                    <a class="tengill" href={b.slod} rel="noopener">
                      {b.titill}
                    </a>
                  </h2>
                  <p class="vidmot smatt">
                    {b.hofundur}
                    {b.ar ? ` · ${b.ar}` : ''}
                  </p>
                  <p>{b.lysing}</p>
                  <p class="vidmot smatt">
                    <a class="tengill" href={b.slod} rel="noopener">
                      {L.opna}{b.hvar ? `: ${b.hvar} ↗` : b.staerd ? ` · ${b.staerd}` : ''}
                    </a>
                  </p>
                  {(() => {
                    const m = vefur.baekur.myndband.listi[b.slod.replace('/baekur/', '')]
                    return m ? (
                      <p class="vidmot smatt">
                        <a class="tengill" href={m.slod} rel="noopener" target="_blank">{`▶ ${vefur.baekur.myndband.horfa} (${vefur.baekur.myndband.aYoutube}) ↗`}</a>
                      </p>
                    ) : null
                  })()}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Rammi>,
    )
  return c.html(
    <Rammi t={t} titill={q ? `${B.titill}: ${q}` : B.titill} lysing={B.inngangur} virk="baekur">
      <section class="efnishaus">
        <div class="innri">
          {flipar}
          <h1>{B.titill}</h1>
          <p class="inngangur">{B.inngangur}</p>
          <Bokaleit q={q} merki={B.leitReitur} />
          <Bokarnidurstodur q={q} svar={svar!} synaBok />
        </div>
      </section>
      <section class="flotur">
        <div class="innri baekur">
          {gamlarBaekur.map((b) => (
            <Bokarspjald slug={b.slug} tengill />
          ))}
          <p class="smatt aukatexti">{B.heimild}</p>
          <p>
            <a class="tengill vidmot" href="/greinar/grasnytjar-og-islenzk-grasafraedi-tvaer-gamlar-jurtabaekur">
              {B.grein} →
            </a>
          </p>
          <p>
            <a class="tengill vidmot" href="/baekur?flokkur=nyrri">
              {B.nyrri.titill} →
            </a>
          </p>
        </div>
      </section>
    </Rammi>,
  )
})

opinbert.get('/baekur/:slug', async (c) => {
  const db = c.env.DB
  const B = vefur.baekur
  const bok = finnaBok(c.req.param('slug'))
  const q = (c.req.query('q') ?? '').trim().slice(0, MEST_LEITARORD)
  const [t, svar] = await Promise.all([saekjaTexta(db), bok ? leitaIBokum(db, q, bok.slug) : null])
  if (!bok || !svar) return ekkiFundid(c, t)
  const um = B.um[bok.slug]
  return c.html(
    <Rammi deila t={t} titill={q ? `${um.titill}: ${q}` : `${um.titill} (${um.ar})`} lysing={um.lysing} virk="baekur">
      <section class="flotur bok-svid">
        <div class="innri">
          <p class="vidmot">
            <a class="tengill" href={'flokkur' in bok ? '/baekur?flokkur=fraedirit' : '/baekur'}>
              ← {'flokkur' in bok ? B.flokkar.fraedirit : B.allar}
            </a>
          </p>
          <Bokarspjald slug={bok.slug} />
          <Kynningarmyndband slug={bok.slug} />
        </div>
      </section>
      <section class="flotur ljost-2">
        <div class="innri">
          <h2 class="bokaleit-titill">{B.leitReiturBok(um.titill)}</h2>
          <Bokaleit q={q} bok={bok.slug} merki={B.leitReiturBok(um.titill)} />
          {q ? <Bokarnidurstodur q={q} svar={svar} synaBok={false} /> : <p class="aukatexti">{B.abending}</p>}
          <p class="smatt aukatexti">{B.stor}</p>
          <p class="smatt aukatexti">{B.heimild}</p>
        </div>
      </section>
    </Rammi>,
  )
})

/** Málsgreinar einnar síðu, með leitarorð merkt. Fyrsta merkta orðið fær id="m" svo tengill geti hoppað þangað. */
function Bokartexti(props: { texti: string; ord: string[]; merki?: { fyrst: boolean } }) {
  const m = props.merki ?? { fyrst: true }
  const hluti = (h: Hluti) => {
    if (!h.merkt) return h.texti
    if (!m.fyrst) return <mark>{h.texti}</mark>
    m.fyrst = false
    return <mark id="m">{h.texti}</mark>
  }
  return (
    <>
      {props.texti.split('\n\n').map((mg) => (
        <p>{merkja(mg, props.ord, bokaleitartexti).map(hluti)}</p>
      ))}
    </>
  )
}

function Siduflakk(props: { bok: Bok; sida: number; q: string; bara_form?: boolean }) {
  const B = vefur.baekur
  const { bok, sida, q } = props
  const slod = (n: number) => `/baekur/${bok.slug}/s/${n}${q ? `?q=${encodeURIComponent(q)}` : ''}`
  return (
    <nav class="siduflakk vidmot" aria-label={B.sidaAf(sida, bok.sidur)}>
      {!props.bara_form && (sida > 1 ? <a class="tengill" href={slod(sida - 1)} rel="prev">{B.fyrri}</a> : <span />)}
      <form action={`/baekur/${bok.slug}/${props.bara_form ? 'texti' : 's'}`} method="get">
        <label for={`sida-${sida}`}>{B.faraASidu}</label>
        <input id={`sida-${sida}`} type="number" name="sida" min={1} max={bok.sidur} value={String(sida)} inputmode="numeric" />
        {q && <input type="hidden" name="q" value={q} />}
        <button class="takki auka" type="submit">{B.fara}</button>
      </form>
      {!props.bara_form && (sida < bok.sidur ? <a class="tengill" href={slod(sida + 1)} rel="next">{B.naesta}</a> : <span />)}
    </nav>
  )
}

/** Eyðublaðið „Fara á síðu“ sendir ?sida=N hingað; virkar án JavaScript. */
opinbert.get('/baekur/:slug/s', async (c) => {
  const bok = finnaBok(c.req.param('slug'))
  if (!bok) return ekkiFundid(c, await saekjaTexta(c.env.DB))
  const n = Math.min(bok.sidur, Math.max(1, Number.parseInt(c.req.query('sida') ?? '1', 10) || 1))
  const q = (c.req.query('q') ?? '').trim().slice(0, MEST_LEITARORD)
  return c.redirect(`/baekur/${bok.slug}/s/${n}${q ? `?q=${encodeURIComponent(q)}` : ''}`, 303)
})

opinbert.get('/baekur/:slug/s/:sida', async (c) => {
  const db = c.env.DB
  const B = vefur.baekur
  const bok = finnaBok(c.req.param('slug'))
  const sida = Number(c.req.param('sida'))
  if (!bok || !Number.isInteger(sida) || sida < 1 || sida > bok.sidur) return ekkiFundid(c, await saekjaTexta(db))
  const q = (c.req.query('q') ?? '').trim().slice(0, MEST_LEITARORD)
  const [t, texti] = await Promise.all([saekjaTexta(db), saekjaBokarsidu(db, bok.slug, sida)])
  const um = B.um[bok.slug]
  return c.html(
    <Rammi t={t} titill={`${um.titill} (${um.ar}), ${B.sida(sida).toLowerCase()}`} lysing={um.lysing} virk="baekur">
      <section class="flotur bok-lestur">
        <div class="innri">
          <p class="vidmot bok-lestur-slod">
            <a class="tengill" href={`/baekur/${bok.slug}`}>← {um.titill}</a>
            {q && <a class="tengill" href={`/baekur/${bok.slug}?q=${encodeURIComponent(q)}`}>{B.afturILeit(q)}</a>}
          </p>
          <p class="midi">{um.hofundur} · {um.ar}</p>
          <h1 class="bok-lestur-titill">{um.titill}</h1>
          <p class="vidmot aukatexti">{B.sidaAf(sida, bok.sidur)}</p>
          <Siduflakk bok={bok} sida={sida} q={q} />
          <article class="bokartexti" lang="is">
            {texti?.trim() ? <Bokartexti texti={texti} ord={bokaleitarord(q)} /> : <p class="aukatexti">{B.audSida}</p>}
          </article>
          <Siduflakk bok={bok} sida={sida} q={q} />
          <p class="bok-lestur-tenglar vidmot">
            <a class="tengill" href={`${bok.pdf}#page=${sida}`}>{B.opnaSidu}</a>
            <a class="tengill" href={`/baekur/${bok.slug}/texti#s-${sida}`}>{B.allurTextinn}</a>
          </p>
          <p class="smatt aukatexti">{B.textiAbending}</p>
        </div>
      </section>
    </Rammi>,
  )
})

opinbert.get('/baekur/:slug/texti', async (c) => {
  const db = c.env.DB
  const B = vefur.baekur
  const bok = finnaBok(c.req.param('slug'))
  if (!bok) return ekkiFundid(c, await saekjaTexta(db))
  // „Fara á síðu“ án JavaScript: ?sida=N vísar á akkeri síðunnar í textanum.
  const sidaQ = c.req.query('sida')
  if (sidaQ !== undefined) {
    const n = Math.min(bok.sidur, Math.max(1, Number.parseInt(sidaQ, 10) || 1))
    return c.redirect(`/baekur/${bok.slug}/texti#s-${n}`, 303)
  }
  const [t, sidur] = await Promise.all([saekjaTexta(db), saekjaBokartexta(db, bok.slug)])
  const textar = new Map(sidur.map((s) => [s.sida, s.texti]))
  const um = B.um[bok.slug]
  return c.html(
    <Rammi t={t} titill={B.textiTitill(um.titill)} lysing={um.lysing} virk="baekur">
      <section class="flotur bok-lestur">
        <div class="innri">
          <p class="vidmot bok-lestur-slod">
            <a class="tengill" href={`/baekur/${bok.slug}`}>← {um.titill}</a>
          </p>
          <p class="midi">{um.hofundur} · {um.ar}</p>
          <h1 class="bok-lestur-titill">{um.titill}</h1>
          <p class="inngangur">{B.textiInngangur(bok.sidur)}</p>
          <p class="smatt aukatexti">{B.textiAbending}</p>
          <Siduflakk bok={bok} sida={1} q="" bara_form />
          <div class="bokartexti" lang="is">
            {/* Allar síður bókarinnar, líka auðar, svo akkerið #s-N sé alltaf til. */}
            {Array.from({ length: bok.sidur }, (_, i) => ({ sida: i + 1, texti: textar.get(i + 1) ?? '' })).map((s) => (
                <section class="bokarsida" id={`s-${s.sida}`} aria-label={B.sida(s.sida)}>
                  <p class="bokarsida-nr vidmot">
                    <a href={`/baekur/${bok.slug}/s/${s.sida}`}>{B.sida(s.sida)}</a>
                    <a href={`${bok.pdf}#page=${s.sida}`}>{B.pdf}</a>
                  </p>
                  {s.texti.trim() ? <Bokartexti texti={s.texti} ord={[]} /> : <p class="aukatexti">{B.audSida}</p>}
                </section>
            ))}
          </div>
        </div>
      </section>
    </Rammi>,
  )
})

// --- Leit --------------------------------------------------------------------

/** Allt birt efni sem leitarskjöl. */
async function leitarskjol(db: D1Database): Promise<Skjal[]> {
  const [teg, upp, gr, dag] = await db.batch<Rod>([
    db.prepare("SELECT slug, heiti, latneskt_heiti, onnur_heiti, stutt_lysing, inngangur_md, einkenni_md, busvaedi_md, varast_md, frodleikur_md, forsidumynd_id FROM tegundir WHERE stada = 'birt'"),
    db.prepare("SELECT slug, titill, inngangur_md, hraefni_md, adferd_md, forsidumynd_id FROM uppskriftir WHERE stada = 'birt'"),
    db.prepare("SELECT slug, titill, inngangur_md, meginmal_md, forsidumynd_id FROM greinar WHERE stada = 'birt'"),
    db.prepare("SELECT id, dags, stadur, texti_md, mynd_id FROM dagbok WHERE stada = 'birt'"),
  ])
  const t = (...a: (string | null | undefined)[]) => a.map(hreinnTexti).filter(Boolean).join(' ')
  // Á ensku er leitað í þýddu efni; tegundir líka eftir latínu og íslenskum heitum.
  const en = enska()
  return [
    ...thyda(teg.results).map((r): Skjal => ({
      flokkur: 'jurtir', slod: `/jurtir/${r.slug}`, titill: r.heiti, auka: [r.latneskt_heiti, r.onnur_heiti].filter(Boolean).join(' '),
      texti: t(r.stutt_lysing, r.inngangur_md, r.einkenni_md, r.busvaedi_md, r.varast_md, r.frodleikur_md), mynd_id: r.forsidumynd_id,
    })),
    ...thydaEfnislista('uppskriftir', upp.results).map((r): Skjal => ({
      flokkur: 'uppskriftir', slod: `/uppskriftir/${r.slug}`, titill: r.titill, texti: t(r.inngangur_md, r.hraefni_md, r.adferd_md), mynd_id: r.forsidumynd_id,
    })),
    ...thydaEfnislista('greinar', gr.results).map((r): Skjal => ({
      flokkur: 'greinar', slod: `/greinar/${r.slug}`, titill: r.titill, texti: t(r.inngangur_md, r.meginmal_md), mynd_id: r.forsidumynd_id,
    })),
    ...(en ? [] : dag.results).map((r): Skjal => ({
      flokkur: 'grasakarfan', slod: `/grasakarfan#faersla-${r.id}`, titill: dagsetning(r.dags) + (r.stadur ? ` · ${r.stadur}` : ''),
      auka: r.stadur, texti: t(r.texti_md), mynd_id: r.mynd_id,
    })),
  ]
}

opinbert.get('/leit', async (c) => {
  const db = c.env.DB
  const q = (c.req.query('q') ?? '').trim().slice(0, MEST_LEITARORD)
  const [t, skjol] = await Promise.all([saekjaTexta(db), q ? leitarskjol(db) : Promise.resolve([])])
  const nidurstodur = q ? leita(skjol, q) : []
  const myndir = await myndirEftirId(db, nidurstodur.map((n) => n.mynd_id))
  const L = vefur.leit
  return c.html(
    <Rammi t={t} titill={q ? `${L.titill}: ${q}` : L.titill}>
      <section class="efnishaus">
        <div class="innri">
          <h1>{L.titill}</h1>
          <form class="leitarform" action="/leit" method="get" role="search">
            <label class="visually-hidden" for="leit-q">{L.reitur}</label>
            <input id="leit-q" type="search" name="q" value={q} placeholder={L.reitur} maxlength={MEST_LEITARORD} autofocus={!q} />
            <button class="takki" type="submit">{L.hnappur}</button>
          </form>
          <p class="inngangur">{q ? (nidurstodur.length ? L.fjoldi(nidurstodur.length, q) : L.ekkert(q)) : L.inngangur}</p>
          {q && !nidurstodur.length && <p class="aukatexti">{L.abending}</p>}
          {q && !enska() && (
            <p>
              <a class="tengill vidmot" href={`/baekur?q=${encodeURIComponent(q)}`}>
                {L.baekur(q)} →
              </a>
            </p>
          )}
        </div>
      </section>
      {nidurstodur.length > 0 && (
        <section class="flotur leitarnidurstodur">
          <div class="innri">
            <ul class="listi leitarlisti">
              {nidurstodur.map((n) => (
                <li>
                  <a class="rod" href={n.slod}>
                    <div class="smamynd"><MyndTag mynd={myndir.get(n.mynd_id ?? -1)} litil /></div>
                    <div>
                      <p class="smatt aukatexti vidmot">{L.flokkar[n.flokkur]}</p>
                      <h3>{n.titill}</h3>
                      {n.utdrattur.length > 0 && (
                        <p class="utdrattur">{n.utdrattur.map((h) => (h.merkt ? <mark>{h.texti}</mark> : h.texti))}</p>
                      )}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </Rammi>,
  )
})

opinbert.get('/myndaheimildir', async (c) => {
  const db = c.env.DB
  const [t, r] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT * FROM myndir WHERE hofundur IS NOT NULL AND hofundur != '' ORDER BY alt").all<Mynd>(),
  ])
  return c.html(
    <Rammi t={t} titill={vefur.myndaheimildir} breyta="/admin/myndasafn">
      <ListaHaus titill={vefur.myndaheimildir} inngangur={vefur.myndaheimildirInngangur} />
      <section class="flotur">
        <div class="innri">
          <ul class="listi">
            {r.results.map((m) => (
              <li>
                <div class="rod">
                  <div class="smamynd"><MyndTag mynd={m} litil /></div>
                  <div>
                    <p class="vidmot">{m.alt}</p>
                    <MyndTilvisun mynd={m} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Rammi>,
  )
})
