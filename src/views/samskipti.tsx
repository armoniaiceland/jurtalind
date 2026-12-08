// Einingar fyrir samskipti við lesendur (SPEC.md, 6h): formhlutar, Turnstile og listar yfir
// samþykkt efni. Texti lesenda er alltaf venjulegur texti (JSX escape-ar hann); línuskil
// haldast með CSS (`white-space: pre-line`). Svör grasakonunnar eru Markdown hennar.

import type { Child } from 'hono/jsx'
import { vefur } from '../i18n/is'
import type { Villur } from '../lib/samskipti'
import { Md } from './vefur'

const S = vefur.samskipti

export type Lesendatexti = { id: number; nafn: string | null; texti: string; svar_md?: string | null; dags: string }

export function dagsetningStutt(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${d}.${m}.${a}`
}

function villuTexti(v: Villur[string] | undefined): string | undefined {
  return v ? S.villur[v] : undefined
}

/** Merki, reitur og villa. `born` er inntakið sjálft. */
export function Formreitur(props: { id: string; merki: string; villa?: Villur[string]; hjalp?: string; children: Child }) {
  const villa = villuTexti(props.villa)
  return (
    <div class={`reitur${villa ? ' villa-reitur' : ''}`}>
      <label for={props.id}>{props.merki}</label>
      {props.children}
      {props.hjalp && <p class="hjalp">{props.hjalp}</p>}
      {villa && (
        <p class="villa" id={`${props.id}-villa`}>
          {villa}
        </p>
      )}
    </div>
  )
}

/** Gildra fyrir róbóta: reitur sem fólk sér ekki. Ef hann er fylltur út er innsendingu hent. */
export function Gildra() {
  return (
    <div class="gildra" aria-hidden="true">
      <label>
        Vefsíða
        <input type="text" name="vefsida" tabindex={-1} autocomplete="off" />
      </label>
    </div>
  )
}

export function Turnstile(props: { sitekey?: string }) {
  if (!props.sitekey) return null
  return (
    <>
      <div class="cf-turnstile" data-sitekey={props.sitekey} data-language="is" data-theme="light"></div>
      <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
      <noscript>
        <p class="hjalp">{S.jsVantar}</p>
      </noscript>
    </>
  )
}

/** Samþykki, yfirferðartexti, ruslvörn og hnappur: neðst í hverju formi lesenda. */
export function Formlok(props: { sitekey?: string; villur: Villur; hnappur: string }) {
  return (
    <>
      <div class={`reitur${props.villur.samthykki ? ' villa-reitur' : ''}`}>
        <label class="gatreitur">
          <input type="checkbox" name="samthykki" value="1" required />
          <span>{S.samthykki}</span>
        </label>
        {props.villur.samthykki && <p class="villa">{S.villur.samthykki}</p>}
      </div>
      <p class="hjalp">
        {S.yfirferd}{' '}
        <a class="tengill" href="/personuvernd">{S.personuvernd}</a>
      </p>
      <Gildra />
      <Turnstile sitekey={props.sitekey} />
      {props.villur.turnstile && <p class="villa">{S.villur.turnstile}</p>}
      {props.villur.takmork && <p class="villa">{S.villur.takmork}</p>}
      <div>
        <button class="takki" type="submit">{props.hnappur}</button>
      </div>
    </>
  )
}

/** Ein færsla frá lesanda, með svari grasakonunnar ef það er til. */
export function Lesendafaersla(props: { f: Lesendatexti; yfirskrift?: string; jurt?: { slod: string; heiti: string } | null; class?: string }) {
  const { f } = props
  return (
    <li class={`lesendafaersla ${props.class ?? ''}`} id={`l-${f.id}`}>
      <p class="lesendafaersla-haus vidmot">
        <span>{props.yfirskrift ?? (f.nafn || S.nafnlaust)}</span>
        <time datetime={f.dags.slice(0, 10)}>{dagsetningStutt(f.dags)}</time>
      </p>
      <p class="lesendatexti">{f.texti}</p>
      {props.jurt && (
        <p class="vidmot lesendafaersla-jurt">
          <a class="tengill" href={props.jurt.slod}>{props.jurt.heiti}</a>
        </p>
      )}
      {f.svar_md && (
        <div class="svar">
          <p class="vidmot svar-merki">{S.svarGrasakonunnar}</p>
          <Md texti={f.svar_md} />
        </div>
      )}
    </li>
  )
}

export function Lokad() {
  return <p class="aukatexti">{S.lokad}</p>
}

/** Athugasemdir neðst á grein, uppskrift eða tegundarsíðu: listinn og formið. */
export function Athugasemdir(props: {
  efni: 'grein' | 'uppskrift' | 'tegund'
  efniId: number
  radir: Lesendatexti[]
  opid: boolean
  sitekey?: string
  gildi?: { nafn?: string; texti?: string }
  villur?: Villur
}) {
  const A = vefur.athugasemdir
  const villur = props.villur ?? {}
  return (
    <section class="meginmal athugasemdir" id="athugasemdir">
      <h2>{A.titill}</h2>
      {props.radir.length ? (
        <ol class="lesendalisti">
          {props.radir.map((f) => (
            <Lesendafaersla f={f} />
          ))}
        </ol>
      ) : (
        <p class="aukatexti">{A.ekkertEnn}</p>
      )}
      <h3>{A.skrifa}</h3>
      {props.opid ? (
        <form class="form lesendaform" method="post" action="/athugasemd">
          <input type="hidden" name="efni" value={props.efni} />
          <input type="hidden" name="efni_id" value={String(props.efniId)} />
          <Formreitur id="a-texti" merki={A.texti} villa={villur.texti}>
            <textarea id="a-texti" name="texti" required maxlength={3000}>{props.gildi?.texti ?? ''}</textarea>
          </Formreitur>
          <Formreitur id="a-nafn" merki={S.nafn} villa={villur.nafn}>
            <input id="a-nafn" type="text" name="nafn" value={props.gildi?.nafn ?? ''} maxlength={80} autocomplete="name" />
          </Formreitur>
          <Formlok sitekey={props.sitekey} villur={villur} hnappur={A.senda} />
        </form>
      ) : (
        <Lokad />
      )}
    </section>
  )
}

/**
 * „Taktu þátt“ á forsíðunni: hringmerki sem snýst, hnappar á /spurningar og /innsending og
 * nýjasta svar grasakonunnar ef það er til.
 */
export function TaktuThatt(props: {
  merki: string
  titill: string
  texti: string
  svar?: { id: number; nafn: string | null; spurning: string; svar_md: string; birt_at: string } | null
}) {
  const T = vefur.taktuThatt
  const s = props.svar
  return (
    <section class="flotur dokkt korn renna-inn taktu-thatt">
      <div class="innri kafli">
        <div>
          <p class="midi">{props.merki}</p>
          <h2>{props.titill}</h2>
          <svg class="hringmerki taktu-thatt-merki" viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <path id="hringur-thatt" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
            </defs>
            <g class="hringmerki-texti">
              <text textLength="485" lengthAdjust="spacing">
                <textPath href="#hringur-thatt">{T.hringur.toUpperCase()}</textPath>
              </text>
            </g>
            <text class="taktu-thatt-spurning" x="100" y="100" text-anchor="middle" dominant-baseline="central">?</text>
          </svg>
        </div>
        <div>
          <p class="inngangur">{props.texti}</p>
          <div class="taktu-thatt-hnappar">
            <a class="takki" href="/spurningar">{T.spyrja}</a>
            <a class="takki auka" href="/innsending">{T.segjaFra}</a>
          </div>
          {s && (
            <div class="taktu-thatt-svar">
              <p class="vidmot svar-merki">{T.nyjastaSvar}</p>
              <ol class="lesendalisti">
                <Lesendafaersla f={{ id: s.id, nafn: s.nafn, texti: s.spurning, svar_md: s.svar_md, dags: s.birt_at }} yfirskrift={vefur.spurningar.spyr(s.nafn || S.nafnlaust)} />
              </ol>
              <p>
                <a class="tengill vidmot" href="/spurningar">{`${T.fleiriSvor} →`}</a>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
