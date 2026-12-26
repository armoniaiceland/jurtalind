// Skráningarform mánaðarpóstsins (SPEC.md 6m) og sprettiglugginn. Formið virkar án
// JavaScript; glugginn er <dialog> sem /postlisti.js opnar, og án JavaScript sést hann aldrei.

import { vefur } from '../i18n'

const P = vefur.postlisti

export function Skraningarform(props: { uppruni: 'gluggi' | 'sida' | 'dagatal' | 'fotur' | 'forsida'; villa?: boolean; litid?: boolean }) {
  const id = `pl-${props.uppruni}`
  return (
    <form class={`postlistaform${props.litid ? ' litid' : ''}`} method="post" action="/postlisti">
      <input type="hidden" name="uppruni" value={props.uppruni} />
      <div class="gildra" aria-hidden="true">
        <label>
          Vefsíða
          <input type="text" name="vefsida" tabindex={-1} autocomplete="off" />
        </label>
      </div>
      {props.villa && <p class="villa" role="alert">{P.villa}</p>}
      <div class="postlistaform-rod">
        <label class="visually-hidden" for={`${id}-netfang`}>{P.netfang}</label>
        <input id={`${id}-netfang`} type="email" name="netfang" required maxlength={200} autocomplete="email" placeholder={P.netfang} />
        <button class="takki" type="submit">{P.skra}</button>
      </div>
      <label class="gatreitur postlistaform-samthykki">
        <input type="checkbox" name="samthykki" value="1" required />
        <span>
          {P.samthykki} <a class="tengill" href="/personuvernd">{P.personuvernd}</a>
        </span>
      </label>
    </form>
  )
}

/** Sprettigluggi: opnast eftir smá stund á efnissíðum, einu sinni; lokun er munuð í 60 daga. */
export function Postlistagluggi() {
  return (
    <>
      <dialog class="postlistagluggi" id="postlistagluggi" aria-labelledby="postlistagluggi-titill">
        <form method="dialog" class="postlistagluggi-loka">
          <button type="submit" aria-label={P.loka} data-loka>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </form>
        <p class="midi">{P.titill}</p>
        <h2 id="postlistagluggi-titill">{P.gluggiTitill}</h2>
        <p>{P.gluggiTexti}</p>
        <Skraningarform uppruni="gluggi" litid />
        <form method="dialog">
          <button type="submit" class="tengill-takki smatt" data-loka>{P.seinna}</button>
        </form>
      </dialog>
      <script src="/postlisti.js" defer></script>
    </>
  )
}
