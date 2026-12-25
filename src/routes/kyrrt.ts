// Kyrrstæðar skrár vefsins (CSS, JS, letur, sjálfgefna myndbandið) úr R2 undir `vefur/`.
// Þær eru sendar þangað úr public/ með `npm run kyrrt` (sjá scripts/kyrrt.mjs).
// Workers Static Assets er ekki notað, því upphleðsla þess virkar ekki í gegnum
// proxy-ið í skýjaumhverfinu (sjá SPEC.md, kafla 2).

import { Hono } from 'hono'
import type { AppEnv } from '../env'

export const kyrrt = new Hono<AppEnv>()

const tegundir: Record<string, string> = {
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  png: 'image/png',
  mp4: 'video/mp4',
  webm: 'video/webm',
  pdf: 'application/pdf',
}

// CSS og JS breytast með nýjum útgáfum: stutt skyndiminni + ETag. Annað breytist sjaldan.
const minni = (ending: string) => (ending === 'css' || ending === 'js' ? 'public, max-age=300' : 'public, max-age=2592000')

export const KYRRAR_SLODIR = ['/style.css', '/admin.js', '/deila.js', '/postlisti.js', '/turnstile.js', '/favicon.svg', '/apple-touch-icon.png', '/merki.svg', '/fonts/*', '/myndir/*', '/skjol/*']

kyrrt.get('*', async (c) => {
  const slod = c.req.path
  const m = /^\/((?:fonts\/|myndir\/|skjol\/)?[a-z0-9-]+\.(css|js|svg|woff2|jpg|webp|png|mp4|webm|pdf))$/.exec(slod)
  if (!m) return c.notFound()
  const [, nafn, ending] = m
  const range = c.req.header('range')
  const obj = await c.env.MEDIA.get(`vefur/${nafn}`, {
    onlyIf: c.req.raw.headers,
    range: range ? c.req.raw.headers : undefined,
  })
  if (!obj) return c.notFound()
  const h = new Headers({
    'Content-Type': tegundir[ending],
    'Cache-Control': minni(ending),
    ETag: obj.httpEtag,
    'Accept-Ranges': 'bytes',
  })
  if (ending === 'pdf') h.set('Content-Disposition', `inline; filename="${nafn.split('/').pop()}"`)
  if (!('body' in obj)) return new Response(null, { status: 304, headers: h })
  if (obj.range && range) {
    const r = obj.range as { offset: number; length: number }
    h.set('Content-Range', `bytes ${r.offset}-${r.offset + r.length - 1}/${obj.size}`)
    return new Response(obj.body, { status: 206, headers: h })
  }
  return new Response(obj.body, { headers: h })
})
