// „Spurt og svarað“ á tegundasíðum (SPEC.md 6j): spurningar og svör búin til úr gögnum
// tegundarinnar (tínslutími, búsvæði, nytjar og varúð), á tungumáli beiðninnar.
// Birtist á síðunni og sem FAQPage-gögn fyrir leitarvélar.

import { manudir, tinsluhlutar, vefur } from '../i18n'
import { textiUrMd } from './seo'
import type { Tinslubil } from './tinsla'

export type Spurning = { s: string; svar: string }

const NYTJAROD = ['laekningar', 'te', 'matur', 'krydd', 'litun', 'fodur', 'bad']

/** „a, b og c“ */
export function upptalning(lidir: string[], og: string): string {
  if (lidir.length <= 1) return lidir.join('')
  return `${lidir.slice(0, -1).join(', ')} ${og} ${lidir[lidir.length - 1]}`
}

export function spurtUmTegund(
  j: { heiti: string; riki: string; hopur?: string | null; busvaedi_md?: string | null; varast_md?: string | null },
  tinslubil: Tinslubil[],
  nytjar: string[],
): Spurning[] {
  const S = vefur.tegundSpurt
  const ft = S.fleirtala(j.heiti)
  const heiti = S.iSetningu(j.heiti)
  const ut: Spurning[] = []

  if (tinslubil.length > 0) {
    const bil = tinslubil.map((b) => {
      const man = vefur.dagatal.bil(S.manudur(manudir[b.fra - 1]), S.manudur(manudir[b.til - 1]))
      return tinslubil.length > 1 || (b.hluti !== 'heil' && b.hluti !== 'sveppur') ? vefur.dagatal.hlutiOgBil(tinsluhlutar[b.hluti], man) : man.charAt(0).toUpperCase() + man.slice(1)
    })
    ut.push({ s: S.hvenaer(heiti, ft), svar: S.hvenaerSvar(bil.join('. ')) })
  }

  const busvaedi = textiUrMd(j.busvaedi_md, 300)
  if (busvaedi) ut.push({ s: S.hvar(heiti, ft), svar: busvaedi })

  const ord = NYTJAROD.filter((n) => nytjar.includes(n)).map((n) => S.nytjaord[n]).filter((x): x is string => !!x)
  if (ord.length > 0) ut.push({ s: S.nytjar(heiti, ft), svar: S.nytjarSvar(j.riki === 'sveppur' ? 'sveppur' : (j.hopur ?? 'jurt'), upptalning(ord, S.og)) })

  const varast = textiUrMd(j.varast_md, 300)
  if (varast) ut.push({ s: S.varast, svar: varast })

  return ut
}
