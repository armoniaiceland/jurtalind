import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url))
const lykill = (n: string) => `prufa-${n}-${Math.random()}`

describe('Samfélagið á forsíðunni', () => {
  beforeAll(async () => {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM innsendingar'),
      env.DB.prepare('DELETE FROM spurningar'),
    ])
  })

  it('býður fólki að vera fyrst þegar ekkert er komið', async () => {
    const h = await (await fetchW('/')).text()
    expect(h).toContain('class="innri samfelag-rod"')
    expect(h).toContain('Engin minning komin enn')
    expect(h).toContain('Enginn hefur merkt jurt á kortið enn')
    expect(h).toContain('class="islandskort"')
  })

  it('sýnir birtar minningar og fjölda funda, ekki óbirt', async () => {
    const ins = `INSERT INTO innsendingar (tegund, nafn, byggdarlag, texti, reitur, netfang, samthykki_birting, samthykki_at, eydingarlykill, stada) VALUES (?, ?, ?, ?, ?, 'x@x.is', 1, '2026-12-01', ?, ?)`
    await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO tegundir (id, slug, heiti, sida, stada, leit) VALUES (900, ?, ?, 1, ?, ?)').bind('blodberg-sf', 'Blóðberg', 'birt', 'blodberg'),
      env.DB.prepare(ins).bind('minning', 'Sigga', 'Vestfirðir', 'Amma tíndi fjallagrös á heiðinni.', null, lykill('m1'), 'birt'),
      env.DB.prepare(ins).bind('minning', 'Óli', null, 'Óbirt minning <b>', null, lykill('m2'), 'bidur'),
      env.DB.prepare(`UPDATE innsendingar SET tegund_id = 900`),
      env.DB.prepare(ins).bind('fundur', null, null, null, '656_-91', lykill('f1'), 'birt'),
      env.DB.prepare(ins).bind('fundur', null, null, null, '641_-110', lykill('f2'), 'birt'),
      env.DB.prepare(`UPDATE innsendingar SET tegund_id = 900 WHERE tegund = 'fundur'`),
    ])
    const h = await (await fetchW('/')).text()
    expect(h).toContain('Amma tíndi fjallagrös á heiðinni.')
    expect(h).toContain('Sigga · Vestfirðir')
    expect(h).not.toContain('Óbirt minning')
    expect(h).toContain('2 merkingar á kortinu')
    expect(h).toContain('href="/kort?reitur=656_-91#reitur"')
  })
})

describe('Forsíðan: mánuðir og borði', () => {
  it('smellt á mánuð sýnir hann í mánaðarkaflanum', async () => {
    const h = await (await fetchW('/?manudur=7')).text()
    expect(h).toContain('id="manudur"')
    expect(h).toContain('href="/?manudur=8#manudur"')
    expect(h).toMatch(/<li class="[a-z ]*nu[a-z ]*"><a href="[^"]*" aria-current="page" title="Júlí">/)
  })

  it('ógildur mánuður er hunsaður', async () => {
    expect((await fetchW('/?manudur=13')).status).toBe(200)
    expect((await fetchW('/?manudur=<x>')).status).toBe(200)
  })

  it('nöfnin í borðanum eru tenglar, afritið falið skjálesurum', async () => {
    await env.DB.prepare('INSERT OR IGNORE INTO tegundir (id, slug, heiti, sida, stada, leit) VALUES (901, ?, ?, 1, ?, ?)').bind('vallhumall-b', 'Vallhumall', 'birt', 'vallhumall').run()
    const h = await (await fetchW('/')).text()
    expect(h).toContain('<nav class="bordi"')
    expect(h).toContain('<a href="/jurtir/vallhumall-b">')
    expect(h).toContain('<a href="/jurtir/vallhumall-b" aria-hidden="true" tabindex="-1">')
  })
})
