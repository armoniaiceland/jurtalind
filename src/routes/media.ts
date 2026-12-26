// /m/*: myndir og hljóð úr R2. Lyklar breytast aldrei, svo skyndiminnið má vera ár.

import { Hono } from 'hono'
import type { AppEnv } from '../env'

export const midlar = new Hono<AppEnv>()

midlar.get('/*', async (c) => {
  const key = c.req.path.replace(/^\/m\//, '')
  if (!/^(myndir|hljod)\/[0-9]{4}\/[0-9]{2}\/[A-Za-z0-9-]+\.(webp|jpg|webm|m4a|mp4)$/.test(key)) return c.notFound()
  const obj = await c.env.MEDIA.get(key)
  if (!obj) return c.notFound()
  const h = new Headers()
  obj.writeHttpMetadata(h)
  h.set('Cache-Control', 'public, max-age=31536000, immutable')
  h.set('ETag', obj.httpEtag)
  return new Response(obj.body, { headers: h })
})
