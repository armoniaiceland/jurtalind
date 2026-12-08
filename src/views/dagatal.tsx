// Mánaðarkaflinn á forsíðunni: stór mánaðartala, hringmerki, jurtir í tínslu og ræma yfir árið.
// Forsmekkur að tínsludagatalinu (/dagatal, SPEC 6g). Allt í HTML og CSS, án JavaScript.

import { fornirManudir, manudir, manudirStutt, vefur } from '../i18n/is'
import type { Textar } from '../lib/vefur'
import { iTinsluNuna } from './vefur'

export type TinsluJurt = {
  slug: string
  heiti: string
  latneskt_heiti: string | null
  tinsla_fra: number | null
  tinsla_til: number | null
}

const d = vefur.dagatal
const MEST = 6

/** Raðar jurtum svo þær sem byrja í mánuðinum `m` komi fyrst; annars helst röðin (eftir heiti). */
function nyjarFyrst(jurtir: TinsluJurt[], m: number) {
  return [...jurtir].sort((a, b) => Number(b.tinsla_fra === m) - Number(a.tinsla_fra === m))
}

/** Fyrsti mánuður eftir `m` (í hring) þar sem einhver jurt er í tínslu, eða null. */
function naestiTinslumanudur(jurtir: TinsluJurt[], m: number) {
  for (let i = 1; i <= 12; i++) {
    const n = ((m - 1 + i) % 12) + 1
    if (jurtir.some((j) => iTinsluNuna(j.tinsla_fra, j.tinsla_til, n))) return n
  }
  return null
}

export function Manadarkafli(props: { jurtir: TinsluJurt[]; t: Textar; manudur?: number; tinslusida?: boolean }) {
  const { jurtir, t } = props
  const m = props.manudur ?? new Date().getMonth() + 1
  const heiti = manudir[m - 1]
  const iTinslu = nyjarFyrst(jurtir.filter((j) => iTinsluNuna(j.tinsla_fra, j.tinsla_til, m)), m)
  const naesti = iTinslu.length === 0 ? naestiTinslumanudur(jurtir, m) : null
  const listi = iTinslu.length > 0
    ? iTinslu
    : jurtir
        .filter((j) => j.tinsla_fra && j.tinsla_til)
        // Þær sem byrja fyrst eftir mánuðinn `m` koma fyrst.
        .sort((a, b) => ((a.tinsla_fra! - m + 12) % 12) - ((b.tinsla_fra! - m + 12) % 12))
  const tinslumanudir = new Set(
    Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => jurtir.some((j) => iTinsluNuna(j.tinsla_fra, j.tinsla_til, n))),
  )

  return (
    <section class="flotur dokkt korn manudur">
      <div class="innri manudur-grind">
        <div class="manudur-vinstri">
          <div class="manudur-toppur">
            <p class="manudur-tala" aria-hidden="true">{String(m).padStart(2, '0')}</p>
            <svg class="hringmerki" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="hringur" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
              </defs>
              <g class="hringmerki-texti">
                <text textLength="485" lengthAdjust="spacing">
                  <textPath href="#hringur">{d.hringur(heiti, fornirManudir[m - 1]).toUpperCase()}</textPath>
                </text>
              </g>
              <path class="hringmerki-dropi" d="M100 80C100 80 88 96 88 105a12 12 0 0 0 24 0C112 96 100 80 100 80Z" />
            </svg>
          </div>
          <p class="midi">{iTinslu.length > 0 ? d.haegt(heiti) : d.hvild(heiti)}</p>
          <h2 class="manudur-fyrirsogn">
            {iTinslu.length > 0
              ? d.fyrirsogn(iTinslu[0].heiti, iTinslu.length - 1)
              : naesti
                ? d.naestaTinsla(manudir[naesti - 1])
                : vefur.ekkertEnn}
          </h2>
          <p class="aukatexti vidmot">{d.undirtitill}</p>
          <ol class="manadaraemur" aria-label={d.ar}>
            {manudir.map((n, i) => (
              <li
                class={[tinslumanudir.has(i + 1) ? 'ja' : '', i + 1 === m ? 'nu' : ''].join(' ').trim() || undefined}
                aria-current={i + 1 === m ? 'date' : undefined}
              >
                <abbr title={n}>{n.slice(0, 1)}</abbr>
              </li>
            ))}
          </ol>
        </div>
        <div class="manudur-haegri">
          {listi.length > 0 && (
            <>
              <p class="aukatexti vidmot">
                {iTinslu.length > 0 ? d.nr(m, t('forsida.jurtir_titill')) : d.nr(naesti!, d.fyrstar)}
              </p>
              <ul class="manudur-listi">
                {listi.slice(0, MEST).map((j) => (
                  <li>
                    <a href={`/jurtir/${j.slug}`}>
                      <span>
                        {j.heiti}
                        {j.latneskt_heiti && <> · <i class="latina">{j.latneskt_heiti}</i></>}
                      </span>
                      <span class="vidmot manudur-bil">
                        {d.bil(manudirStutt[j.tinsla_fra! - 1], manudirStutt[j.tinsla_til! - 1])}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p class="manudur-virding">{t('forsida.tinsla_virding')}</p>
          {props.tinslusida && (
            <p>
              <a class="tengill vidmot" href="/s/tinsla">{`${vefur.upplysingar.tinsla} →`}</a>
            </p>
          )}
          <p>
            <a class="tengill vidmot" href="/jurtir">{vefur.allar.jurtir}</a>
          </p>
        </div>
      </div>
    </section>
  )
}
