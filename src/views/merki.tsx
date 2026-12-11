import { vefur } from '../i18n/is'

/** Orðmerkið: „Jurtal“ + punktlaust i með SVG-dropa + „nd“. Sjá DESIGN.md. */
export function Merki(props: { slod?: string }) {
  return (
    <a href={props.slod ?? '/'} class="merki">
      <span class="visually-hidden">{vefur.forsidaMerki}</span>
      <span class="ord" aria-hidden="true">
        Jurtal
        <span class="i">
          ı<span class="rip"></span>
          <svg class="dr" viewBox="0 0 18 24">
            <path d="M9 1C9 1 2 10 2 15a7 7 0 0 0 14 0C16 10 9 1 9 1Z" />
          </svg>
        </span>
        nd
      </span>
    </a>
  )
}
