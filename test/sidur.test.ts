import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const html = async (url: string) => (await fetchW(url)).text()

describe('upplýsingasíður', () => {
  it('drögin úr flutningi 0007 eru til en ekki birt', async () => {
    const { results } = await env.DB.prepare('SELECT slug, stada FROM sidur ORDER BY rod').all()
    expect(results).toEqual([
      { slug: 'tinsla', stada: 'drog' },
      { slug: 'sveppir-varud', stada: 'drog' },
      { slug: 'fyrirvari', stada: 'drog' },
    ])
    expect((await fetchW('/s/tinsla')).status).toBe(404)
    expect(await html('/s')).not.toContain('Að tína af virðingu')
    expect(await html('/')).not.toContain('href="/s/tinsla"')
  })

  it('birt síða sést, er á listanum og forsíðan og sveppasíður vísa á hana', async () => {
    await env.DB.batch([
      env.DB.prepare("UPDATE sidur SET stada = 'birt' WHERE slug IN ('tinsla', 'sveppir-varud')"),
      env.DB.prepare("INSERT INTO tegundir (slug, heiti, riki, sida, stada) VALUES ('kantarella', 'Kantarella', 'sveppur', 1, 'birt')"),
    ])
    const s = await html('/s/sveppir-varud')
    expect(s).toContain('<h1>Varúð við sveppatínslu</h1>')
    expect(s).toContain('543 2222')
    const listi = await html('/s')
    expect(listi).toContain('href="/s/tinsla"')
    expect(listi).not.toContain('Fyrirvari')
    expect(await html('/')).toContain('href="/s/tinsla"')
    expect(await html('/jurtir/kantarella')).toContain('href="/s/sveppir-varud"')
    expect(await html('/skra?riki=sveppur')).toContain('href="/s/sveppir-varud"')
  })

  it('Markdown síðunnar má vísa á aðrar síður vefsins', async () => {
    await env.DB.prepare("UPDATE sidur SET stada = 'birt' WHERE slug = 'fyrirvari'").run()
    expect(await html('/s/fyrirvari')).toContain('<a href="/s/tinsla">')
  })
})
