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
    expect(h).toContain('Engir fundir skráðir enn')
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
    expect(h).toContain('2 fundir skráðir')
    expect(h).toContain('href="/kort?reitur=656_-91#reitur"')
  })
})
