// Deilitakkar og kynningarpláss (SPEC.md 6l). Deilitakkarnir eru venjulegir tenglar svo þeir
// virki án JavaScript; á símum birtist auk þess „Deila…“ hnappur (Web Share API, /deila.js).
import { vefur } from '../i18n/is'
import { algild } from '../lib/seo'

const D = vefur.deila

export function deiliTenglar(slod: string, titill: string, mynd?: string): [string, string][] {
  const u = encodeURIComponent(slod)
  const t = encodeURIComponent(titill)
  const tenglar: [string, string][] = [
    [D.facebook, `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    [D.x, `https://x.com/intent/post?url=${u}&text=${t}`],
  ]
  if (mynd) tenglar.push([D.pinterest, `https://pinterest.com/pin/create/button/?url=${u}&media=${encodeURIComponent(algild(mynd))}&description=${t}`])
  tenglar.push([D.netfang, `mailto:?subject=${t}&body=${u}`])
  return tenglar
}

export function Deila(props: { slod: string; titill: string; mynd?: string }) {
  return (
    <section class="deila vidmot" aria-label={D.merki}>
      <div class="innri">
        <span class="deila-merki">{D.merki}</span>
        <ul>
          <li hidden data-deila-li>
            <button type="button" class="deila-takki" data-deila data-titill={props.titill} data-slod={props.slod}>{D.deila}</button>
          </li>
          {deiliTenglar(props.slod, props.titill, props.mynd).map(([nafn, href]) => (
            <li>
              <a class="deila-takki" href={href} target="_blank" rel="noopener noreferrer">{nafn}</a>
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
                <span class="kynning-nafn">{a.nafn}</span>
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
