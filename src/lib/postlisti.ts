// Mánaðarpósturinn (SPEC.md 6m): áskrifendur, staðfestingarpóstur og sending með Resend.
// Cloudflare Email Routing sendir aðeins á staðfest netföng, svo póstur til áskrifenda fer
// um Resend (https://resend.com). Án RESEND_API_KEY er ekkert sent; skráningar vistast samt
// og í þróun er pósturinn skrifaður í loggið.

import type { Env } from '../env'
import { vefur } from '../i18n/is'
import { md } from './markdown'
import { VEFUR } from './seo'

const P = vefur.postlisti

export type Postur = { til: string; efni: string; html: string; texti: string; afskra?: string }

type Sendir = (env: Env, postar: Postur[]) => Promise<boolean>

const fra = (env: Env) => env.POSTLISTI_FRA ?? `Jurtalind <postur@jurtalind.is>`

/** Resend tekur allt að 100 pósta í einu kalli. */
const ihluta = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))

let sendir: Sendir = async (env, postar) => {
  if (!env.RESEND_API_KEY) {
    console.log(`[postlisti] RESEND_API_KEY vantar; ${postar.length} póstar ekki sendir:`, postar.map((p) => `${p.til}: ${p.efni}`).join(' | '))
    return false
  }
  for (const hluti of ihluta(postar, 100)) {
    const svar = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(
        hluti.map((p) => ({
          from: fra(env),
          to: [p.til],
          subject: p.efni,
          html: p.html,
          text: p.texti,
          ...(p.afskra ? { headers: { 'List-Unsubscribe': `<${p.afskra}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
        })),
      ),
    })
    if (!svar.ok) {
      console.error('[postlisti] Resend svaraði', svar.status, await svar.text().catch(() => ''))
      return false
    }
  }
  return true
}

/** Fyrir prófanir: skipta út sendingunni. */
export function setjaPostlistasendi(f: Sendir) {
  sendir = f
}

export const sendaPosta = (env: Env, postar: Postur[]) => (postar.length ? sendir(env, postar) : Promise.resolve(true))

export function nyrLykill(): string {
  const b = crypto.getRandomValues(new Uint8Array(24))
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Afstæðir tenglar í Markdown verða algildir, svo þeir virki í póstforritum. */
const algildirTenglar = (html: string) => html.replace(/(href|src)="\//g, `$1="${VEFUR}/`)

/** Póstsniðmát: einfalt, með stílum í línu (póstforrit hunsa stílblöð). */
function snid(titill: string, meginmal: string, nedst: string): string {
  return `<!DOCTYPE html><html lang="is"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(titill)}</title></head>
<body style="margin:0;padding:0;background:#F2EADA;color:#1C1612;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.55">
<div style="max-width:600px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 24px;font-family:Helvetica,Arial,sans-serif;font-weight:700;font-size:22px;color:#1A4D2E"><a href="${VEFUR}" style="color:#1A4D2E;text-decoration:none">Jurtalind</a></p>
${meginmal}
<hr style="border:0;border-top:1px solid #D9CDB2;margin:32px 0 16px">
<p style="font-family:Helvetica,Arial,sans-serif;font-size:13px;color:#5E5446">${nedst}</p>
</div></body></html>`
}

export function stadfestingarpostur(netfang: string, lykill: string): Postur {
  const slod = `${VEFUR}/postlisti/stadfesta/${lykill}`
  const html = snid(
    P.stadfestingEfni,
    `<h1 style="font-family:Helvetica,Arial,sans-serif;font-size:26px;line-height:1.2;margin:0 0 16px">${esc(P.stadfestingEfni)}</h1>
<p>${esc(P.stadfestingTexti)}</p>
<p style="margin:24px 0"><a href="${slod}" style="display:inline-block;background:#C8D400;color:#1C1612;padding:12px 20px;font-family:Helvetica,Arial,sans-serif;font-weight:700;text-decoration:none">${esc(P.stadfestaHnappur)}</a></p>
<p style="font-size:14px;color:#5E5446">${esc(P.stadfestingEkki)}</p>`,
    esc(P.postFotur),
  )
  return { til: netfang, efni: P.stadfestingEfni, html, texti: `${P.stadfestingTexti}\n\n${slod}\n\n${P.stadfestingEkki}`, afskra: undefined }
}

export function frettabrefspostur(netfang: string, lykill: string, titill: string, efniMd: string): Postur {
  const afskra = `${VEFUR}/postlisti/afskra/${lykill}`
  const meginmal = algildirTenglar(md(efniMd))
    .replace(/<h2>/g, '<h2 style="font-family:Helvetica,Arial,sans-serif;font-size:21px;line-height:1.25;margin:28px 0 8px">')
    .replace(/<a /g, '<a style="color:#1A4D2E" ')
  const html = snid(
    titill,
    `<h1 style="font-family:Helvetica,Arial,sans-serif;font-size:28px;line-height:1.15;margin:0 0 16px">${esc(titill)}</h1>\n${meginmal}`,
    `${esc(P.postFotur)} <a href="${afskra}" style="color:#5E5446">${esc(P.afskraTengill)}</a>`,
  )
  const texti = `${titill}\n\n${efniMd.replace(/\[([^\]]+)\]\((\/[^)]*)\)/g, `$1 (${VEFUR}$2)`)}\n\n---\n${P.postFotur}\n${P.afskraTengill}: ${afskra}`
  return { til: netfang, efni: titill, html, texti, afskra }
}
