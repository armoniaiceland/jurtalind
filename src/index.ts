import { Hono } from 'hono'
import type { AppEnv } from './env'
import { krefjastInnskraningar, sammaUppruni } from './middleware/auth'
import { adminApp } from './routes/admin'
import { api } from './routes/api'
import { midlar } from './routes/media'
import { ekkiFundid, opinbert } from './routes/public'
import { saekjaTexta } from './lib/vefur'

const app = new Hono<AppEnv>()

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "style-src 'self'",
  "script-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

app.use('*', async (c, next) => {
  await next()
  c.header('Content-Security-Policy', CSP)
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
  c.header('X-Frame-Options', 'DENY')
})

app.use('/admin/*', sammaUppruni)
app.use('/admin', sammaUppruni)
app.route('/admin', adminApp)

app.use('/api/*', sammaUppruni, krefjastInnskraningar)
app.route('/api', api)

app.route('/m', midlar)

app.get('/robots.txt', (c) => c.text('User-agent: *\nDisallow: /admin\nDisallow: /api\n'))

app.route('/', opinbert)

app.notFound(async (c) => ekkiFundid(c, await saekjaTexta(c.env.DB)))

export default app
