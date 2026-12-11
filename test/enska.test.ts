import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual', ...init }))

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM tegundir'),
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, latneskt_heiti, aett, stutt_lysing, riki, hopur, sida, stada, leit) VALUES
       (1, 'blodberg', 'Blóðberg', 'Thymus praecox', 'Varablómaætt (Lamiaceae)', 'Ilmandi smárunni.', 'jurt', 'jurt', 1, 'birt', 'blodberg'),
       (2, 'othydd-jurt', 'Óþýdd', NULL, NULL, NULL, 'jurt', 'jurt', 1, 'birt', 'othydd')`,
    ),
    env.DB.prepare("INSERT INTO nytjar (tegund_id, nytjar) VALUES (1, 'te'), (2, 'te')"),
  ])
})

describe('enski vefurinn undir /en', () => {
  it('sýnir enska Jurtabók með aðeins þýddum tegundum og /en-tenglum', async () => {
    const r = await fetchW('/en/jurtir')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('<html lang="en"')
    expect(h).toContain('Arctic thyme')
    expect(h).toContain('href="/en/jurtir/blodberg"')
    expect(h).not.toContain('othydd-jurt')
    expect(h).toContain('hreflang="is" href="https://jurtalind.is/jurtir"')
    // Tungumálaskiptin vísa á íslensku síðuna, ekki /en.
    expect(h).toMatch(/class="tungumal-tengill" href="\/jurtir"/)
  })

  it('tegundasíða á ensku, ættin á latínu og íslenska heitið með öðrum heitum', async () => {
    const h = await (await fetchW('/en/jurtir/blodberg')).text()
    expect(h).toContain('<h1 class="risi">Arctic thyme</h1>')
    expect(h).toContain('<dd>Lamiaceae</dd>')
    expect(h).toContain('Blóðberg, Wild thyme')
    expect(h).toContain('rel="canonical" href="https://jurtalind.is/en/jurtir/blodberg"')
    expect((await fetchW('/en/jurtir/othydd-jurt')).status).toBe(404)
  })

  it('íslenski vefurinn er óbreyttur og vísar á enska útgáfu', async () => {
    const h = await (await fetchW('/jurtir')).text()
    expect(h).toContain('<html lang="is"')
    expect(h).toContain('Blóðberg')
    expect(h).toContain('Óþýdd')
    expect(h).toMatch(/class="tungumal-tengill" href="\/en\/jurtir"/)
  })

  it('síður sem eru ekki til á ensku vísa á íslensku síðuna', async () => {
    const r = await fetchW('/en/greinar')
    expect(r.status).toBe(302)
    expect(new URL(r.headers.get('location')!, 'https://jurtalind.test').pathname).toBe('/greinar')
  })

  it('innri tungumálahausinn er hunsaður utan frá', async () => {
    const h = await (await fetchW('/jurtir', { headers: { 'x-jurtalind-tungumal': 'en' } })).text()
    expect(h).toContain('<html lang="is"')
  })
})
