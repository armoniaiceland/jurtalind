import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { lesaSiu, saekjaSkra, type Sia } from '../src/routes/skra'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const sia = (s: Partial<Sia>): Sia => ({ q: '', nytjar: '', manudur: null, aett: '', riki: '', bls: 1, ...s })
const heiti = async (s: Partial<Sia>) => (await saekjaSkra(env.DB, sia(s))).map((r) => r.heiti)

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM tegundir'),
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, latneskt_heiti, onnur_heiti, aett, riki, sida, stada, tinsla_fra, tinsla_til, leit) VALUES
       (1, 'blodberg', 'Blóðberg', 'Thymus praecox', 'Brúðberg', 'Varablómaætt', 'jurt', 1, 'birt', 6, 8, 'blodberg thymus praecox brudberg'),
       (2, 'aetihvonn', 'Ætihvönn', 'Angelica archangelica', NULL, 'Sveipjurtaætt', 'jurt', 0, 'birt', 6, 7, 'aetihvonn angelica archangelica'),
       (3, 'lerkisveppur', 'Lerkisveppur', 'Suillus grevillei', NULL, 'Pípusveppaætt', 'sveppur', 0, 'birt', 8, 9, 'lerkisveppur suillus grevillei'),
       (4, 'arfi', 'Arfi', 'Stellaria media', NULL, 'Hjartagrasaætt', 'jurt', 0, 'birt', 11, 2, 'arfi stellaria media'),
       (5, 'leyndo', 'Leynijurt', NULL, NULL, 'Varablómaætt', 'jurt', 0, 'drog', 1, 12, 'leynijurt'),
       (6, 'a-jurt', 'Ájurt <i>x</i>', NULL, NULL, NULL, 'jurt', 0, 'birt', NULL, NULL, 'ajurt i x i')`,
    ),
    env.DB.prepare("INSERT INTO nytjar (tegund_id, nytjar) VALUES (1, 'te'), (1, 'krydd'), (2, 'matur'), (2, 'laekningar'), (3, 'matur')"),
    env.DB.prepare("INSERT INTO tinsla (tegund_id, hluti, fra, til) VALUES (2, 'frae', 9, 10)"),
  ])
})

describe('saekjaSkra', () => {
  it('sýnir allar birtar tegundir í íslenskri stafrófsröð, ekki drög', async () => {
    expect(await heiti({})).toEqual(['Arfi', 'Ájurt <i>x</i>', 'Blóðberg', 'Lerkisveppur', 'Ætihvönn'])
  })

  it('leitar í heiti, latnesku og öðrum heitum án sérstafa; öll orðin verða að passa', async () => {
    expect(await heiti({ q: 'brúð' })).toEqual(['Blóðberg'])
    expect(await heiti({ q: 'ANGELICA aeti' })).toEqual(['Ætihvönn'])
    expect(await heiti({ q: 'angelica blod' })).toEqual([])
    expect(await heiti({ q: '%' })).toHaveLength(5)
  })

  it('síar eftir nytjum, ætt og ríki', async () => {
    expect(await heiti({ nytjar: 'matur' })).toEqual(['Lerkisveppur', 'Ætihvönn'])
    expect(await heiti({ aett: 'Varablómaætt' })).toEqual(['Blóðberg'])
    expect(await heiti({ riki: 'sveppur' })).toEqual(['Lerkisveppur'])
    expect(await heiti({ nytjar: 'matur', riki: 'jurt' })).toEqual(['Ætihvönn'])
  })

  it('síar eftir tínslumánuði, líka yfir áramót og eftir hlutum jurtar', async () => {
    // Ætihvönn hefur tínslu eftir hlutum (bara fræ í sep–okt), og hún gildir í stað bilsins á tegundinni.
    expect(await heiti({ manudur: 7 })).toEqual(['Blóðberg'])
    expect(await heiti({ manudur: 1 })).toEqual(['Arfi'])
    expect(await heiti({ manudur: 10 })).toEqual(['Ætihvönn']) // fræ í september–október
    expect(await heiti({ manudur: 8, q: 'suillus' })).toEqual(['Lerkisveppur'])
  })
})

describe('lesaSiu', () => {
  it('hunsar ógild gildi', () => {
    const q = { nytjar: 'galdrar', manudur: '13', riki: 'dyr', bls: '-2', q: '  x  ' } as Record<string, string>
    expect(lesaSiu((k) => q[k])).toEqual({ q: 'x', nytjar: '', manudur: null, aett: '', riki: '', bls: 1 })
  })
})

describe('/skra', () => {
  it('birtir síuformið, tengla á síður og escape-ar heiti', async () => {
    const r = await fetchW('/skra')
    expect(r.status).toBe(200)
    const html = await r.text()
    expect(html).toContain('5 tegundir')
    expect(html).toContain('href="/jurtir/blodberg"')
    expect(html).not.toContain('href="/jurtir/aetihvonn"') // engin síða
    expect(html).toContain('Ájurt &lt;i&gt;x&lt;/i&gt;')
    expect(html).toContain('Te, Krydd')
    expect(html).toContain('Aldrei má borða svepp')
  })

  it('heldur völdum síum í forminu og sýnir sveppavarúð aðeins þegar sveppir eru á listanum', async () => {
    const html = await (await fetchW('/skra?nytjar=te&manudur=7')).text()
    expect(html).toContain('1 tegund')
    expect(html).toContain('<option value="te" selected="">')
    expect(html).toContain('<option value="7" selected="">')
    expect(html).not.toContain('Aldrei má borða svepp')
    expect(html).toContain('Hreinsa síur')
  })

  it('segir frá þegar ekkert passar', async () => {
    const html = await (await fetchW('/skra?q=zzzz')).text()
    expect(html).toContain('Engin tegund passar')
  })

  it('Jurtabókin vísar á skrána með verkfæraspjaldi', async () => {
    const h = await (await fetchW('/jurtir')).text()
    expect(h).toContain('class="verkfaeri-spjald" href="/skra"')
    expect(h).toContain('href="/kort"')
  })

  it('/taktu-thatt safnar saman þátttökunni og er í valmyndinni', async () => {
    const r = await fetchW('/taktu-thatt')
    expect(r.status).toBe(200)
    const h = await r.text()
    for (const s of ['/spurningar', '/innsending', '/kort']) expect(h).toContain(`class="verkfaeri-spjald" href="${s}"`)
    expect(h).toContain('href="/taktu-thatt" aria-current="page"')
    expect(h).toContain('class="undirvalmynd"')
  })
})
