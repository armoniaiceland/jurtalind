// Innskráning með Cloudflare Access (SPEC.md, kafli 3).
//
// Access stendur fyrir framan /admin* og /api* og sendir kóða í tölvupóst. Workerinn
// treystir því ekki blint: hann staðfestir sjálfur `Cf-Access-Jwt-Assertion` (RS256)
// gegn lyklum teymisins, athugar `aud`, `iss` og gildistíma, og að netfangið sé á
// listanum ACCESS_NETFONG.

import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'
import type { AppEnv, Env } from '../env'

const lyklasett = new Map<string, JWTVerifyGetKey>()

/** Hægt að skipta út í prófum. */
export let saekjaLykla = (teymi: string): JWTVerifyGetKey => {
  let s = lyklasett.get(teymi)
  if (!s) {
    s = createRemoteJWKSet(new URL(`https://${teymi}/cdn-cgi/access/certs`))
    lyklasett.set(teymi, s)
  }
  return s
}
export function setjaLyklaSaekjara(f: (teymi: string) => JWTVerifyGetKey) {
  saekjaLykla = f
}

export function leyfdNetfong(env: Env): string[] {
  return (env.ACCESS_NETFONG ?? '')
    .split(',')
    .map((n) => n.trim().toLowerCase())
    .filter(Boolean)
}

/** Skilar netfangi notandans ef hann er innskráður og á listanum, annars null. */
export async function innskradurNotandi(c: Context<AppEnv>): Promise<string | null> {
  const env = c.env
  // Staðbundin þróun: framhjáhlaup aðeins ef ENVIRONMENT === "dev". Aldrei í framleiðslu.
  if (env.ENVIRONMENT === 'dev' && !env.ACCESS_AUD) return 'dev@localhost'

  const tokn = c.req.header('cf-access-jwt-assertion')
  if (!tokn || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null
  try {
    const { payload } = await jwtVerify(tokn, saekjaLykla(env.ACCESS_TEAM_DOMAIN), {
      issuer: `https://${env.ACCESS_TEAM_DOMAIN}`,
      audience: env.ACCESS_AUD,
      algorithms: ['RS256'],
    })
    const netfang = typeof payload.email === 'string' ? payload.email.toLowerCase() : ''
    return netfang && leyfdNetfong(env).includes(netfang) ? netfang : null
  } catch {
    return null
  }
}

export const krefjastInnskraningar = createMiddleware<AppEnv>(async (c, next) => {
  if (await innskradurNotandi(c)) {
    await next()
    c.header('Cache-Control', 'no-store')
    return
  }
  if (c.req.path.startsWith('/api')) return c.json({ villa: 'innskraning' }, 401)
  c.header('Cache-Control', 'no-store')
  return c.text('Aðgangur bannaður.', 403)
})

/** Hafnar POST/PUT/DELETE frá öðrum vefjum (CSRF). */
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
