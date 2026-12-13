// Ræktunarkaflinn á síðum ræktaðra jurta í „Garðinum“ (SPEC.md 6b): ræma yfir árið fyrir
// forræktun, sáningu, útplöntun og uppskeru, birta, líftími og ræktunarráð. Án JavaScript.

import { manudirStutt, valkostir, vefur } from '../i18n'
import { manudirIBilum } from '../lib/tinsla'
import { Md } from './vefur'
import { TinsluRaema } from './dagatal'

export type Raektunarreitir = {
  saning_inni_fra: number | null
  saning_inni_til: number | null
  saning_uti_fra: number | null
  saning_uti_til: number | null
  utplontun_fra: number | null
  utplontun_til: number | null
  tinsla_fra: number | null
  tinsla_til: number | null
  sol: string | null
  vetrarthol: string | null
  raektun_md: string | null
}

/** Verkin í garðinum, í þeirri röð sem þau eru unnin. */
export const VERK = ['saning_inni', 'saning_uti', 'utplontun', 'tinsla'] as const
export type Verk = (typeof VERK)[number]
export const verkHeiti = (v: Verk) =>
  ({ saning_inni: vefur.raektun.forraektun, saning_uti: vefur.raektun.saningUti, utplontun: vefur.raektun.utplontun, tinsla: vefur.raektun.uppskera })[v]

export function bilVerks(j: Partial<Raektunarreitir>, v: Verk) {
  const fra = j[`${v}_fra` as keyof Raektunarreitir] as number | null | undefined
  const til = j[`${v}_til` as keyof Raektunarreitir] as number | null | undefined
  return fra && til ? { fra, til } : null
}

export function Raektunarkafli(props: { j: Partial<Raektunarreitir> }) {
  const { j } = props
  const bil = VERK.map((v) => [v, bilVerks(j, v)] as const).filter(([v, b]) => b && v !== 'tinsla')
  if (bil.length === 0 && !j.sol && !j.vetrarthol && !j.raektun_md) return null
  return (
    <section class="meginmal raektun" id="raektun">
      <h2>{vefur.raektun.titill}</h2>
      <dl class="eiginleikar">
        {bil.map(([v, b]) => {
          const texti = vefur.dagatal.bil(manudirStutt[b!.fra - 1], manudirStutt[b!.til - 1])
          return (
            <>
              <dt>{verkHeiti(v)}</dt>
              <dd>
                <p class="vidmot smatt">{texti}</p>
                <TinsluRaema manudir={manudirIBilum([b!])} merki={vefur.raektun.raemaMerki(verkHeiti(v), texti)} />
              </dd>
            </>
          )
        })}
        {j.sol && (<><dt>{vefur.raektun.birta}</dt><dd>{valkostir.sol[j.sol as keyof typeof valkostir.sol]}</dd></>)}
        {j.vetrarthol && (<><dt>{vefur.raektun.liftimi}</dt><dd>{valkostir.vetrarthol[j.vetrarthol as keyof typeof valkostir.vetrarthol]}</dd></>)}
      </dl>
      {j.raektun_md && (<><h3>{vefur.raektun.rad}</h3><Md texti={j.raektun_md} /></>)}
      <p class="vidmot"><a class="tengill" href={`/raektun/${new Date().getMonth() + 1}`}>{`${vefur.raektun.sjaDagatal} →`}</a></p>
    </section>
  )
}
