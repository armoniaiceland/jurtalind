import type { Child } from 'hono/jsx'
import { admin, manudir as MANUDIR, valkostir, vefur } from '../i18n'
import type { Efnisgerd, Reitur } from '../lib/efni'
import { myndSlod, type Mynd } from '../lib/vefur'
import { Merki } from './merki'

type Sida = 'yfirlit' | 'innsendingar' | 'timabokanir' | 'postlisti' | 'textar' | 'vefmyndir' | 'myndasafn' | Efnisgerd['lykill']

export function AdminRammi(props: { titill: string; virk?: Sida; skilabod?: string; villa?: string; children: Child }) {
  const tengill = (slod: string, nafn: Sida, texti: string) => (
    <a href={slod} aria-current={props.virk === nafn ? 'page' : undefined}>
      {texti}
    </a>
  )
  return (
    <html lang="is">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>{`${props.titill} · ${admin.titill}`}</title>
        <link rel="stylesheet" href="/style.css" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script src="/admin.js" defer></script>
      </head>
      <body class="admin">
        <header class="haus">
          <div class="innri">
            <Merki slod="/admin" />
            <details class="valmynd-simi">
              <summary class="vidmot">{vefur.valmynd}</summary>
              <AdminValmynd tengill={tengill} />
            </details>
            <AdminValmynd tengill={tengill} adal />
          </div>
        </header>
        <main>
          <div class="innri">
            {props.skilabod && <p class="skilabod" role="status">{props.skilabod}</p>}
            {props.villa && <p class="skilabod villa" role="alert">{props.villa}</p>}
            {props.children}
          </div>
        </main>
      </body>
    </html>
  )
}

function AdminValmynd(props: { tengill: (s: string, n: Sida, t: string) => Child; adal?: boolean }) {
  const t = props.tengill
  return (
    <nav class={`admin-valmynd vidmot${props.adal ? ' adal' : ''}`}>
      {t('/admin', 'yfirlit', admin.valmynd.yfirlit)}
      {t('/admin/innsendingar', 'innsendingar', admin.valmynd.innsendingar)}
      {t('/admin/timabokanir', 'timabokanir', admin.valmynd.timabokanir)}
      {t('/admin/postlisti', 'postlisti', admin.valmynd.postlisti)}
      {t('/admin/textar', 'textar', admin.valmynd.textar)}
      {t('/admin/vefmyndir', 'vefmyndir', admin.valmynd.vefmyndir)}
      {t('/admin/myndasafn', 'myndasafn', admin.valmynd.myndasafn)}
      <a href="/">{admin.valmynd.skodaVef}</a>
      <a href="/cdn-cgi/access/logout">{admin.innskraning.utskra}</a>
    </nav>
  )
}

// --- Form ------------------------------------------------------------------

export type FormSamhengi = {
  myndir: Mynd[]
  tegundir: { id: number; heiti: string }[]
}

const villuTexti = (v?: string) => (v ? admin.form[v as 'skylda' | 'ofLangt' | 'ogilt' | 'slugTekid'] ?? admin.form.ogilt : undefined)

export function Reitur(props: { reitur: Reitur; gildi: unknown; villa?: string; ctx: FormSamhengi }) {
  const { reitur: r, ctx } = props
  const id = `r-${r.nafn}`
  const merki = admin.reitir[r.nafn as keyof typeof admin.reitir] ?? r.nafn
  const gildi = props.gildi === null || props.gildi === undefined ? '' : String(props.gildi)
  const villa = villuTexti(props.villa)
  const villaId = villa ? `${id}-villa` : undefined
  const almennt = { id, name: r.nafn, 'aria-invalid': villa ? 'true' : undefined, 'aria-describedby': villaId }

  let inntak: Child
  let hjalp: string | undefined
  switch (r.gerd) {
    case 'texti':
      inntak = <input type="text" {...almennt} value={gildi} required={r.skylda} maxlength={r.hamark} />
      break
    case 'slug':
      inntak = <input type="text" {...almennt} value={gildi} pattern="[a-z0-9]+(-[a-z0-9]+)*" autocapitalize="off" spellcheck={false} />
      hjalp = admin.form.slugHjalp
      break
    case 'slod':
      inntak = <input type="url" {...almennt} value={gildi} maxlength={500} placeholder="https://" autocapitalize="off" spellcheck={false} />
      break
    case 'langur':
      inntak = <textarea {...almennt} required={r.skylda} maxlength={r.hamark}>{gildi}</textarea>
      break
    case 'md':
      inntak = <textarea class="md" {...almennt} required={r.skylda}>{gildi}</textarea>
      hjalp = admin.form.mdHjalp
      break
    case 'val': {
      const kostir = valkostir[r.valkostir!] as Record<string, string>
      inntak = (
        <select {...almennt} required={r.skylda}>
          {!r.skylda && <option value="">{admin.form.ekkertValid}</option>}
          {Object.entries(kostir).map(([k, v]) => (
            <option value={k} selected={k === gildi}>{v}</option>
          ))}
        </select>
      )
      break
    }
    case 'manudur':
      inntak = (
        <select {...almennt}>
          <option value="">{admin.form.ekkertValid}</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option value={String(i + 1)} selected={String(i + 1) === gildi}>{MANUDIR[i]}</option>
          ))}
        </select>
      )
      break
    case 'minutur':
      inntak = <input type="number" inputmode="numeric" min="0" step="1" {...almennt} value={gildi} />
      break
    case 'dags':
      inntak = <input type="date" {...almennt} value={gildi} required={r.skylda} />
      break
    case 'tegund':
      inntak = (
        <select {...almennt} required={r.skylda}>
          <option value="">{admin.form.ekkertValid}</option>
          {ctx.tegundir.map((t) => (
            <option value={String(t.id)} selected={String(t.id) === gildi}>{t.heiti}</option>
          ))}
        </select>
      )
      break
    case 'stada':
      inntak = (
        <select {...almennt}>
          {Object.entries(valkostir.stada).map(([k, v]) => (
            <option value={k} selected={k === (gildi || 'drog')}>{v}</option>
          ))}
        </select>
      )
      break
    case 'jaNei':
      return (
        <div class="reitur gatreitir">
          <label>
            <input type="checkbox" name={r.nafn} value="1" checked={gildi === '1'} /> {merki}
          </label>
        </div>
      )
    case 'mynd':
      return <Myndreitur nafn={r.nafn} merki={merki} valin={gildi} myndir={ctx.myndir} villa={villa} />
  }
  return (
    <div class="reitur">
      <label for={id}>{merki}</label>
      {inntak}
      {hjalp && <span class="hjalp">{hjalp}</span>}
      {villa && <span class="villa" id={villaId}>{villa}</span>}
    </div>
  )
}

/**
 * Myndareitur. Án JS er hægt að velja mynd úr myndasafninu. Með JS (admin.js) er líka
 * hægt að hlaða upp nýrri mynd: hún er minnkuð í vafranum, send á /api/myndir og valin.
 */
export function Myndreitur(props: { nafn: string; merki: string; valin: string; myndir: Mynd[]; villa?: string; sjalfgefid?: string; anVals?: boolean }) {
  const valin = props.myndir.find((m) => String(m.id) === props.valin)
  const id = `r-${props.nafn}`
  return (
    <fieldset
      class="reitur myndreitur"
      data-myndreitur
      data-t-altfyrst={admin.mynd.altFyrst}
      data-t-minnka={admin.mynd.minnka}
      data-t-hleda={admin.mynd.hleda}
      data-t-tilbuin={admin.mynd.tilbuin}
      data-t-villa={admin.mynd.villa}
    >
      <legend>{props.merki}</legend>
      <img
        class="forskodun"
        src={valin ? myndSlod(valin.r2_key_litil ?? valin.r2_key) : undefined}
        alt=""
        hidden={!valin}
        data-forskodun
      />
      {!props.anVals && (
        <>
          <label class="hjalp" for={id}>{admin.mynd.velja}</label>
          <select id={id} name={props.nafn} data-myndaval>
            <option value="">{props.sjalfgefid ?? admin.mynd.engin}</option>
            {props.myndir.map((m) => (
              <option value={String(m.id)} selected={String(m.id) === props.valin} data-slod={myndSlod(m.r2_key_litil ?? m.r2_key)}>
                {`#${m.id} ${m.alt || '—'}`}
              </option>
            ))}
          </select>
        </>
      )}
      <div class="upphledsla" data-upphledsla hidden>
        <label class="hjalp" for={`${id}-alt`}>{admin.mynd.alt}</label>
        <input type="text" id={`${id}-alt`} data-alt maxlength={300} />
        <label class="hjalp" for={`${id}-skra`}>{admin.mynd.ny}</label>
        <input type="file" id={`${id}-skra`} accept="image/*" data-skra />
        <span class="stada-upphledslu" data-stada aria-live="polite"></span>
      </div>
      <noscript>
        <span class="hjalp">{admin.mynd.jsVantar}</span>
      </noscript>
      {props.villa && <span class="villa">{props.villa}</span>}
    </fieldset>
  )
}

export function Gatreitir(props: { nafn: string; merki: string; kostir: [string, string][]; valdir: string[] }) {
  return (
    <fieldset class="reitur">
      <legend>{props.merki}</legend>
      <div class="gatreitir">
        {props.kostir.map(([k, v]) => (
          <label>
            <input type="checkbox" name={props.nafn} value={k} checked={props.valdir.includes(k)} /> {v}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
