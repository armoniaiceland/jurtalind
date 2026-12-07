// Innskráning með lykilorði (SPEC.md, kafli 3). Kakan er undirrituð með SESSION_LYKILL.

import type { Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../env'
import { stadfestaSetu } from '../lib/lykilord'

export const KAKA = 'jl_seta'
export const SETA_SEK = 60 * 60 * 24 * 30

export async function erInnskrad(c: Context<AppEnv>): Promise<boolean> {
  return stadfestaSetu(getCookie(c, KAKA), c.env.SESSION_LYKILL, c.env.ADMIN_LYKILORD_HASH)
}

/** Leyfir aðeins slóðir innan admin eftir innskráningu (engin opin áframsending). */
export function oruggAfturSlod(s: string | undefined): string {
  return s && /^\/admin(?:[/?#]|$)/.test(s) && !s.includes('//') && !s.includes('\\') ? s : '/admin'
}

export const krefjastInnskraningar = createMiddleware<AppEnv>(async (c, next) => {
  if (await erInnskrad(c)) {
    await next()
    c.header('Cache-Control', 'no-store')
    return
  }
  if (c.req.path.startsWith('/api')) return c.json({ villa: 'innskraning' }, 401)
  const url = new URL(c.req.url)
  return c.redirect(`/admin/innskraning?aftur=${encodeURIComponent(url.pathname + url.search)}`, 303)
})

/** Hafnar POST/PUT/DELETE frá öðrum vefjum (CSRF). Kakan er líka SameSite=Strict. */
export const sammaUppruni = createMiddleware<AppEnv>(async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    const origin = c.req.header('origin')
    const site = c.req.header('sec-fetch-site')
    const okkar = new URL(c.req.url).origin
    if ((origin && origin !== okkar) || (!origin && site && site !== 'same-origin')) {
      return c.text('Forbidden', 403)
    }
  }
  await next()
})
