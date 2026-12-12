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
    env.DB.prepare('DELETE FROM spil'),
    env.DB.prepare('DELETE FROM greinar'),
    env.DB.prepare('DELETE FROM uppskriftir'),
    env.DB.prepare(
      `INSERT INTO greinar (slug, titill, flokkur, inngangur_md, meginmal_md, stada, birt_at) VALUES
       ('jurtir-og-svefn', 'Jurtir og svefn', 'pistill', 'Svefninn.', 'Texti.', 'birt', '2026-01-01'),
       ('othydd-grein', 'Óþýdd grein', 'saga', 'Inngangur.', 'Texti.', 'birt', '2026-01-02')`,
    ),
    env.DB.prepare("INSERT INTO uppskriftir (slug, titill, tegund, hraefni_md, adferd_md, stada) VALUES ('blodbergste', 'Blóðbergste', 'te', '- blóðberg', '1. Hellið', 'birt')"),
    env.DB.prepare(
      "INSERT INTO spil (slug, tegund_id, thema, sjon, heilraedi, spurning, stada) VALUES ('blodberg-ad-muna', 1, 'Að muna', 'Sjón.', 'Heilræði.', 'Spurning?', 'birt'), ('othytt-spil', 1, 'Óþýtt', 'S.', 'H.', 'S?', 'birt')",
    ),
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
    expect(h).toMatch(/<a href="\/jurtir" hreflang="is"/)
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
    expect(h).toMatch(/<a href="\/en\/jurtir" hreflang="en"/)
  })

  it('síður sem eru ekki til á ensku vísa á íslensku síðuna', async () => {
    const r = await fetchW('/en/baekur')
    expect(r.status).toBe(302)
    expect(new URL(r.headers.get('location')!, 'https://jurtalind.test').pathname).toBe('/baekur')
  })

  it('greinar og uppskriftir á ensku, aðeins þær þýddu', async () => {
    const listi = await (await fetchW('/en/greinar')).text()
    expect(listi).toContain('Herbs and sleep')
    expect(listi).toContain('href="/en/greinar/jurtir-og-svefn"')
    expect(listi).toContain('href="/en/uppskriftir/blodbergste"')
    expect(listi).not.toContain('othydd-grein')
    const g = await (await fetchW('/en/greinar/jurtir-og-svefn')).text()
    expect(g).toContain('<h1>Herbs and sleep</h1>')
    expect(g).toContain('Valerian')
    expect((await fetchW('/en/greinar/othydd-grein')).status).toBe(404)
    const u = await (await fetchW('/en/uppskriftir/blodbergste')).text()
    expect(u).toContain('<h1>Arctic thyme tea</h1>')
    expect(u).toContain('<h2>Ingredients</h2>')
  })

  it('Grasavís-spilin á ensku', async () => {
    const h = await (await fetchW('/en/grasavis/blodberg-ad-muna')).text()
    expect(h).toContain('Remembering')
    expect(h).toContain('Which scent carries you home?')
    expect(h).toContain('Arctic thyme')
    expect((await fetchW('/en/grasavis/othytt-spil')).status).toBe(404)
    const r = await fetchW('/en/grasavis/draga', { method: 'POST' })
    expect(new URL(r.headers.get('location')!, 'https://jurtalind.test').pathname).toBe('/en/grasavis/blodberg-ad-muna')
  })

  it('bókunarsíðan á ensku, líka kaflinn um Guðný Láru', async () => {
    const h = await (await fetchW('/en/boka')).text()
    expect(h).toContain('About Guðný Lára')
    expect(h).toContain('is a herbalist, Reiki master and sound healer')
    expect(h).not.toContain('Hvað má ræða í tíma')
  })

  it('innri tungumálahausinn er hunsaður utan frá', async () => {
    const h = await (await fetchW('/jurtir', { headers: { 'x-jurtalind-tungumal': 'en' } })).text()
    expect(h).toContain('<html lang="is"')
  })
})
