// JSON-API fyrir admin (varið). Í bili aðeins myndir: formin sjálf eru venjuleg
// HTML-form sem senda beint á /admin (sjá SPEC.md, kafla 5).

import { Hono } from 'hono'
import type { AppEnv, Env } from '../env'
import { myndSlod } from '../lib/vefur'

export const api = new Hono<AppEnv>()

const HAMARK_FULL = 6 * 1024 * 1024
const HAMARK_LITIL = 1024 * 1024

type Snid = { mime: string; ending: string }

/** Les fyrstu bætin til að staðfesta að skráin sé WebP eða JPEG (treystum ekki Content-Type). */
function greinaSnid(b: Uint8Array): Snid | null {
  const ascii = (a: number, z: number) => String.fromCharCode(...b.slice(a, z))
  if (b.length > 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { mime: 'image/webp', ending: 'webp' }
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ending: 'jpg' }
  return null
}

const heiltala = (v: unknown, hamark: number) => {
  const n = Number(v)
  return Number.isInteger(n) && n > 0 && n <= hamark ? n : null
}

/**
 * POST /api/myndir: multipart með `full` og `litil` (báðar þegar minnkaðar í vafranum),
 * `alt`, `breidd` og `haed`. Skilar {id, url, litil}.
 */
api.post('/myndir', async (c) => {
  const form = await c.req.parseBody()
  const full = form.full
  const litil = form.litil
  const alt = typeof form.alt === 'string' ? form.alt.trim().slice(0, 300) : ''
  if (!(full instanceof File) || !alt) return c.json({ villa: 'full og alt eru skylda' }, 400)
  if (full.size > HAMARK_FULL || (litil instanceof File && litil.size > HAMARK_LITIL)) return c.json({ villa: 'of stór' }, 413)

  const fullBaeti = new Uint8Array(await full.arrayBuffer())
  const snid = greinaSnid(fullBaeti)
  if (!snid) return c.json({ villa: 'aðeins WebP eða JPEG' }, 415)
  let litilBaeti: Uint8Array | null = null
  let litilSnid: Snid | null = null
  if (litil instanceof File && litil.size > 0) {
    litilBaeti = new Uint8Array(await litil.arrayBuffer())
    litilSnid = greinaSnid(litilBaeti)
    if (!litilSnid) return c.json({ villa: 'aðeins WebP eða JPEG' }, 415)
  }

  const nu = new Date()
  const mappa = `myndir/${nu.getUTCFullYear()}/${String(nu.getUTCMonth() + 1).padStart(2, '0')}`
  const uuid = crypto.randomUUID()
  const key = `${mappa}/${uuid}.${snid.ending}`
  const keyLitil = litilSnid ? `${mappa}/${uuid}-600.${litilSnid.ending}` : null
  const geymsla = { httpMetadata: { contentType: snid.mime, cacheControl: 'public, max-age=31536000, immutable' } }

  await c.env.MEDIA.put(key, fullBaeti, geymsla)
  if (keyLitil && litilBaeti && litilSnid) {
    await c.env.MEDIA.put(keyLitil, litilBaeti, { httpMetadata: { ...geymsla.httpMetadata, contentType: litilSnid.mime } })
  }
  const r = await c.env.DB.prepare('INSERT INTO myndir (r2_key, r2_key_litil, alt, breidd, haed) VALUES (?, ?, ?, ?, ?) RETURNING id')
    .bind(key, keyLitil, alt, heiltala(form.breidd, 10_000), heiltala(form.haed, 10_000))
    .first<{ id: number }>()
  return c.json({ id: r!.id, url: myndSlod(key), litil: myndSlod(keyLitil ?? key), alt }, 201)
})

export async function eydaMynd(env: Env, id: number): Promise<boolean> {
  const m = await env.DB.prepare('SELECT r2_key, r2_key_litil FROM myndir WHERE id = ?').bind(id).first<{ r2_key: string; r2_key_litil: string | null }>()
  if (!m) return false
  await env.DB.prepare('DELETE FROM myndir WHERE id = ?').bind(id).run()
  await env.MEDIA.delete([m.r2_key, ...(m.r2_key_litil ? [m.r2_key_litil] : [])])
  return true
}

api.delete('/myndir/:id{[0-9]+}', async (c) => {
  return (await eydaMynd(c.env, Number(c.req.param('id')))) ? c.body(null, 204) : c.json({ villa: 'fannst ekki' }, 404)
})
