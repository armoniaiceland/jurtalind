import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const slodir = async (url: string) => [...(await (await fetchW(url)).text()).matchAll(/class="spjald breitt" href="([^"]+)"/g)].map((m) => m[1])

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM greinar'),
    env.DB.prepare('DELETE FROM uppskriftir'),
    env.DB.prepare(
      `INSERT INTO greinar (slug, titill, flokkur, stada, birt_at) VALUES
       ('saga-grasa', 'Saga grasa', 'saga', 'birt', '2026-01-03'),
       ('tjodtru', 'Þjóðtrú', 'thjodtru', 'birt', '2026-01-01'),
       ('falin', 'Falin', 'saga', 'drog', NULL)`,
    ),
    env.DB.prepare(
      `INSERT INTO uppskriftir (slug, titill, tegund, stada, birt_at) VALUES
       ('blodbergste', 'Blóðbergste', 'te', 'birt', '2026-01-02'),
       ('smyrsl', 'Græðismyrsl', 'smyrsl', 'birt', '2026-01-04')`,
    ),
  ])
})

describe('/greinar – greinar og uppskriftir saman', () => {
  it('sýnir allt saman, nýjast fyrst, án draga', async () => {
    expect(await slodir('/greinar')).toEqual(['/uppskriftir/smyrsl', '/greinar/saga-grasa', '/uppskriftir/blodbergste', '/greinar/tjodtru'])
  })

  it('síar eftir gerð og undirflokki', async () => {
    expect(await slodir('/greinar?gerd=uppskriftir')).toEqual(['/uppskriftir/smyrsl', '/uppskriftir/blodbergste'])
    expect(await slodir('/greinar?gerd=uppskriftir&flokkur=te')).toEqual(['/uppskriftir/blodbergste'])
    expect(await slodir('/greinar?gerd=greinar&flokkur=saga')).toEqual(['/greinar/saga-grasa'])
    const h = await (await fetchW('/greinar?gerd=greinar')).text()
    expect(h).toContain('class="flipar undir vidmot"')
    expect(h).toMatch(/Greinar <span class="fjoldi">2<\/span>/)
  })

  it('hunsar óþekkt gildi', async () => {
    expect(await slodir('/greinar?gerd=<x>&flokkur=te')).toHaveLength(4)
    expect(await slodir('/greinar?gerd=greinar&flokkur=te')).toHaveLength(2)
  })

  it('/uppskriftir vísar á sameiginlegu síðuna', async () => {
    const s = await fetchW('/uppskriftir')
    expect(s.status).toBe(301)
    expect(s.headers.get('location')).toContain('/greinar?gerd=uppskriftir')
  })
})
