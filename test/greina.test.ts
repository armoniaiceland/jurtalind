import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { greinaTegundir, lesaVal } from '../src/routes/greina'
import { lesaEiginleika } from '../src/lib/efni'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const q = (s: string) => {
  const p = new URLSearchParams(s)
  return (k: string) => p.getAll(k)
}

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, riki, sida, stada, varast_md) VALUES
       (1, 'blodberg', 'Blóðberg', 'jurt', 1, 'birt', NULL),
       (2, 'vallhumall', 'Vallhumall', 'jurt', 1, 'birt', 'Líkist **<b>eitruðum</b>** sveipjurtum.'),
       (3, 'leyni', 'Leynijurt', 'jurt', 1, 'drog', NULL),
       (4, 'kantarella', 'Kantarella', 'sveppur', 0, 'birt', NULL)`,
    ),
    env.DB.prepare(
      `INSERT INTO eiginleikar (tegund_id, svid, gildi) VALUES
       (1, 'blomlitur', 'fjolublar'), (1, 'blomlitur', 'bleikur'), (1, 'busvaedi', 'moi'), (1, 'haed', 'lag'),
       (2, 'blomlitur', 'hvitur'), (2, 'busvaedi', 'moi'), (2, 'busvaedi', 'tun'),
       (3, 'blomlitur', 'fjolublar'), (3, 'busvaedi', 'moi'),
       (4, 'hattlitur', 'gulur'), (4, 'fanir', 'fanir'), (4, 'busvaedi', 'skogur')`,
    ),
  ])
})

describe('greining', () => {
  it('les aðeins þekkt svið og gildi', () => {
    const v = lesaVal(q('blomlitur=fjolublar&blomlitur=xx&haed=lag&rugl=1&riki=sveppur'))
    expect(v.riki).toBe('sveppur')
    expect([...v.valin]).toEqual([['blomlitur', ['fjolublar']], ['haed', ['lag']]])
    expect(lesaVal(q('riki=drasl')).riki).toBe('')
    expect(lesaEiginleika(['blomlitur:gulur', 'blomlitur:gulur', 'haed:risi', 'nytjar:te', 'x'])).toEqual([['blomlitur', 'gulur']])
  })

  it('raðar eftir fjölda sviða sem passa; röng ágiskun útilokar ekki', async () => {
    const r = await greinaTegundir(env.DB, lesaVal(q('blomlitur=hvitur&blomlitur=fjolublar&busvaedi=moi&haed=lag')))
    expect(r.map((x) => [x.heiti, x.passar.size])).toEqual([
      ['Blóðberg', 3],
      ['Vallhumall', 2],
    ])
  })

  it('síar eftir ríki og sýnir ekki drög', async () => {
    const r = await greinaTegundir(env.DB, lesaVal(q('busvaedi=moi&busvaedi=skogur&riki=sveppur')))
    expect(r.map((x) => x.heiti)).toEqual(['Kantarella'])
  })

  it('síðan virkar án vals, sýnir sveppavarúð og escape-ar varast-textann', async () => {
    expect((await fetchW('/greina')).status).toBe(200)
    const h = await (await fetchW('/greina?blomlitur=hvitur')).text()
    expect(h).toContain('Vallhumall')
    expect(h).not.toContain('<b>eitruðum</b>')
    expect(h).not.toContain('Aldrei má borða svepp')
    expect(await (await fetchW('/greina?hattlitur=gulur')).text()).toContain('Aldrei má borða svepp')
    expect(await (await fetchW('/jurtir')).text()).toContain('href="/greina"')
  })
})
