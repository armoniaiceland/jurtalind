import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))

describe('leiðarvísar og leitarvélatitlar', () => {
  beforeAll(async () => {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO tegundir (slug, riki, heiti, latneskt_heiti, leit, stutt_lysing, stada) VALUES ('vallhumall', 'jurt', 'Vallhumall', 'Achillea millefolium', 'vallhumall', 'Ilmrík jurt.', 'birt')",
    ).run()
    const id = await env.DB.prepare("SELECT id FROM tegundir WHERE slug = 'vallhumall'").first('id')
    await env.DB.prepare("INSERT OR IGNORE INTO nytjar (tegund_id, nytjar) VALUES (?, 'laekningar')").bind(id).run()
  })

  it('forsíðan og Jurtabókin fá leitarorð í titli og eigin lýsingu', async () => {
    const h = await (await fetchW('/')).text()
    expect(h).toContain('<title>Jurtalind – íslenskar lækningajurtir, nytjajurtir og grasalækningar</title>')
    const j = await (await fetchW('/jurtir')).text()
    expect(j).toContain('Jurtabókin – íslenskar jurtir, lækningajurtir og nytjajurtir · Jurtalind</title>')
    expect(j).toContain('content="Íslenskar villijurtir, lækningajurtir')
  })

  it('/grasalaeknir sýnir spurt og svarað með FAQPage-gögnum', async () => {
    const r = await fetchW('/grasalaeknir')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('Er grasalæknir það sama og jurtalæknir?')
    expect(h).toContain('"@type":"FAQPage"')
    expect(h).toContain('href="/boka"')
  })

  it('/nytjajurtir flokkar jurtir eftir notkun með tenglum á tegundasíður', async () => {
    const h = await (await fetchW('/nytjajurtir')).text()
    expect(h).toContain('id="laekning"')
    expect(h).toContain('href="/jurtir/vallhumall"')
  })

  it('tegundasíða fær leitarorð eftir nytjum', async () => {
    const h = await (await fetchW('/jurtir/vallhumall')).text()
    expect(h).toContain('Vallhumall (Achillea millefolium) – lækningajurt · Jurtalind</title>')
  })
})

describe('leiðarvísar á ensku', () => {
  it('/en/grasalaeknir og /en/nytjajurtir eru á ensku', async () => {
    const g = await (await fetchW('/en/grasalaeknir')).text()
    expect(g).toContain('Herbalist and herbal medicine')
    expect(g).toContain('Does a herbalist replace a doctor?')
    const n = await (await fetchW('/en/nytjajurtir')).text()
    expect(n).toContain('Icelandic useful plants')
    expect(n).toContain('href="/en/jurtir/vallhumall"')
  })

  it('greiningarspjaldið er ekki lengur í Jurtabókinni', async () => {
    const h = await (await fetchW('/jurtir')).text()
    expect(h).not.toContain('href="/greina"')
    expect(h).toContain('href="/nytjajurtir"')
  })
})
