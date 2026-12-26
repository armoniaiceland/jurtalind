import type { Child } from 'hono/jsx'
import { raw } from 'hono/html'
import { enska, leitarvelarSidurEn, leitarvelarSidurIs, manudirStutt, onnurSlod, tungumal, vefur } from '../i18n'
import { md } from '../lib/markdown'
import { getContext } from 'hono/context-storage'
import { aEkkiAdSkra, algild, jsonISkriftu, kanoniskSlod, SJALFGEFIN_MYND, VEFUR } from '../lib/seo'
import { myndSlod, type Mynd, type Textar } from '../lib/vefur'
import { Deila, Kynningar } from './deila'
import { Postlistagluggi } from './postlisti'
import { Merki } from './merki'
import { jurtabokarVerkfaeri, leikjaVerkfaeri, slodir, thatttakaVerkfaeri, type Verkfaeri } from './verkfaeri'

export type SidaLykill = keyof typeof vefur.sidur | 'forsida' | 'boka'

type Atridi = [lykill: string, heiti: string, slod: string]

const ISL_VALMYND: [keyof typeof vefur.sidur, string][] = [
  ['jurtir', '/jurtir'],
  ['efni', '/greinar'],
  ['baekur', '/baekur'],
  ['grasavis', '/leikir'],
  ['takaThatt', '/taktu-thatt'],
]

/** Aðalvalmyndin á tungumáli beiðninnar. Á ensku eru aðeins síður sem eru til á ensku. */
function valmynd(): Atridi[] {
  if (enska())
    return [
      ['jurtir', vefur.sidur.jurtir, '/jurtir'],
      ['dagatal', vefur.verkfaeri.dagatal.titill, '/dagatal'],
      ['greina', vefur.verkfaeri.greina.titill, '/greina'],
      ['efni', vefur.sidur.efni, '/greinar'],
      ['grasavis', vefur.valmyndarheiti.grasavis ?? 'Games', '/leikir'],
    ]
  return ISL_VALMYND.map(([k, slod]) => [k, vefur.valmyndarheiti[k] ?? vefur.sidur[k], slod])
}

/** Undirtenglar í símavalmyndinni. Kortið er undir „Samfélaginu“ þar, en líka spjald í Jurtabókinni. */
function undirvalmynd(k: string): [string, string][] | undefined {
  if (enska()) return undefined
  switch (k) {
    case 'jurtir':
      return jurtabokarVerkfaeri.filter((k) => k !== 'kort').map(tengill)
    case 'baekur':
      return [
        [vefur.baekur.flokkar.gamlar, '/baekur'],
        [vefur.baekur.flokkar.fraedirit, '/baekur?flokkur=fraedirit'],
        [vefur.baekur.flokkar.nyrri, '/baekur?flokkur=nyrri'],
      ]
    case 'grasavis':
      return leikjaVerkfaeri.map(tengill)
    case 'takaThatt':
      return thatttakaVerkfaeri.map(tengill)
  }
  return undefined
}

function tengill(u: Verkfaeri): [string, string] {
  return [vefur.verkfaeri[u].titill, slodir[u]]
}

function Valmynd(props: { virk?: SidaLykill; class?: string; atridi?: Atridi[] }) {
  return (
    <nav class={`vidmot ${props.class ?? ''}`}>
      {(props.atridi ?? valmynd()).map(([k, heiti, slod]) => (
        <a href={slod} aria-current={props.virk === k ? 'page' : undefined}>
          {heiti}
        </a>
      ))}
    </nav>
  )
}

/** Símavalmyndin: aðalatriðin með undirtenglum, svo „Um“. */
function SimaValmynd(props: { virk?: SidaLykill }) {
  return (
    <nav class="vidmot">
      {[...valmynd(), ['um', vefur.sidur.um, '/um'] as Atridi].map(([k, heiti, slod]) => (
        <>
          <a href={slod} aria-current={props.virk === k ? 'page' : undefined}>{heiti}</a>
          {undirvalmynd(k) && (
            <ul class="undirvalmynd">
              {undirvalmynd(k)!.map(([titill, slod]) => (
                <li><a href={slod}>{titill}</a></li>
              ))}
            </ul>
          )}
        </>
      ))}
    </nav>
  )
}

function Leitarreitur(props: { class?: string; id: string }) {
  return (
    <form class={`haus-leit ${props.class ?? ''}`} action="/leit" method="get" role="search">
      <label class="visually-hidden" for={props.id}>{vefur.leit.reitur}</label>
      <button type="submit" aria-label={vefur.leit.hnappur}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
      </button>
      <input id={props.id} type="search" name="q" placeholder={vefur.leit.titill} maxlength={100} />
    </form>
  )
}

/**
 * Rammi opinbera vefsins. `breyta` er slóðin sem „Breyta“ í síðufæti vísar á (t.d. á
 * ritstjórnarform greinarinnar). Hún er sú sama fyrir alla gesti, svo síðan má vera í
 * skyndiminni; Cloudflare Access sér um innskráninguna á /admin.
 */
/** Tekur við kóðanum sjálfum eða öllu meta-merkinu sem Google/Bing gefa, og skilar aðeins kóðanum. */
export function stadfestingarkodi(gildi: string): string | undefined {
  const k = (gildi.match(/content=["']([^"']+)["']/)?.[1] ?? gildi).trim()
  return /^[A-Za-z0-9_-]{8,100}$/.test(k) ? k : undefined
}

export function Rammi(props: {
  titill?: string
  /** Villusíða (404): engin canonical-slóð og noindex. */
  villusida?: true
  /** Síða sem á ekki heima í leitarvélum (noindex, follow). */
  ekkiSkra?: true
  lysing?: string
  virk?: SidaLykill
  breyta?: string
  t: Textar
  /** Deilimynd (slóð á vefnum eða algild); annars sjálfgefin mynd vefsins. */
  mynd?: string
  /** og:type: 'article' fyrir greinar, uppskriftir og jurtir. */
  gerd?: 'website' | 'article'
  /** Skipulögð gögn (schema.org) fyrir síðuna. */
  gogn?: object | object[]
  /** Deilitakkar og kynningar neðst á síðunni; strengur er sérstakur deilitexti. */
  deila?: true | string
  children: Child
}) {
  let url: string | undefined
  try {
    url = getContext().req.url
  } catch {
    url = undefined
  }
  const en = enska()
  const innriSlod = url ? new URL(url).pathname : '/'
  // Leitarvélatitill og -lýsing yfirlitssíðu, aðeins án leitarstrengs (?flokkur=… o.s.frv.).
  const leit = url && !new URL(url).search ? (en ? leitarvelarSidurEn : leitarvelarSidurIs)[innriSlod] : undefined
  const sidutitill = leit?.titill ?? props.titill
  const titill = !sidutitill ? vefur.nafn : sidutitill.startsWith(vefur.nafn) ? sidutitill : `${sidutitill} · ${vefur.nafn}`
  const lysing = leit?.lysing ?? props.lysing ?? props.t('forsida.inngangur')
  // Á enska vefnum er síðan á /en…; innri slóðin er án þess.
  const kanonisk = url ? (en ? `${VEFUR}${innriSlod === '/' ? '/en' : `/en${innriSlod}`}${kanoniskSlod(url).slice(VEFUR.length + innriSlod.length)}` : kanoniskSlod(url)) : undefined
  const enskSlod = onnurSlod(innriSlod, 'is')
  const isl = { is: innriSlod, en: enskSlod }
  const ekkiSkra = props.villusida || props.ekkiSkra || (url ? aEkkiAdSkra(url) : false)
  const gogn = props.gogn ? (Array.isArray(props.gogn) ? props.gogn : [props.gogn]) : []
  return (
    <html lang={tungumal()}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{titill}</title>
        <meta name="description" content={lysing} />
        {ekkiSkra && <meta name="robots" content="noindex, follow" />}
        {kanonisk && !props.villusida && <link rel="canonical" href={kanonisk} />}
        <meta property="og:site_name" content={vefur.nafn} />
        <meta property="og:locale" content={en ? 'en_GB' : 'is_IS'} />
        {isl.en && <link rel="alternate" hreflang="is" href={algild(isl.is)} />}
        {isl.en && <link rel="alternate" hreflang="en" href={algild(isl.en)} />}
        {isl.en && <link rel="alternate" hreflang="x-default" href={algild(isl.is)} />}
        <meta property="og:type" content={props.gerd ?? 'website'} />
        <meta property="og:title" content={sidutitill ?? vefur.nafn} />
        <meta property="og:description" content={lysing} />
        {kanonisk && <meta property="og:url" content={kanonisk} />}
        <meta property="og:image" content={algild(props.mynd ?? SJALFGEFIN_MYND)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={sidutitill ?? vefur.nafn} />
        <meta name="twitter:description" content={lysing} />
        <meta name="twitter:image" content={algild(props.mynd ?? SJALFGEFIN_MYND)} />
        {stadfestingarkodi(props.t('seo.google')) && <meta name="google-site-verification" content={stadfestingarkodi(props.t('seo.google'))} />}
        {stadfestingarkodi(props.t('seo.bing')) && <meta name="msvalidate.01" content={stadfestingarkodi(props.t('seo.bing'))} />}
        {gogn.map((g) => (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonISkriftu({ '@context': 'https://schema.org', ...g }) }} />
        ))}
        <link rel="stylesheet" href="/style.css" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="alternate" type="application/rss+xml" title={vefur.sidur.grasakarfan} href="/grasakarfan/rss.xml" />
      </head>
      <body>
        <a class="skip vidmot" href="#efni">{vefur.farAdEfni}</a>
        <div class="efsta-rond vidmot">
          <div class="innri">
            {isl.en && (
              <nav class="tungumal" aria-label="Tungumál / Language">
                <a href={isl.is} hreflang="is" lang="is" data-is aria-current={en ? undefined : 'true'}>
                  <img src="/myndir/fani-is.svg" alt="Íslenska" width="25" height="18" />
                </a>
                <a href={isl.en} hreflang="en" lang="en" aria-current={en ? 'true' : undefined}>
                  <img src="/myndir/fani-gb.svg" alt="English" width="25" height="18" />
                </a>
              </nav>
            )}
            <a class="boka-tengill" href="/boka" aria-current={props.virk === 'boka' ? 'page' : undefined}>
              {vefur.timabokun.hnappur} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        <header class="haus">
          <div class="innri">
            <Merki />
            <Valmynd virk={props.virk} class="adal" />
            <Leitarreitur class="adal" id="haus-leit" />
            <details class="valmynd-simi">
              <summary aria-label={vefur.valmynd}>
                <svg class="hamborgari" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square">
                  <path class="opna" d="M3 6h18M3 12h18M3 18h18" />
                  <path class="loka" d="M5 5l14 14M19 5 5 19" />
                </svg>
              </summary>
              <div class="valmynd-simi-innri">
                <Leitarreitur id="haus-leit-simi" />
                <SimaValmynd virk={props.virk} />
              </div>
            </details>
          </div>
        </header>
        <main id="efni">
          {props.children}
          {props.deila && kanonisk && <Deila slod={kanonisk} titill={typeof props.deila === 'string' ? props.deila : props.titill ?? vefur.nafn} mynd={props.mynd} />}
          {props.deila && <Kynningar />}
          {props.deila && !en && <Postlistagluggi />}
        </main>
        <Fotur t={props.t} breyta={props.breyta ?? '/admin'} />
      </body>
    </html>
  )
}

function Fotur(props: { t: Textar; breyta: string }) {
  const f = vefur.fotur
  const ar = new Date().getFullYear()
  return (
    <footer class="fotur korn">
      <div class="innri">
        <div class="dalkar">
          <div class="fotur-merki">
            <p class="fyrirsogn utlina" aria-hidden="true">Jurtalind.</p>
            <p class="inngangur">{props.t('fotur.lysing')}</p>
          </div>
          <Valmynd class="fotur-valmynd" atridi={[...valmynd().filter(([k]) => k !== 'takaThatt'), ['um', vefur.sidur.um, '/um']]} />
          {!enska() && <div>
            <p class="vidmot"><a href="/taktu-thatt">{f.takaThatt}</a></p>
            <ul class="smatt">
              <li><a class="tengill" href="/spurningar">{f.spurdu}</a></li>
              <li><a class="tengill" href="/innsending">{f.segduFra}</a></li>
              <li><a class="tengill" href="/kort">{vefur.kort.titill}</a></li>
              <li><a class="tengill" href="/skra">{f.skra}</a></li>
              <li><a class="tengill" href="/postlisti">{vefur.postlisti.titill}</a></li>
            </ul>
          </div>}
          <div>
            <p class="vidmot">{f.samband}</p>
            <ul class="smatt">
              <li>
                <a class="fotur-armonia" href="https://armonia.is">
                  <img src="/myndir/armonia-logo-ljost.svg" alt={f.fyrirtaeki} width="484" height="120" />
                </a>
              </li>
              <li>
                <a class="tengill" href={`mailto:${f.netfang}`}>{f.netfang}</a>
              </li>
              <li>
                <a class="tengill" href="/boka">{vefur.timabokun.hnappur}</a>
              </li>
              <li>
                <a class="tengill" href="/grasalaeknir">{vefur.grasalaeknir.titill}</a>
              </li>
              <li>
                <a class="tengill" href="/nytjajurtir">{vefur.nytjajurtir.titill}</a>
              </li>
              <li>
                <a class="tengill" href="/eitradar-plontur">{vefur.eitradar.titill}</a>
              </li>
              <li>
                <a class="tengill" href="/fridadar-plontur">{vefur.fridadar.titill}</a>
              </li>
            </ul>
          </div>
        </div>
        <div class="nedst smatt">
          <span>{f.hofundarrettur(ar)}</span>
          <span>
            {f.smidad} <a class="tengill" href={f.vefsmidjaSlod}>{f.vefsmidja}</a>
          </span>
          <a class="tengill" href="/myndaheimildir">{f.myndaheimildir}</a>
          <a class="tengill" href="/s">{f.gottAdVita}</a>
          <a class="tengill" href="/personuvernd">{f.personuvernd}</a>
          <a class="tengill breyta" href={props.breyta} rel="nofollow">{f.breyta}</a>
        </div>
      </div>
    </footer>
  )
}

// --- Smáeiningar ----------------------------------------------------------

export function Md(props: { texti: string | null | undefined; class?: string }) {
  if (!props.texti) return null
  return <div class={props.class ?? 'meginmal'}>{raw(md(props.texti))}</div>
}

export function MyndTag(props: { mynd: Mynd | null | undefined; litil?: boolean; class?: string; lazy?: boolean; sizes?: string }) {
  const m = props.mynd
  if (!m) return null
  const key = props.litil && m.r2_key_litil ? m.r2_key_litil : m.r2_key
  // Símar sækja 600 px útgáfuna í stað stóru myndarinnar.
  const srcset = !props.litil && m.r2_key_litil && m.breidd && m.breidd > 600
    ? `${myndSlod(m.r2_key_litil)} 600w, ${myndSlod(m.r2_key)} ${m.breidd}w` : undefined
  return (
    <img
      class={props.class}
      src={myndSlod(key)}
      srcset={srcset}
      sizes={srcset ? props.sizes ?? '(max-width: 760px) 100vw, 1200px' : undefined}
      fetchpriority={props.lazy === false ? 'high' : undefined}
      alt={m.alt}
      width={props.litil ? undefined : m.breidd ?? undefined}
      height={props.litil ? undefined : m.haed ?? undefined}
      loading={props.lazy === false ? undefined : 'lazy'}
      decoding="async"
    />
  )
}

/** Tilvísun í höfund og leyfi myndar (CC BY / BY-SA krefjast hennar). */
export function MyndTilvisun(props: { mynd: Mynd | null | undefined }) {
  const m = props.mynd
  if (!m?.hofundur) return null
  const ytri = (s: string | null | undefined) => (s && /^https?:\/\//.test(s) ? s : undefined)
  return (
    <span class="tilvisun smatt">
      {vefur.mynd}: {ytri(m.heimild_slod) ? <a href={ytri(m.heimild_slod)} rel="noopener">{m.hofundur}</a> : m.hofundur}
      {m.leyfi && (
        <>
          {' · '}
          {ytri(m.leyfi_slod) ? <a href={ytri(m.leyfi_slod)} rel="noopener license">{m.leyfi}</a> : m.leyfi}
        </>
      )}
    </span>
  )
}

/** Stór mynd efst á efnissíðu, með tilvísun. */
export function Adalmynd(props: { mynd: Mynd | null | undefined }) {
  if (!props.mynd) return null
  return (
    <figure class="adalmynd">
      <MyndTag mynd={props.mynd} lazy={false} />
      {props.mynd.hofundur && (
        <figcaption>
          <MyndTilvisun mynd={props.mynd} />
        </figcaption>
      )}
    </figure>
  )
}

