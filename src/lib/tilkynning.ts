// Tilkynning í tölvupósti til grasakonunnar þegar ósk um tíma berst (SPEC.md 6i).
// Sent með `send_email`-tengingu Cloudflare Email Routing (`POSTUR`), sem sendir aðeins á
// netföng sem hafa verið staðfest í Email Routing. Án tengingarinnar er ekkert sent og
// bókunin vistast samt; mistök í sendingu stöðva aldrei bókunina.

import type { Env } from '../env'
import { vefur } from '../i18n/is'

export type Bokun = {
  nafn: string
  netfang: string
  simi: string | null
  hvernig: string
  dagsetning: string | null
  timi: string[]
  dagar: string | null
  erindi: string
}

type Sendir = (env: Env, fra: string, til: string, hrar: string) => Promise<void>

let sendir: Sendir = async (env, fra, til, hrar) => {
  const { EmailMessage } = await import('cloudflare:email')
  await env.POSTUR!.send(new EmailMessage(fra, til, hrar))
}

/** Fyrir prófanir: skipta út sendingunni. */
export function setjaPostsendi(f: Sendir) {
  sendir = f
}

const T = vefur.timabokun
const L = T.tilkynning

/** Engar línubreytingar í hausum (vörn gegn hausainnspýtingu). */
const einlina = (s: string) => s.replace(/[\r\n]+/g, ' ').trim()
const b64 = (s: string) => {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  for (const x of bytes) bin += String.fromCharCode(x)
  return btoa(bin)
}
const kodadHaus = (s: string) => `=?UTF-8?B?${b64(einlina(s))}?=`

export function tilkynningarTexti(b: Bokun, slod: string): string {
  const hvernig = T.hvernigValkostir[b.hvernig as keyof typeof T.hvernigValkostir] ?? b.hvernig
  const timi = b.timi.map((k) => T.timiValkostir[k as keyof typeof T.timiValkostir] ?? k).join(', ')
  const lina = (merki: string, gildi: string | null | undefined) => `${merki}: ${gildi || L.ekkiTilgreint}`
  return [
    L.inngangur,
    '',
    lina(T.nafn, b.nafn),
    lina(T.netfang, b.netfang),
    lina('Sími', b.simi),
    lina(T.hvernig.replace(/\?$/, ''), hvernig),
    lina(L.dagur, b.dagsetning),
    lina(L.timi, timi),
    lina('Aðrir dagar', b.dagar),
    '',
    `${L.erindi}:`,
    b.erindi,
    '',
    L.svara,
    L.bidrod(slod),
    '',
  ].join('\n')
}

export type Skeyti = { efni: string; texti: string; svaraTil?: string | null }

export function smidaPost(fra: string, til: string, sk: Skeyti): string {
  const lén = fra.split('@')[1] ?? 'jurtalind.is'
  const hausar = [
    `From: =?UTF-8?B?${b64('Jurtalind')}?= <${fra}>`,
    `To: <${til}>`,
    ...(sk.svaraTil ? [`Reply-To: <${einlina(sk.svaraTil)}>`] : []),
    `Subject: ${kodadHaus(sk.efni)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${lén}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ]
  const meginmal = (b64(sk.texti.replace(/\r?\n/g, '\r\n')).match(/.{1,76}/g) ?? []).join('\r\n')
  return `${hausar.join('\r\n')}\r\n\r\n${meginmal}\r\n`
}

/** Sendir skeyti á hvert netfang í TILKYNNING_NETFONG. Kastar aldrei. */
export async function senda(env: Env, sk: Skeyti): Promise<void> {
  const fra = env.POSTUR_FRA
  const vidtakendur = (env.TILKYNNING_NETFONG ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (!env.POSTUR || !fra || vidtakendur.length === 0) return
  await Promise.all(
    vidtakendur.map(async (til) => {
      try {
        await sendir(env, fra, til, smidaPost(fra, til, sk))
      } catch (e) {
        console.error('Tilkynning sendist ekki', til, e instanceof Error ? e.message : e)
      }
    }),
  )
}

export const bokunarSkeyti = (b: Bokun, slod: string): Skeyti => ({ efni: L.efni(b.nafn), texti: tilkynningarTexti(b, slod), svaraTil: b.netfang })

const I = vefur.innsendingTilkynning

/** Skeyti um nýtt efni frá lesanda (spurning, minning, fundur, athugasemd), SPEC.md 6h. */
export function lesendaSkeyti(o: { gerd: keyof typeof I.gerdir; nafn: string | null; netfang?: string | null; um?: string | null; texti: string; slod: string }): Skeyti {
  const lina = (merki: string, gildi: string | null | undefined) => `${merki}: ${gildi || L.ekkiTilgreint}`
  return {
    efni: I.efni(I.gerdir[o.gerd], o.um),
    svaraTil: o.netfang,
    texti: [
      I.inngangur(I.gerdir[o.gerd]),
      '',
      lina(T.nafn, o.nafn),
      ...(o.netfang !== undefined ? [lina(T.netfang, o.netfang)] : []),
      ...(o.um ? [lina(I.um, o.um)] : []),
      '',
      o.texti,
      '',
      I.yfirferd,
      L.bidrod(o.slod),
      '',
    ].join('\n'),
  }
}

/** Sendir í bakgrunni (waitUntil) svo lesandinn bíði ekki eftir póstinum. */
export async function tilkynna(c: { env: Env; executionCtx: { waitUntil(p: Promise<unknown>): void } }, sk: Skeyti): Promise<void> {
  const p = senda(c.env, sk)
  try {
    c.executionCtx.waitUntil(p)
  } catch {
    await p
  }
}
