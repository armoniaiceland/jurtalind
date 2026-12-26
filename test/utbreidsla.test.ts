import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const B = 'https://jurtalind.test'
const fetchW = (url: string) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual' }))

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM tegundir WHERE slug IN ('utb-jurt','utb-falin')"),
    env.DB.prepare("INSERT INTO tegundir (slug, heiti, riki, sida, stada, fela_a_korti) VALUES ('utb-jurt', 'Útbreiðslujurt', 'jurt', 1, 'birt', 0), ('utb-falin', 'Falin jurt', 'jurt', 1, 'birt', 1)"),
  ])
  await env.DB.batch([
    env.DB.prepare("INSERT INTO utbreidsla (tegund_id, reitur, fjoldi) SELECT id, '641_-110', 3 FROM tegundir WHERE slug IN ('utb-jurt','utb-falin')"),
    env.DB.prepare("INSERT INTO utbreidsla (tegund_id, reitur, fjoldi) SELECT id, '655_-90', 1 FROM tegundir WHERE slug = 'utb-jurt'"),
    env.DB.prepare("INSERT INTO utbreidsla_uppruni (tegund_id, gbif_key, nafn, fjoldi, saekt) SELECT id, 123, 'Testia', 4, '2026-12-10' FROM tegundir WHERE slug = 'utb-jurt'"),
  ])
})

describe('Útbreiðsla', () => {
  it('síða tegundar sýnir útbreiðslukort með heimild', async () => {
    const h = await (await fetchW('/jurtir/utb-jurt')).text()
    expect(h).toContain('id="utbreidsla"')
    expect(h).toContain('Skráð í 2 reitum')
    expect(h).toContain('class="kort-utbreidsla"')
    expect(h).toContain('taxon_key=123')
    expect(h).toContain('GBIF.org (CC BY 4.0)')
  })

  it('falin tegund sýnir enga útbreiðslu', async () => {
    const h = await (await fetchW('/jurtir/utb-falin')).text()
    expect(h).not.toContain('id="utbreidsla"')
    expect(await (await fetchW('/kort?tegund=utb-falin')).text()).not.toContain('kort-utbreidsla')
  })

  it('kortið sýnir útbreiðslu valinnar tegundar og hún er í listanum', async () => {
    const h = await (await fetchW('/kort?tegund=utb-jurt')).text()
    expect(h).toContain('class="kort-utbreidsla"')
    expect(h).toContain('<option value="utb-jurt" selected="">')
    expect(await (await fetchW('/kort')).text()).not.toContain('kort-utbreidsla')
  })
})
