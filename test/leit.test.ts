import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { hreinnTexti, leita, leitarord, utdrattur, type Skjal } from '../src/lib/leit'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url))

const skjol: Skjal[] = [
  { flokkur: 'jurtir', slod: '/jurtir/blodberg', titill: 'Blóðberg', auka: 'Thymus praecox brúðberg', texti: 'Ilmandi jurt sem vex í mólendi.' },
  { flokkur: 'uppskriftir', slod: '/uppskriftir/blodbergste', titill: 'Blóðbergste', texti: 'Hellið sjóðandi vatni yfir blóðberg.' },
  { flokkur: 'greinar', slod: '/greinar/te', titill: 'Að þurrka jurtir', texti: 'Blóðberg og vallhumall eru þurrkuð í skugga.' },
]

describe('leitarkjarni', () => {
  it('normaliserar leitarorð og hunsar eins stafs orð', () => {
    expect(leitarord('  Blóðberg  í Þórsmörk ')).toEqual(['blodberg', 'thorsmork'])
  })

  it('finnur án sérstafa og raðar titli fremst', () => {
    const n = leita(skjol, 'blodberg')
    expect(n.map((x) => x.slod)).toEqual(['/jurtir/blodberg', '/uppskriftir/blodbergste', '/greinar/te'])
  })

  it('krefst allra orðanna og leitar í öðrum heitum', () => {
    expect(leita(skjol, 'blóðberg vallhumall').map((x) => x.slod)).toEqual(['/greinar/te'])
    expect(leita(skjol, 'brúðberg')[0].slod).toBe('/jurtir/blodberg')
    expect(leita(skjol, 'xyz')).toEqual([])
  })

  it('merkir leitarorðin í útdrætti', () => {
    const u = utdrattur('Blóðberg og vallhumall eru þurrkuð í skugga.', ['vallhumall'])
    expect(u).toEqual([{ texti: 'Blóðberg og ', merkt: false }, { texti: 'vallhumall', merkt: true }, { texti: ' eru þurrkuð í skugga.', merkt: false }])
  })

  it('hreinsar markdown og slóðir tengla', () => {
    expect(hreinnTexti('**Te** úr [laufum](/jurtir/x). ![m](/m/a.webp)')).toBe('Te úr laufum .')
  })
})

describe('/leit', () => {
  beforeAll(async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO tegundir (slug, heiti, latneskt_heiti, stada) VALUES ('mjadurt', 'Mjaðjurt', 'Filipendula ulmaria', 'birt')"),
      env.DB.prepare("INSERT INTO tegundir (slug, heiti, stada) VALUES ('leyni', 'Mjaðjurt leynda', 'drog')"),
      env.DB.prepare("INSERT INTO greinar (slug, titill, flokkur, meginmal_md, stada) VALUES ('mjodur', 'Mjöður', 'saga', 'Blómin úr <b>mjaðjurt</b> gáfu mjöð.', 'birt')"),
    ])
  })

  it('sýnir birt efni, ekki drög, og escape-ar texta', async () => {
    const r = await fetchW('/leit?q=mjadjurt')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('href="/jurtir/mjadurt"')
    expect(h).toContain('href="/greinar/mjodur"')
    expect(h).not.toContain('leynda')
    expect(h).not.toContain('<b>')
    expect(h).toContain('<mark>')
  })

  it('virkar án leitarorðs og escape-ar leitarorðið', async () => {
    expect((await fetchW('/leit')).status).toBe(200)
    const h = await (await fetchW('/leit?q=%3Cscript%3E')).text()
    expect(h).not.toContain('<script>')
    expect(h).toContain('Ekkert fannst')
  })

  it('hausinn hefur leitarreit', async () => {
    expect(await (await fetchW('/um')).text()).toContain('action="/leit"')
  })
})

describe('útdráttur og greinarmerki', () => {
  it('merkir ekki greinarmerki með orðinu', () => {
    expect(utdrattur('Við hósta og kvefi, sagði hún.', ['kvef']).filter((h) => h.merkt)).toEqual([{ texti: 'kvefi', merkt: true }])
  })
})
