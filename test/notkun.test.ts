import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { stadfesta, efnisgerdir } from '../src/lib/efni'
import { leitaNotkun } from '../src/routes/notkun'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const html = async (url: string) => (await fetchW(url)).text()

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, riki, sida, stada, leit) VALUES
       (1, 'vallhumall', 'Vallhumall', 'jurt', 1, 'birt', 'vallhumall'),
       (2, 'blodberg', 'Blóðberg', 'jurt', 1, 'birt', 'blodberg'),
       (3, 'leyni', 'Leynijurt', 'jurt', 1, 'drog', 'leynijurt')`,
    ),
    env.DB.prepare(
      `INSERT INTO notkun (tegund_id, kvilli, kvilli_leit, lysing_md, varud_md, heimild, grunnur, ema_slod, stada) VALUES
       (1, 'kvef', 'kvef', 'Vallhumall hefur verið notaður við **kvefi**.', 'Ekki á meðgöngu.', 'Heimild <b>A</b>', 'hefdbundin', 'https://www.ema.europa.eu/x', 'birt'),
       (2, 'Kvef og hósti', 'kvef og hosti', 'Blóðberg hefur verið notað við hósta.', 'Varúð B.', 'Heimild B', 'rannsokn', 'javascript:alert(1)', 'birt'),
       (2, 'svefnleysi', 'svefnleysi', 'Drög.', 'Varúð.', 'Heimild', 'hefdbundin', NULL, 'drog'),
       (3, 'kvef', 'kvef', 'Leynijurt.', 'Varúð.', 'Heimild', 'hefdbundin', NULL, 'birt')`,
    ),
  ])
})

describe('hefðbundin notkun', () => {
  it('varúð, heimild og grunnur eru skylda; EMA-slóð aðeins https', () => {
    const g = efnisgerdir.notkun
    const n = stadfesta(g, { tegund_id: '1', kvilli: 'kvef', lysing_md: 'x', varud_md: '', heimild: '', ema_slod: 'http://a.is' })
    expect(n.ok).toBe(false)
    if (!n.ok) expect(Object.keys(n.villur).sort()).toEqual(['ema_slod', 'grunnur', 'heimild', 'varud_md'])
    expect(stadfesta(g, { tegund_id: '1', kvilli: 'kvef', lysing_md: 'x', varud_md: 'y', heimild: 'z', grunnur: 'rannsokn' }).ok).toBe(true)
  })

  it('leitar í kvilla og heiti, án sérstafa; aðeins birt', async () => {
    expect((await leitaNotkun(env.DB, 'KVEF')).map((f) => f.heiti)).toEqual(['Vallhumall', 'Blóðberg'])
    expect((await leitaNotkun(env.DB, 'hósti')).map((f) => f.heiti)).toEqual(['Blóðberg'])
    expect((await leitaNotkun(env.DB, 'vallhumall kvef')).map((f) => f.heiti)).toEqual(['Vallhumall'])
    expect(await leitaNotkun(env.DB, 'svefnleysi')).toEqual([])
    expect(await leitaNotkun(env.DB, '%')).toEqual([])
  })

  it('síðan sýnir fyrirvara, grunn, varúð og heimild, og escape-ar heimildina', async () => {
    const h = await html('/notkun?q=kvef')
    expect(h).toContain('ekki læknisráð')
    expect(h).toContain('Hefð')
    expect(h).toContain('Stutt rannsóknum')
    expect(h).toContain('Ekki á meðgöngu.')
    expect(h).toContain('Heimild &lt;b&gt;A&lt;/b&gt;')
    expect(h).toContain('href="https://www.ema.europa.eu/x"')
    expect(h).not.toContain('javascript:')
    expect(h).not.toContain('Leynijurt')
    const allir = await html('/notkun')
    expect(allir).toContain('href="/notkun/kvef"')
    expect(allir).not.toContain('q=svefnleysi')
  })

  it('kvillasíður: ein síða á leitarorð, noindex ef færslur eru færri en tvær', async () => {
    const r = await fetchW('/notkun/kvef')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('<title>Kvef: íslenskar jurtir og gömul ráð · Jurtalind</title>')
    expect(h).toContain('<h1>Kvef</h1>')
    expect(h).toContain('Vallhumall')
    expect(h).toContain('Blóðberg')
    expect(h).toContain('ekki læknisráð')
    expect(h).not.toContain('noindex')
    expect(h).toContain('rel="canonical" href="https://jurtalind.is/notkun/kvef"')
    // Hósti: aðeins Blóðberg -> noindex og ekki í vefkortinu
    expect(await html('/notkun/hosti')).toContain('noindex')
    expect((await fetchW('/notkun/svefnleysi')).status).toBe(404) // aðeins drög
    expect((await fetchW('/notkun/ekki-til')).status).toBe(404)
    expect(await html('/notkun')).toContain('href="/notkun/kvef"')
    const kort = await html('/sitemap.xml')
    expect(kort).toContain('/notkun/kvef</loc>')
    expect(kort).not.toContain('/notkun/hosti</loc>')
  })

  it('tegundarsíðan og Jurtabókin vísa á notkunina', async () => {
    expect(await html('/jurtir/vallhumall')).toContain('id="notkun"')
    expect(await html('/jurtir')).toContain('href="/notkun"')
  })
})

describe('samheiti í leitinni eftir kvillum', async () => {
  const { samheiti, leitarord } = await import('../src/lib/kvillar')
  it('tengir algeng orð við heiti kvillanna', () => {
    expect(samheiti('magaverkur')).toContain('melting')
    expect(samheiti('hausverkur')).toContain('hofudverk')
    expect(samheiti('sofid')).toContain('svefnleys')
    expect(samheiti('xyz')).toEqual([])
    // almennir hópar (verkir, bólgur) gilda aðeins fremst í orði
    expect(samheiti('magaverkur')).not.toContain('verk')
    expect(samheiti('halsbolga')).not.toContain('lidverk')
    expect(samheiti('verkir')).toContain('kramp')
    // kvíði og kviður rugla ekki saman
    expect(samheiti('kvidi')).toContain('taugaspenn')
    expect(samheiti('kvidi')).not.toContain('melting')
  })
  it('fellir burt fylliorð nema þau séu ein', () => {
    expect(leitarord(['get', 'ekki', 'sofid'])).toEqual(['sofid'])
    expect(leitarord(['verkur', 'i', 'maga'])).toEqual(['maga'])
    expect(leitarord(['verkur'])).toEqual(['verkur'])
  })
})
