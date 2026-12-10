import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { setjaTurnstileStadfestingu } from '../src/lib/samskipti'
import { setjaLyklaSaekjara } from '../src/middleware/auth'

const B = 'https://jurtalind.test'
const SAMI = { Origin: B, 'Content-Type': 'application/x-www-form-urlencoded' }
const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual', ...init }))

let ip = 0
const senda = (gogn: [string, string][], o: { turnstile?: boolean } = {}) =>
  fetchW('/boka', {
    method: 'POST',
    headers: { ...SAMI, 'cf-connecting-ip': `10.1.0.${++ip}` },
    body: new URLSearchParams([['samthykki', '1'], ['cf-turnstile-response', o.turnstile === false ? '' : 'gott'], ...gogn]),
  })

let lykill: CryptoKey
const adminHausar = async () => ({
  ...SAMI,
  'Cf-Access-Jwt-Assertion': await new SignJWT({ email: 'stefan@tolvuadstod.is' })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer(`https://${env.ACCESS_TEAM_DOMAIN}`)
    .setAudience(env.ACCESS_AUD)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(lykill),
})

beforeAll(async () => {
  const par = await generateKeyPair('RS256')
  lykill = par.privateKey
  const jwk = { ...(await exportJWK(par.publicKey)), kid: 'k1', alg: 'RS256' }
  setjaLyklaSaekjara(() => createLocalJWKSet({ keys: [jwk] }))
  setjaTurnstileStadfestingu(async (leyndo, token) => leyndo === 'profun-leyndarmal' && token === 'gott')
})

beforeEach(async () => {
  await env.DB.batch(['timabokanir', 'innsendingatakmork'].map((t) => env.DB.prepare(`DELETE FROM ${t}`)))
})

const framtid = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10)

describe('Tímabókun', () => {
  it('hnappurinn er efst á öllum síðum og formið virkar án JS', async () => {
    const forsida = await (await fetchW('/')).text()
    expect(forsida).toContain('href="/boka"')
    expect(forsida).toContain('Bóka tíma hjá Guðnýju Láru')
    const h = await (await fetchW('/boka')).text()
    expect(h).toContain('action="/boka"')
    expect(h).toContain('name="erindi"')
    expect(h).toContain('type="date"')
  })

  it('vistar ósk um tíma og sýnir þakkir', async () => {
    const r = await senda([
      ['nafn', 'Sigga Jóns'],
      ['netfang', 'sigga@example.com'],
      ['simi', '+354 555 1234'],
      ['hvernig', 'sima'],
      ['dagsetning', framtid],
      ['timi', 'morgun'],
      ['timi', 'kvold'],
      ['timi', 'rugl'],
      ['dagar', 'Virka daga'],
      ['erindi', 'Mig langar að ræða <b>vallhumal</b>.'],
    ])
    expect(r.status).toBe(303)
    expect(r.headers.get('Location')).toBe('/boka/takk')
    const b = await env.DB.prepare('SELECT * FROM timabokanir').first<any>()
    expect(b).toMatchObject({ nafn: 'Sigga Jóns', netfang: 'sigga@example.com', simi: '+354 555 1234', hvernig: 'sima', dagsetning: framtid, timi: 'morgun,kvold', stada: 'ny' })
    expect((await fetchW('/boka/takk')).status).toBe(200)
  })

  it('hafnar ógildu: vantar erindi, ógilt netfang, liðinn dagur og án Turnstile', async () => {
    const r = await senda([
      ['nafn', 'Sigga'],
      ['netfang', 'ekki-netfang'],
      ['dagsetning', '2020-01-01'],
      ['erindi', ''],
    ])
    expect(r.status).toBe(400)
    const r2 = await senda([['nafn', 'Sigga'], ['netfang', 's@example.com'], ['erindi', 'Halló']], { turnstile: false })
    expect(r2.status).toBe(400)
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM timabokanir').first<any>()).n).toBe(0)
  })

  it('grasakonan sér bókunina í admin, merkir hana og eyðir', async () => {
    await senda([['nafn', 'Jón'], ['netfang', 'jon@example.com'], ['erindi', 'Te við <script>kvefi</script>']])
    const b = await env.DB.prepare('SELECT id FROM timabokanir').first<any>()
    const yfirlit = await (await fetchW('/admin', { headers: await adminHausar() })).text()
    expect(yfirlit).toContain('1 ný ósk um tíma')
    const listi = await (await fetchW('/admin/timabokanir', { headers: await adminHausar() })).text()
    expect(listi).toContain('mailto:jon%40example.com')
    expect(listi).not.toContain('<script>kvefi')
    const r = await fetchW(`/admin/timabokanir/${b.id}`, { method: 'POST', headers: await adminHausar(), body: new URLSearchParams({ minnispunktar: 'Hringja á mánudag', adgerd: 'stadfest' }) })
    expect(r.status).toBe(303)
    expect(await env.DB.prepare('SELECT stada, minnispunktar FROM timabokanir').first<any>()).toEqual({ stada: 'stadfest', minnispunktar: 'Hringja á mánudag' })
    await fetchW(`/admin/timabokanir/${b.id}/eyda`, { method: 'POST', headers: await adminHausar() })
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM timabokanir').first<any>()).n).toBe(0)
    expect((await fetchW('/admin/timabokanir')).status).toBe(403)
  })
})
