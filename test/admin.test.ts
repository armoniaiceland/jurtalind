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

    // Reitirnir sýna núverandi texta: eigin texta eða sjálfgefinn
    const textasida = await (await fetchW('/admin/textar', { headers: h })).text()
    expect(textasida).toContain('value="mosinn gefur"')
    expect(textasida).toContain('Íslenskur jurtavefur Guðnýjar Láru grasalæknis.</textarea>')
    // Óbreyttur sjálfgefinn texti er ekki vistaður
    await fetchW('/admin/textar', { method: 'POST', headers: h, body: new URLSearchParams({ 'fotur.lysing': 'Íslenskur jurtavefur Guðnýjar Láru grasalæknis.' }).toString() })
    expect(await env.DB.prepare("SELECT COUNT(*) n FROM textar WHERE lykill = 'fotur.lysing'").first('n')).toBe(0)
  })

  it('hafnar ógildu formi án þess að vista', async () => {
    const r = await fetchW('/admin/greinar/ny', { method: 'POST', headers: await hausar(), body: 'titill=&flokkur=rugl' })
    expect(r.status).toBe(400)
  })
})

describe('innflutningur tegundaskrár', () => {
  it('sýnir yfirlit án þess að vista, vistar svo og escape-ar notendatexta', async () => {
    const csv = 'Heiti;Latneskt heiti;Nytjar\nInnflutt <b>jurt</b>;Innfluttia testis;te\n'
    const form = new FormData()
    form.append('skra', new File([csv], 'skra.csv', { type: 'text/csv' }))
    const { 'Content-Type': _, ...an } = await hausar()
    const r = await fetchW('/admin/tegundir/innflutningur', { method: 'POST', headers: an, body: form })
    expect(r.status).toBe(200)
    const html = await r.text()
    expect(html).toContain('Innflutt &lt;b&gt;jurt&lt;/b&gt;')
    expect(html).toContain('Vista 1 nýjar og 0 breyttar')
    expect(await env.DB.prepare("SELECT 1 FROM tegundir WHERE latneskt_heiti = 'Innfluttia testis'").first()).toBeNull()

    const v = await fetchW('/admin/tegundir/innflutningur/vista', { method: 'POST', headers: await hausar(), body: new URLSearchParams({ texti: csv }).toString() })
    expect(v.status).toBe(200)
    expect(await v.text()).toContain('Vistað: 1 nýjar og 0 breyttar')
    expect(await env.DB.prepare("SELECT stada FROM tegundir WHERE latneskt_heiti = 'Innfluttia testis'").first()).toEqual({ stada: 'drog' })
  })

  it('krefst innskráningar og sama uppruna', async () => {
    expect((await fetchW('/admin/tegundir/innflutningur')).status).toBe(403)
    const r = await fetchW('/admin/tegundir/innflutningur/vista', { method: 'POST', headers: { ...(await hausar()), Origin: 'https://vondur.is' }, body: 'texti=Heiti%0Ax' })
    expect(r.status).toBe(403)
  })

  it('býður sýnidæmi og tengil af tegundalistanum', async () => {
    const r = await fetchW('/admin/tegundir/innflutningur/synidaemi.csv', { headers: await hausar() })
    expect(r.headers.get('Content-Type')).toContain('text/csv')
    expect(await r.text()).toContain('Heiti;Latneskt heiti')
    expect(await (await fetchW('/admin/tegundir', { headers: await hausar() })).text()).toContain('/admin/tegundir/innflutningur')
  })
})

describe('staðfesting leitarvéla', () => {
  it('meta-merki birtist aðeins með gildum kóða, líka þótt allt merkið sé límt inn', async () => {
    const { stadfestingarkodi } = await import('../src/views/vefur')
    expect(stadfestingarkodi('')).toBeUndefined()
    expect(stadfestingarkodi('abc"><script>')).toBeUndefined()
    expect(stadfestingarkodi('<meta name="google-site-verification" content="AbC_123-xyzQWERTY" />')).toBe('AbC_123-xyzQWERTY')
    expect(stadfestingarkodi(' 0123456789ABCDEF ')).toBe('0123456789ABCDEF')
  })
})
