import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { A_KLUKKUSTUND, setjaTurnstileStadfestingu } from '../src/lib/samskipti'
import { setjaLyklaSaekjara } from '../src/middleware/auth'

const B = 'https://jurtalind.test'
const SAMI = { Origin: B, 'Content-Type': 'application/x-www-form-urlencoded' }
const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual', ...init }))

let ip = 0
/** POST frá „lesanda“ með nýrri IP-tölu í hvert sinn nema annað sé tekið fram. */
const senda = (url: string, gogn: Record<string, string>, o: { ip?: string; turnstile?: boolean } = {}) =>
  fetchW(url, {
    method: 'POST',
    headers: { ...SAMI, 'cf-connecting-ip': o.ip ?? `10.0.0.${++ip}` },
    body: new URLSearchParams({ samthykki: '1', 'cf-turnstile-response': o.turnstile === false ? '' : 'gott', ...gogn }),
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
const adminPost = async (url: string, gogn: Record<string, string>) =>
  fetchW(url, { method: 'POST', headers: await adminHausar(), body: new URLSearchParams(gogn) })

beforeAll(async () => {
  const par = await generateKeyPair('RS256')
  lykill = par.privateKey
  const jwk = { ...(await exportJWK(par.publicKey)), kid: 'k1', alg: 'RS256' }
  setjaLyklaSaekjara(() => createLocalJWKSet({ keys: [jwk] }))
  setjaTurnstileStadfestingu(async (leyndo, token) => leyndo === 'profun-leyndarmal' && token === 'gott')
  await env.DB.batch([
    env.DB.prepare("INSERT INTO tegundir (id, slug, heiti, riki, sida, stada) VALUES (1, 'blodberg', 'Blóðberg', 'jurt', 1, 'birt'), (2, 'leyni', 'Leynijurt', 'jurt', 1, 'drog')"),
    env.DB.prepare("INSERT INTO greinar (id, slug, titill, flokkur, stada) VALUES (1, 'um-te', 'Um te', 'pistill', 'birt')"),
  ])
})

beforeEach(async () => {
  await env.DB.batch(['spurningar', 'athugasemdir', 'innsendingar', 'innsendingatakmork'].map((t) => env.DB.prepare(`DELETE FROM ${t}`)))
})

const lykillUr = (r: Response) => r.headers.get('Location')!.match(/^\/eyda\/([a-z0-9]+)\?ny=1$/)![1]

describe('Spurðu grasakonuna', () => {
  it('vistar spurningu sem bíður og birtir hana ekki fyrr en hún er samþykkt með svari', async () => {
    const r = await senda('/spurningar', { spurning: 'Hvenær tíni ég <b>blóðberg</b>?', tegund_id: '1', nafn: 'Sigga', netfang: 'sigga@example.com' })
    expect(r.status).toBe(303)
    const s = await env.DB.prepare('SELECT * FROM spurningar').first<any>()
    expect(s).toMatchObject({ stada: 'bidur', tegund_id: 1, nafn: 'Sigga', netfang: 'sigga@example.com', samthykki_birting: 1 })
    expect(await (await fetchW('/spurningar')).text()).not.toContain('blóðberg</b>')

    // Án svars er ekki hægt að birta.
    const an = await adminPost(`/admin/innsendingar/spurning/${s.id}`, { texti: s.spurning, adgerd: 'birta' })
    expect(an.headers.get('Location')).toContain('v=svar')
    expect((await env.DB.prepare('SELECT stada FROM spurningar').first<any>()).stada).toBe('bidur')

    await adminPost(`/admin/innsendingar/spurning/${s.id}`, { texti: s.spurning, tegund_id: '1', svar_md: 'Í **júlí**.', adgerd: 'birta' })
    const birt = await env.DB.prepare('SELECT stada, birt_at FROM spurningar').first<any>()
    expect(birt.stada).toBe('birt')
    expect(birt.birt_at).toBeTruthy()

    for (const slod of ['/spurningar', '/jurtir/blodberg']) {
      const html = await (await fetchW(slod)).text()
      expect(html, slod).toContain('&lt;b&gt;blóðberg&lt;/b&gt;')
      expect(html, slod).toContain('<strong>júlí</strong>')
      expect(html, slod).not.toContain('sigga@example.com')
    }
  })

  it('hafnar tegund sem er ekki birt', async () => {
    const r = await senda('/spurningar', { spurning: 'Hæ', tegund_id: '2' })
    expect(r.status).toBe(400)
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM spurningar').first('n')).toBe(0)
  })
})

describe('ruslvörn', () => {
  it('lætur sem ekkert sé ef gildran er fyllt út, en vistar ekkert', async () => {
    const r = await senda('/spurningar', { spurning: 'Kauptu úr', vefsida: 'http://rusl.example' })
    expect(r.status).toBe(200)
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM spurningar').first('n')).toBe(0)
  })

  it('krefst samþykkis og Turnstile', async () => {
    const an = await fetchW('/spurningar', { method: 'POST', headers: SAMI, body: new URLSearchParams({ spurning: 'x', 'cf-turnstile-response': 'gott' }) })
    expect(an.status).toBe(400)
    expect((await senda('/spurningar', { spurning: 'x' }, { turnstile: false })).status).toBe(400)
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM spurningar').first('n')).toBe(0)
  })

  it('takmarkar fjölda innsendinga frá sömu IP-tölu og vistar ekki IP-töluna', async () => {
    for (let i = 0; i < A_KLUKKUSTUND; i++) expect((await senda('/spurningar', { spurning: `s${i}` }, { ip: '192.0.2.7' })).status).toBe(303)
    expect((await senda('/spurningar', { spurning: 'ein enn' }, { ip: '192.0.2.7' })).status).toBe(400)
    expect((await senda('/spurningar', { spurning: 'önnur IP' })).status).toBe(303)
    const { results } = await env.DB.prepare('SELECT lykill FROM innsendingatakmork').all<{ lykill: string }>()
    expect(results.every((r) => !r.lykill.includes('192.0.2.7'))).toBe(true)
  })

  it('hafnar POST frá öðrum vef', async () => {
    const r = await fetchW('/spurningar', { method: 'POST', headers: { ...SAMI, Origin: 'https://vondur.is' }, body: 'spurning=x&samthykki=1' })
    expect(r.status).toBe(403)
  })
})

describe('minningar og fundir', () => {
  it('krefst netfangs og birtir samþykkt á /innsending og síðu jurtarinnar', async () => {
    expect((await senda('/innsending', { tegund: 'minning', texti: 'Amma' })).status).toBe(400)
    const r = await senda('/innsending', { tegund: 'fundur', tegund_id: '1', texti: 'Sá hana\nvið lækinn', netfang: 'a@example.com', byggdarlag: 'Skagafjörður', dags_athugunar: '2026-07-01', blomgun: '1' })
    expect(r.status).toBe(303)
    const f = await env.DB.prepare('SELECT * FROM innsendingar').first<any>()
    expect(f).toMatchObject({ tegund: 'fundur', blomgun: 1, dags_athugunar: '2026-07-01', stada: 'bidur' })
    expect(await (await fetchW('/innsending')).text()).not.toContain('við lækinn')
    await adminPost(`/admin/innsendingar/innsending/${f.id}`, { texti: f.texti, tegund_id: '1', adgerd: 'birta' })
    for (const slod of ['/innsending', '/jurtir/blodberg']) {
      const html = await (await fetchW(slod)).text()
      expect(html, slod).toContain('Sá hana\nvið lækinn')
      expect(html, slod).toContain('Skagafjörður')
      expect(html, slod).not.toContain('a@example.com')
    }
  })

  it('velur jurtina fyrirfram úr ?jurt=', async () => {
    expect(await (await fetchW('/innsending?jurt=blodberg')).text()).toMatch(/<option value="1" selected/)
  })
})

describe('athugasemdir', () => {
  it('aðeins við birt efni, birtist eftir samþykki og hverfur þegar efninu er eytt', async () => {
    expect((await senda('/athugasemd', { efni: 'tegund', efni_id: '2', texti: 'x' })).status).toBe(404)
    expect((await senda('/athugasemd', { efni: 'grein', efni_id: '1', texti: 'Góð <script>grein</script>', nafn: 'Jón' })).status).toBe(303)
    const a = await env.DB.prepare('SELECT * FROM athugasemdir').first<any>()
    expect(await (await fetchW('/greinar/um-te')).text()).not.toContain('Góð')
    await adminPost(`/admin/innsendingar/athugasemd/${a.id}`, { texti: a.texti, nafn: 'Jón', adgerd: 'birta' })
    const html = await (await fetchW('/greinar/um-te')).text()
    expect(html).toContain('Góð &lt;script&gt;grein&lt;/script&gt;')
    expect(html).not.toContain('<script>grein')

    await adminPost(`/admin/innsendingar/athugasemd/${a.id}`, { texti: a.texti, adgerd: 'hafna' })
    expect(await (await fetchW('/greinar/um-te')).text()).not.toContain('Góð')

    await adminPost('/admin/greinar/1/eyda', {})
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM athugasemdir').first('n')).toBe(0)
  })
})

describe('eyðing og yfirlit', () => {
  it('eyðingarslóðin sýnir og eyðir innsendingunni', async () => {
    const k = lykillUr(await senda('/athugasemd', { efni: 'tegund', efni_id: '1', texti: 'Eyddu mér' }))
    const s = await fetchW(`/eyda/${k}?ny=1`)
    expect(s.headers.get('Cache-Control')).toBe('no-store')
    expect(await s.text()).toContain('Eyddu mér')
    expect((await fetchW(`/eyda/${k}`, { method: 'POST', headers: SAMI })).status).toBe(200)
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM athugasemdir').first('n')).toBe(0)
    expect((await fetchW(`/eyda/${k}`)).status).toBe(404)
    expect((await fetchW('/eyda/xyz')).status).toBe(404)
  })

  it('yfirlitið í admin segir hve mikið bíður', async () => {
    await senda('/spurningar', { spurning: 'a' })
    await senda('/athugasemd', { efni: 'tegund', efni_id: '1', texti: 'b' })
    const html = await (await fetchW('/admin', { headers: await adminHausar() })).text()
    expect(html).toContain('2 innsendingar bíða yfirferðar')
    expect((await fetchW('/admin/innsendingar')).status).toBe(403)
  })

  it('formin eru lokuð ef Turnstile vantar', async () => {
    const { opidFyrirInnsendingum } = await import('../src/lib/samskipti')
    expect(opidFyrirInnsendingum({ ...env, TURNSTILE_SECRET: undefined, ENVIRONMENT: undefined } as any)).toBe(false)
  })
})
