// Deilitakkar og kynningarpláss (SPEC.md 6l). Deilitakkarnir eru venjulegir tenglar svo þeir
// virki án JavaScript; á símum birtist auk þess „Deila…“ hnappur (Web Share API, /deila.js).
import { vefur } from '../i18n/is'
import { algild } from '../lib/seo'

const D = vefur.deila

/** Einföld merki (24×24, fylling úr `currentColor`). */
const MERKI: Record<string, string> = {
  facebook: 'M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.4V14h2.8v8h3.3z',
  x: 'M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z',
  pinterest: 'M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.8 0-2.5-1.8-4.3-4.4-4.3-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.4-.6-2.2-2.6-2.2-4.2 0-3.4 2.5-6.6 7.2-6.6 3.8 0 6.7 2.7 6.7 6.3 0 3.7-2.4 6.8-5.6 6.8-1.1 0-2.2-.6-2.5-1.3l-.7 2.6c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2z',
  netfang: 'M3 5h18v14H3V5zm2 2v.5l7 5 7-5V7H5zm14 2.9-7 5-7-5V17h14V9.9z',
  prenta: 'M7 3h10v4H7V3zm-3 5h16a2 2 0 0 1 2 2v6h-4v4H6v-4H2v-6a2 2 0 0 1 2-2zm4 7v3h8v-3H8zm10-5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  deila: 'M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z',
}

function DeiliMerki(props: { k: string }) {
  return (
    <svg class="deila-merki-mynd" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
      <path d={MERKI[props.k]} />
    </svg>
  )
}

export function deiliTenglar(slod: string, titill: string, mynd?: string): [string, string, string][] {
  const u = encodeURIComponent(slod)
  const t = encodeURIComponent(titill)
  const tenglar: [string, string, string][] = [
    ['facebook', D.facebook, `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['x', D.x, `https://x.com/intent/post?url=${u}&text=${t}`],
  ]
  if (mynd) tenglar.push(['pinterest', D.pinterest, `https://pinterest.com/pin/create/button/?url=${u}&media=${encodeURIComponent(algild(mynd))}&description=${t}`])
  tenglar.push(['netfang', D.netfang, `mailto:?subject=${t}&body=${u}`])
  return tenglar
}

export function Deila(props: { slod: string; titill: string; mynd?: string }) {
  return (
    <section class="deila vidmot" aria-label={D.merki}>
      <div class="innri">
        <span class="deila-merki">{D.merki}</span>
        <ul>
          <li hidden data-prenta-li>
            <button type="button" class="deila-takki" data-prenta><DeiliMerki k="prenta" />{D.prenta}</button>
          </li>
          <li hidden data-deila-li>
            <button type="button" class="deila-takki" data-deila data-titill={props.titill} data-slod={props.slod}><DeiliMerki k="deila" />{D.deila}</button>
          </li>
          {deiliTenglar(props.slod, props.titill, props.mynd).map(([k, nafn, href]) => (
            <li>
              <a class={`deila-takki deila-${k}`} href={href} target="_blank" rel="noopener noreferrer"><DeiliMerki k={k} />{nafn}</a>
            </li>
          ))}
        </ul>
      </div>
      <script src="/deila.js" defer></script>
    </section>
  )
}

/** Kynningarpláss fyrir vefi Guðnýjar Láru. */
export function Kynningar() {
  const K = vefur.kynningar
  return (
    <section class="kynningar flotur" aria-label={K.merki}>
      <div class="innri">
        <p class="midi">{K.merki}</p>
        <ul>
          {K.atridi.map((a) => (
            <li>
              <a class="kynning" href={a.slod}>
                <img class="kynning-mynd" src={a.mynd} alt={a.myndTexti} width="800" height="420" loading="lazy" />
                <span class="kynning-nafn">
                  <img class="kynning-logo" src={a.logo} alt={a.nafn} width={a.logoBreidd} height="120" />
                </span>
                <span class="kynning-texti">{a.texti}</span>
                <span class="kynning-or vidmot">{a.len} <span aria-hidden="true">→</span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
