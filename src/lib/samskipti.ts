// Samskipti við lesendur (SPEC.md, 6h): minningar og fundir (`innsendingar`), spurningar
// til grasakonunnar (`spurningar`) og athugasemdir (`athugasemdir`).
// Hér er það sem er sameiginlegt: staðfesting reita, Turnstile, takmörk og eyðingarlyklar.
// Ekkert birtist fyrr en grasakonan hefur samþykkt það í admin.

import type { Env } from '../env'

export type Gerd = 'innsending' | 'spurning' | 'athugasemd'
export const TOFLUR: Record<Gerd, string> = { innsending: 'innsendingar', spurning: 'spurningar', athugasemd: 'athugasemdir' }
const FORSKEYTI: Record<Gerd, string> = { innsending: 'i', spurning: 's', athugasemd: 'a' }

export const HAMARK = { texti: 3000, nafn: 80, netfang: 200, byggdarlag: 100 } as const
/** Fjöldi innsendinga frá sömu IP-tölu á klukkustund. */
export const A_KLUKKUSTUND = 10
/** Ef svona margt bíður yfirferðar er ekki tekið við meiru (verndar gagnagrunninn gegn flóði). */
export const MEST_I_BID = 500

// --- Eyðingarlyklar ----------------------------------------------------------

/** Tilviljanakenndur lykill; fyrsti stafurinn segir í hvaða töflu innsendingin er. */
export function nyrEydingarlykill(gerd: Gerd): string {
  const b = crypto.getRandomValues(new Uint8Array(16))
  return `${FORSKEYTI[gerd]}${[...b].map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

export function gerdUrLykli(lykill: string): Gerd | null {
  if (!/^[isa][0-9a-f]{32}$/.test(lykill)) return null
  return (Object.keys(FORSKEYTI) as Gerd[]).find((g) => FORSKEYTI[g] === lykill[0]) ?? null
}

// --- Turnstile ---------------------------------------------------------------

type Stadfesting = (secret: string, token: string, ip: string | undefined) => Promise<boolean>

let stadfesta: Stadfesting = async (secret, token, ip) => {
  const form = new FormData()
  form.append('secret', secret)
  form.append('response', token)
  if (ip) form.append('remoteip', ip)
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
  if (!r.ok) return false
  const j = (await r.json()) as { success?: boolean }
  return j.success === true
}

/** Fyrir prófanir: skipta út staðfestingunni hjá Cloudflare. */
export function setjaTurnstileStadfestingu(f: Stadfesting) {
  stadfesta = f
}

/** Formin eru opin ef Turnstile er sett upp, eða í staðbundinni þróun. */
export function opidFyrirInnsendingum(env: Env): boolean {
  return !!(env.TURNSTILE_SITEKEY && env.TURNSTILE_SECRET) || env.ENVIRONMENT === 'dev'
}

export async function turnstileIlagi(env: Env, token: string, ip: string | undefined): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) return env.ENVIRONMENT === 'dev'
  if (!token) return false
  try {
    return await stadfesta(env.TURNSTILE_SECRET, token, ip)
  } catch {
    return false
  }
}

// --- Takmörk ------------------------------------------------------------------

async function ipLykill(ip: string): Promise<string> {
  const dagur = new Date().toISOString().slice(0, 10)
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`jurtalind:${dagur}:${ip}`))
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')
}

/** Skráir tilraun og segir hvort hún er innan marka. Eyðir gömlum röðum í leiðinni. */
export async function innanMarka(db: D1Database, ip: string | undefined): Promise<boolean> {
  const lykill = await ipLykill(ip ?? 'othekkt')
  const fyrirKlst = new Date(Date.now() - 3600_000).toISOString().replace(/\.\d{3}Z$/, 'Z')
  const fyrirDag = new Date(Date.now() - 86400_000).toISOString().replace(/\.\d{3}Z$/, 'Z')
  // Skrif í takmarkatöfluna mega ekki stöðva innsendingu, t.d. ef dagskvóti D1 fyrir skrif er búinn.
  await db.prepare('DELETE FROM innsendingatakmork WHERE timi < ?').bind(fyrirDag).run().catch(() => {})
  const [fjoldi, bid] = await db.batch<{ n: number }>([
    db.prepare('SELECT COUNT(*) AS n FROM innsendingatakmork WHERE lykill = ? AND timi >= ?').bind(lykill, fyrirKlst),
    db.prepare(
      "SELECT (SELECT COUNT(*) FROM innsendingar WHERE stada = 'bidur') + (SELECT COUNT(*) FROM spurningar WHERE stada = 'bidur') + (SELECT COUNT(*) FROM athugasemdir WHERE stada = 'bidur') AS n",
    ),
  ])
  if ((fjoldi.results[0]?.n ?? 0) >= A_KLUKKUSTUND || (bid.results[0]?.n ?? 0) >= MEST_I_BID) return false
  await db.prepare('INSERT INTO innsendingatakmork (lykill) VALUES (?)').bind(lykill).run().catch(() => {})
  return true
}

// --- Reitir -------------------------------------------------------------------

export type Villur = Record<string, 'skylda' | 'ofLangt' | 'ogilt' | 'iSjo'>

/** Hreinsar texta: fjarlægir stýristafi (nema línuskil), jafnar línuskil, sker bil af endum. */
export function hreinsa(v: unknown): string {
  if (typeof v !== 'string') return ''
  return v
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function textareitur(villur: Villur, nafn: string, v: string, o: { skylda?: boolean; hamark: number }): string | null {
  if (!v) {
    if (o.skylda) villur[nafn] = 'skylda'
    return null
  }
  if (v.length > o.hamark) villur[nafn] = 'ofLangt'
  return v
}

export function netfangsreitur(villur: Villur, v: string, skylda: boolean): string | null {
  if (!v) {
    if (skylda) villur.netfang = 'skylda'
    return null
  }
  if (v.length > HAMARK.netfang || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) villur.netfang = 'ogilt'
  return v
}

export function dagsreitur(villur: Villur, v: string): string | null {
  if (!v) return null
  const d = new Date(v + 'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(d.getTime()) || d.getTime() > Date.now() + 86400_000 || d.getUTCFullYear() < 1900) {
    villur.dags_athugunar = 'ogilt'
  }
  return v
}

export const nuna = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
