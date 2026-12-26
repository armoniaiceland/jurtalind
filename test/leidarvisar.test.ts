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
    expect(h).toContain('<title>Jurtalind – íslenskar jurtir, nytjajurtir og grasalækningar</title>')
    expect(h).toContain('<meta name="twitter:title"')
    const j = await (await fetchW('/jurtir')).text()
    expect(j).toContain('Íslenskar jurtir og plöntur – lækningajurtir og nytjajurtir · Jurtalind</title>')
    expect(j).toContain('content="Íslenskar jurtir og villtar plöntur, lækningajurtir')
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

  it('/eitradar-plontur sýnir eitraðar tegundir, neyðarnúmer og spurt og svarað', async () => {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO tegundir (slug, riki, heiti, latneskt_heiti, leit, stutt_lysing, stada) VALUES ('brennisoley', 'jurt', 'Brennisóley', 'Ranunculus acris', 'brennisoley', 'Eitruð.', 'birt')",
    ).run()
    const h = await (await fetchW('/eitradar-plontur')).text()
    expect(h).toContain('<h1>Eitraðar plöntur á Íslandi</h1>')
    expect(h).toContain('Eitraðar plöntur á Íslandi – jurtir og sveppir sem ber að varast · Jurtalind</title>')
    expect(h).toContain('543 2222')
    expect(h).toContain('id="jurtir"')
    expect(h).toContain('href="/jurtir/brennisoley"')
    expect(h).toContain('"@type":"FAQPage"')
    // Flokkur án birtra tegunda birtist ekki
    expect(h).not.toContain('id="dyr"')
    const e = await (await fetchW('/en/eitradar-plontur')).text()
    expect(e).toContain('<h1>Poisonous plants in Iceland</h1>')
    expect(e).toContain('href="/en/jurtir/brennisoley"')
    expect(await (await fetchW('/sitemap.xml')).text()).toContain('/eitradar-plontur</loc>')
    expect(await (await fetchW('/')).text()).toContain('href="/eitradar-plontur"')
  })

  it('/fridadar-plontur sýnir allar 47 friðaðar æðplöntur og tengir á tegundasíður', async () => {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO tegundir (slug, riki, heiti, latneskt_heiti, leit, stutt_lysing, stada) VALUES ('raudberjalyng', 'jurt', 'Rauðberjalyng', 'Vaccinium vitis-idaea', 'raudberjalyng', 'Friðað.', 'birt')",
    ).run()
    const h = await (await fetchW('/fridadar-plontur')).text()
    expect(h).toContain('<h1>Friðaðar plöntur á Íslandi</h1>')
    expect(h.match(/<tr><th scope="row">/g)).toHaveLength(47)
    expect(h).toContain('<a class="tengill" href="/jurtir/raudberjalyng">Rauðberjalyng</a>')
    // Súrsmæra er ekki í prófunargrunninum og fær því engan tengil
    expect(h).toContain('<th scope="row">Súrsmæra<br/>')
    expect(h).toContain('<abbr title="Í bráðri hættu">ÍBH</abbr>')
    expect(h).toContain('"@type":"FAQPage"')
    const e = await (await fetchW('/en/fridadar-plontur')).text()
    expect(e).toContain('<h1>Protected plants in Iceland</h1>')
    expect(e).toContain('<abbr title="Critically endangered">CR</abbr>')
    expect(e).toContain('Heath and birch woodland')
    expect(await (await fetchW('/sitemap.xml')).text()).toContain('/fridadar-plontur</loc>')
  })

  it('tegundasíða fær leitarorð eftir nytjum', async () => {
    const h = await (await fetchW('/jurtir/vallhumall')).text()
    expect(h).toContain('Vallhumall (Achillea millefolium) – lækningajurt · Jurtalind</title>')
  })
})

describe('leiðarvísar á ensku', () => {
  it('/en/grasalaeknir og /en/nytjajurtir eru á ensku', async () => {
    const g = await (await fetchW('/en/grasalaeknir')).text()
    expect(g).toContain('<h1>Herbal medicine</h1>')
    expect(g).toContain('Does a herbalist replace a doctor?')
    const n = await (await fetchW('/en/nytjajurtir')).text()
    expect(n).toContain('Icelandic useful plants')
    expect(n).toContain('href="/en/jurtir/vallhumall"')
  })

  it('nytjaflokkarnir eru tengdir úr Nytjajurtaskránni, ekki sem sér spjald', async () => {
    const h = await (await fetchW('/skra')).text()
    expect(h).toContain('href="/nytjajurtir#laekning"')
    const j = await (await fetchW('/jurtir')).text()
    expect(j).not.toContain('class="verkfaeri-titill">Íslenskar nytjajurtir')
  })
})

describe('spurt og svarað á tegundasíðum', () => {
  it('býr til spurningar úr búsvæði og nytjum, með FAQPage-gögnum', async () => {
    await env.DB.prepare("UPDATE tegundir SET busvaedi_md = 'Algengur um allt land.', varast_md = 'Getur valdið ofnæmi.' WHERE slug = 'vallhumall'").run()
    const h = await (await fetchW('/jurtir/vallhumall')).text()
    expect(h).toContain('<h3>Hvar vex vallhumall?</h3>')
    expect(h).toContain('<h3>Hvernig nýtist vallhumall?</h3>')
    expect(h).toContain('Jurtin hefur verið notuð til lækninga.')
    expect(h).toContain('<h3>Hvað þarf að varast?</h3>')
    expect(h).toContain('"@type":"FAQPage"')
  })
})

describe('https', () => {
  it('http og www vísa á https://jurtalind í einu skrefi', async () => {
    const r = await (exports as any).default.fetch(new Request('http://www.jurtalind.test/jurtir?flokkur=sveppir', { redirect: 'manual' }))
    expect(r.status).toBe(301)
    expect(r.headers.get('location')).toBe('https://jurtalind.test/jurtir?flokkur=sveppir')
    const s = await fetchW('/')
    expect(s.headers.get('strict-transport-security')).toContain('max-age=')
  })
  it('Nytjajurtaskráin er líka á ensku, með ensku heitunum', async () => {
    const h = await (await fetchW('/en/skra?q=yarrow')).text()
    expect(h).toContain('<html lang="en"')
    expect(h).toContain('Plant catalogue')
    expect(h).toContain('<h3>Yarrow</h3>')
    expect(h).toContain('action="/en/skra"')
    const is = await (await fetchW('/en/skra?q=vallhumall')).text()
    expect(is).toContain('Yarrow')
  })
  it('Bókahillan hefur hilluna Jurtavefir með tenglum á aðra vefi', async () => {
    const h = await (await fetchW('/baekur?flokkur=vefir')).text()
    expect(h).toContain('<h1>Jurtavefir</h1>')
    expect(h).toContain('href="https://plontuheiti.is" rel="noopener" target="_blank"')
    expect(h).not.toContain('jurtaapotek')
    expect(h).toContain('natt.is ↗')
    expect(await (await fetchW('/baekur')).text()).toContain('href="/baekur?flokkur=vefir"')
  })

  it('Fræðirit vísa á ritgerðir Harðar Kristinssonar á floraislands.is', async () => {
    const h = await (await fetchW('/baekur?flokkur=fraedirit')).text()
    expect(h).toContain('Fléttunytjar')
    // Innri tenglar opnast í sama glugga
    expect(h).toMatch(/<a class="tengill" href="\/baekur\/raetur-thekkingar"[^>]*>/)
    expect(h).not.toMatch(/href="\/baekur\/raetur-thekkingar"[^>]*target=/)
    expect(h).toContain('href="http://www.floraislands.is/utbreidslukort/utbrkort.pdf"')
    expect(h).toContain('kapa-flettunytjar.webp')
    expect(await (await fetchW('/baekur?flokkur=vefir')).text()).not.toContain('rannsokna-og-voktunarverkefni')
  })
})
