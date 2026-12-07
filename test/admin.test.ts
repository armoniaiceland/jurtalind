import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose'
import { beforeAll, describe, expect, it } from 'vitest'
import { md } from '../src/lib/markdown'
import { buaTilSlug } from '../src/lib/texti'
import { setjaLyklaSaekjara } from '../src/middleware/auth'

const B = 'https://jurtalind.test'
const SAMI = { Origin: B, 'Content-Type': 'application/x-www-form-urlencoded' }
const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual', ...init }))

let lykill: CryptoKey
let annarLykill: CryptoKey

beforeAll(async () => {
  const par = await generateKeyPair('RS256')
  lykill = par.privateKey
  annarLykill = (await generateKeyPair('RS256')).privateKey
  const jwk = { ...(await exportJWK(par.publicKey)), kid: 'k1', alg: 'RS256' }
  setjaLyklaSaekjara(() => createLocalJWKSet({ keys: [jwk] }))
})

async function tokn(o: { email?: string; aud?: string; iss?: string; exp?: string; key?: CryptoKey } = {}) {
  return new SignJWT({ email: o.email ?? 'stefan@tolvuadstod.is' })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer(o.iss ?? `https://${env.ACCESS_TEAM_DOMAIN}`)
    .setAudience(o.aud ?? env.ACCESS_AUD)
    .setIssuedAt()
    .setExpirationTime(o.exp ?? '1h')
    .sign(o.key ?? lykill)
}

async function hausar(o?: Parameters<typeof tokn>[0]) {
  return { ...SAMI, 'Cf-Access-Jwt-Assertion': await tokn(o) }
}

describe('Cloudflare Access', () => {
  it('hleypir leyfðu netfangi inn (óháð hástöfum)', async () => {
    expect((await fetchW('/admin', { headers: await hausar() })).status).toBe(200)
    expect((await fetchW('/admin', { headers: await hausar({ email: 'VETRARKVOLD@gmail.com' }) })).status).toBe(200)
  })

  it('hafnar án tókns, röngu netfangi, aud, iss, útrunnu og fölsuðu tókni', async () => {
    expect((await fetchW('/admin')).status).toBe(403)
    expect((await fetchW('/api/myndir', { method: 'POST', headers: { Origin: B } })).status).toBe(401)
    for (const o of [
      { email: 'vondur@example.com' },
      { aud: 'annad-forrit' },
      { iss: 'https://vondur.cloudflareaccess.com' },
      { exp: '-1m' },
      { key: annarLykill },
    ]) {
      expect((await fetchW('/admin', { headers: await hausar(o) })).status, JSON.stringify(Object.keys(o))).toBe(403)
    }
  })

  it('hafnar POST frá öðrum vef', async () => {
    const r = await fetchW('/admin/textar', { method: 'POST', headers: { ...(await hausar()), Origin: 'https://vondur.is' }, body: 'x=1' })
    expect(r.status).toBe(403)
  })
})

describe('texti', () => {
  it('býr til slóðir án sérstafa', () => {
    expect(buaTilSlug('Manstu lyktina af blóðbergi?')).toBe('manstu-lyktina-af-blodbergi')
    expect(buaTilSlug('Þjóðtrú og ætihvönn')).toBe('thjodtru-og-aetihvonn')
  })
  it('Markdown leyfir ekki HTML eða hættulega tengla', () => {
    const h = md('<script>x</script>\n\n[a](javascript:alert(1)) [b](https://armonia.is) ![c](https://vondur.is/x.png)')
    expect(h).not.toContain('<script')
    expect(h).not.toContain('javascript:')
    expect(h).not.toContain('vondur.is')
    expect(h).toContain('href="https://armonia.is"')
  })
})

describe('admin', () => {
  it('býr til grein, birtir hana og breytir texta vefsins', async () => {
    const h = await hausar()
    const ny = await fetchW('/admin/greinar/ny', { method: 'POST', headers: h, body: new URLSearchParams({ titill: 'Mosar á Íslandi', flokkur: 'grasafraedi', meginmal_md: 'Halló **mosi**', stada: 'birt' }).toString() })
    expect(ny.status).toBe(303)
    const sida = await fetchW('/greinar/mosar-a-islandi')
    expect(sida.status).toBe(200)
    const html = await sida.text()
    expect(html).toContain('<strong>mosi</strong>')
    expect(html).toMatch(/href="\/admin\/greinar\/\d+"/)

    // Sama heiti aftur fær sjálfkrafa -2
    await fetchW('/admin/greinar/ny', { method: 'POST', headers: h, body: new URLSearchParams({ titill: 'Mosar á Íslandi', flokkur: 'grasafraedi', stada: 'drog' }).toString() })
    expect(await env.DB.prepare("SELECT COUNT(*) n FROM greinar WHERE slug = 'mosar-a-islandi-2'").first('n')).toBe(1)
    // Drög eru ekki opinber
    expect((await fetchW('/greinar/mosar-a-islandi-2')).status).toBe(404)

    const t = await fetchW('/admin/textar', { method: 'POST', headers: h, body: new URLSearchParams({ 'forsida.titill_b': 'mosinn gefur' }).toString() })
    expect(t.status).toBe(303)
    expect(await (await fetchW('/')).text()).toContain('mosinn gefur')
  })

  it('hafnar ógildu formi án þess að vista', async () => {
    const r = await fetchW('/admin/greinar/ny', { method: 'POST', headers: await hausar(), body: 'titill=&flokkur=rugl' })
    expect(r.status).toBe(400)
  })
})
