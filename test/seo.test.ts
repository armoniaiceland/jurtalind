import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { kanoniskSlod, textiUrMd } from '../src/lib/seo'

const B = 'https://jurtalind.test'
const fetchW = (url: string) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual' }))
const jsonld = (h: string) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM tegundir WHERE slug IN ('seo-jurt','seo-skra')"),
    env.DB.prepare("DELETE FROM uppskriftir WHERE slug = 'seo-te'"),
    env.DB.prepare(
      "INSERT INTO tegundir (slug, heiti, latneskt_heiti, riki, sida, stada, stutt_lysing) VALUES ('seo-jurt', 'Prufujurt', 'Testia islandica', 'jurt', 1, 'birt', 'Lítil jurt </script><b>'), ('seo-skra', 'Skrájurt', NULL, 'jurt', 0, 'birt', NULL)",
    ),
    env.DB.prepare(
      "INSERT INTO uppskriftir (slug, titill, tegund, inngangur_md, hraefni_md, adferd_md, stada) VALUES ('seo-te', 'Prufute', 'te', 'Gott **te** við kvefi.', '- 1 tsk blóðberg\n- 2 dl vatn', '1. Hitaðu vatnið.\n2. Helltu yfir.', 'birt')",
    ),
  ])
})

describe('Leitarvélar', () => {
  it('robots.txt vísar á sitemap.xml', async () => {
    const t = await (await fetchW('/robots.txt')).text()
    expect(t).toContain('Sitemap: https://jurtalind.is/sitemap.xml')
    expect(t).toContain('Disallow: /admin')
  })

  it('sitemap.xml hefur fastar síður og birt efni, ekki jurtir án síðu', async () => {
    const r = await fetchW('/sitemap.xml')
    expect(r.headers.get('Content-Type')).toContain('application/xml')
    const x = await r.text()
    expect(x).toContain('<loc>https://jurtalind.is/</loc>')
    expect(x).toContain('<loc>https://jurtalind.is/jurtir/seo-jurt</loc>')
    expect(x).toContain('<loc>https://jurtalind.is/uppskriftir/seo-te</loc>')
    expect(x).toContain('<loc>https://jurtalind.is/baekur?flokkur=nyrri</loc>')
    expect(x).not.toContain('seo-skra')
    expect(x).not.toContain('/admin')
  })

  it('síða jurtar hefur canonical, Open Graph og örugg skipulögð gögn', async () => {
    const h = await (await fetchW('/jurtir/seo-jurt?utm_source=x')).text()
    expect(h).toContain('<link rel="canonical" href="https://jurtalind.is/jurtir/seo-jurt"/>')
    expect(h).toContain('<meta property="og:type" content="article"/>')
    expect(h).toContain('<meta property="og:image" content="https://jurtalind.is/')
    expect(h).not.toContain('</script><b>')
    const g = jsonld(h)
    expect(g[0]).toMatchObject({ '@context': 'https://schema.org', '@type': 'Article', headline: 'Prufujurt', about: { name: 'Testia islandica' } })
  })

  it('uppskrift fær Recipe með hráefnum og skrefum', async () => {
    const g = jsonld(await (await fetchW('/uppskriftir/seo-te')).text())
    expect(g[0]).toMatchObject({ '@type': 'Recipe', name: 'Prufute', description: 'Gott te við kvefi.', recipeIngredient: ['1 tsk blóðberg', '2 dl vatn'] })
    expect(g[0].recipeInstructions).toHaveLength(2)
    expect(g[0].keywords).toContain('íslenskar jurtir')
    expect(g[0].prepTime).toBeUndefined()
  })

  it('uppskrift fær tíma úr mínútum, og smyrsl verða HowTo', async () => {
    await env.DB.prepare("UPDATE uppskriftir SET undirbuningur_min = 10, eldun_min = 80 WHERE slug = 'seo-te'").run()
    const g = jsonld(await (await fetchW('/uppskriftir/seo-te')).text())
    expect(g[0]).toMatchObject({ prepTime: 'PT10M', cookTime: 'PT1H20M', totalTime: 'PT1H30M' })
    await env.DB.prepare("UPDATE uppskriftir SET tegund = 'smyrsl' WHERE slug = 'seo-te'").run()
    const h = jsonld(await (await fetchW('/uppskriftir/seo-te')).text())
    expect(h[0]).toMatchObject({ '@type': 'HowTo', name: 'Prufute', totalTime: 'PT1H30M' })
    expect(h[0].supply).toHaveLength(2)
    expect(h[0].step).toHaveLength(2)
    await env.DB.prepare("UPDATE uppskriftir SET tegund = 'te', undirbuningur_min = NULL, eldun_min = NULL WHERE slug = 'seo-te'").run()
  })

  it('leitarsíður eru ekki skráðar en hafa lýsingu', async () => {
    const h = await (await fetchW('/leit?q=blóðberg')).text()
    expect(h).toContain('<meta name="robots" content="noindex, follow"/>')
    expect(h).toContain('<meta name="description"')
    const f = await (await fetchW('/')).text()
    expect(f).not.toContain('noindex')
    expect(jsonld(f)[0]['@type']).toBe('WebSite')
  })

  it('hjálparföll', () => {
    expect(kanoniskSlod('https://www.jurtalind.is/jurtir?flokkur=ber&page=2&q=x')).toBe('https://jurtalind.is/jurtir?flokkur=ber')
    expect(textiUrMd('## Fyrirsögn\n\nTexti með [tengli](https://x.is) og **feitu**.', 30)).toBe('Fyrirsögn Texti með tengli…')
  })
})

describe('skráning hjá leitarvélum', () => {
  it('vísar slóð með skástriki í lokin á slóð án þess', async () => {
    const r = await fetchW('/jurtir/')
    expect(r.status).toBe(301)
    expect(r.headers.get('location')).toMatch(/\/jurtir$/)
  })

  it('villusíða er noindex og án canonical', async () => {
    const r = await fetchW('/ekki-til-xyz')
    expect(r.status).toBe(404)
    const h = await r.text()
    expect(h).toContain('name="robots" content="noindex, follow"')
    expect(h).not.toContain('rel="canonical"')
  })
})
