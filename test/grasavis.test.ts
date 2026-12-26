import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual', ...init }))
const draga = (fra?: string) =>
  fetchW('/grasavis/draga', { method: 'POST', body: new URLSearchParams(fra ? { fra } : {}), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })

describe('Grasavís', () => {
  it('kynningarsíðan segir frá ef engin spil eru birt', async () => {
    const r = await fetchW('/grasavis')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).not.toContain('action="/grasavis/draga"')
    const d = await draga()
    expect(d.status).toBe(303)
    expect(d.headers.get('Location')).toBe('/grasavis')
  })

  describe('með spilum', () => {
    beforeAll(async () => {
      await env.DB.batch([
        env.DB.prepare("INSERT INTO tegundir (slug, heiti, latneskt_heiti, sida, stada) VALUES ('gv-blodberg', 'Blóðberg', 'Thymus praecox', 1, 'birt')"),
        env.DB.prepare("INSERT INTO tegundir (slug, heiti, sida, stada) VALUES ('gv-hvonn', 'Hvönn', 1, 'drog')"),
        env.DB.prepare(
          "INSERT INTO spil (slug, tegund_id, thema, sjon, heilraedi, spurning, stada) SELECT 'gv-a', id, 'Að muna', 'Fjólublá <b>blóm</b>.', 'Leyfðu litlu hlutunum að minna þig á.', 'Hvaða ilmur flytur þig heim?', 'birt' FROM tegundir WHERE slug = 'gv-blodberg'",
        ),
        env.DB.prepare(
          "INSERT INTO spil (slug, tegund_id, thema, sjon, heilraedi, spurning, stada) SELECT 'gv-b', id, 'Að vaxa', 'Holur stöngull.', 'Þú mátt taka pláss.', 'Hvert leitar þú?', 'birt' FROM tegundir WHERE slug = 'gv-hvonn'",
        ),
        env.DB.prepare(
          "INSERT INTO spil (slug, tegund_id, thema, sjon, heilraedi, spurning, stada) SELECT 'gv-drog', id, 'Leynd', 'x', 'x', 'x', 'drog' FROM tegundir WHERE slug = 'gv-blodberg'",
        ),
      ])
    })

    it('drátturinn vísar á birt spil, aldrei drög, og er ekki geymdur', async () => {
      for (let i = 0; i < 12; i++) {
        const r = await draga()
        expect(r.status).toBe(303)
        expect(r.headers.get('Cache-Control')).toBe('no-store')
        expect(['/grasavis/gv-a', '/grasavis/gv-b']).toContain(r.headers.get('Location'))
      }
    })

    it('dregur annað spil en það sem er opið', async () => {
      for (let i = 0; i < 6; i++) expect((await draga('gv-a')).headers.get('Location')).toBe('/grasavis/gv-b')
    })

    it('spilasíðan sýnir allan texta, escape-aðan, og tengil á birta jurt', async () => {
      const r = await fetchW('/grasavis/gv-a')
      expect(r.status).toBe(200)
      const h = await r.text()
      expect(h).toContain('Blóðberg')
      expect(h).toContain('Að muna')
      expect(h).toContain('Hvaða ilmur flytur þig heim?')
      expect(h).toContain('&lt;b&gt;blóm&lt;/b&gt;')
      expect(h).toContain('href="/jurtir/gv-blodberg"')
      expect(h).toContain('name="fra" value="gv-a"')
    })

    it('felur tengil á jurt sem er ekki birt', async () => {
      const h = await (await fetchW('/grasavis/gv-b')).text()
      expect(h).toContain('Þú mátt taka pláss.')
      expect(h).not.toContain('href="/jurtir/gv-hvonn"')
    })

    it('drög og óþekkt spil gefa 404', async () => {
      expect((await fetchW('/grasavis/gv-drog')).status).toBe(404)
      expect((await fetchW('/grasavis/ekki-til')).status).toBe(404)
    })

    it('lestur: þarf þrjú birt spil', async () => {
      expect((await fetchW('/grasavis/lestur', { method: 'POST' })).headers.get('Location')).toBe('/grasavis')
      expect(await (await fetchW('/grasavis')).text()).not.toContain('action="/grasavis/lestur"')
      await env.DB.prepare(
        "INSERT INTO spil (slug, tegund_id, thema, sjon, heilraedi, spurning, stada) SELECT 'gv-c', id, 'Að sleppa', 'Fræ á vindi.', 'Slepptu takinu.', 'Hverju heldur þú í?', 'birt' FROM tegundir WHERE slug = 'gv-blodberg'",
      ).run()
      const r = await fetchW('/grasavis/lestur', { method: 'POST' })
      expect(r.status).toBe(303)
      expect(r.headers.get('Cache-Control')).toBe('no-store')
      const slod = r.headers.get('Location')!
      expect(slod).toMatch(/^\/grasavis\/lestur\/gv-[abc]\/gv-[abc]\/gv-[abc]$/)
      expect(new Set(slod.split('/').slice(3)).size).toBe(3)
      expect(await (await fetchW('/grasavis')).text()).toContain('action="/grasavis/lestur"')
    })

    it('lestrarsíðan sýnir spilin í röð slóðarinnar með stöðunum þremur', async () => {
      const r = await fetchW('/grasavis/lestur/gv-c/gv-a/gv-b')
      expect(r.status).toBe(200)
      const h = await r.text()
      expect(h).toContain('Hvað er að skjóta rótum?')
      expect(h).toContain('Hverju má ég sleppa?')
      expect(h.indexOf('Slepptu takinu.')).toBeLessThan(h.indexOf('Leyfðu litlu hlutunum'))
      expect(h.indexOf('Leyfðu litlu hlutunum')).toBeLessThan(h.indexOf('Þú mátt taka pláss.'))
      expect(h).toContain('&lt;b&gt;blóm&lt;/b&gt;')
      expect(h.match(/<h1/g)).toHaveLength(1)
      expect(h).toContain('href="/jurtir/gv-blodberg"')
      expect(h).not.toContain('href="/jurtir/gv-hvonn"')
    })

    it('lestur með drögum, endurtekningu eða óþekktu spili er 404', async () => {
      for (const s of ['gv-a/gv-b/gv-drog', 'gv-a/gv-a/gv-b', 'gv-a/gv-b/ekki-til']) {
        expect((await fetchW(`/grasavis/lestur/${s}`)).status).toBe(404)
      }
    })

    it('forsíðan og kynningarsíðan hafa dráttarhnapp', async () => {
      for (const slod of ['/', '/grasavis']) {
        const h = await (await fetchW(slod)).text()
        expect(h).toContain('action="/grasavis/draga"')
      }
    })
  })
})
