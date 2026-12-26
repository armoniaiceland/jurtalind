import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { efnisgerdir, lesaTinslu, saekjaTengsl, stadfesta, vista } from '../src/lib/efni'
import { iBili, saekjaTinslu } from '../src/lib/tinsla'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const html = async (url: string) => (await fetchW(url)).text() as Promise<string>

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, riki, sida, stada, tinsla_fra, tinsla_til) VALUES
       (1, 'hvonn', 'Ætihvönn', 'jurt', 1, 'birt', 6, 9),
       (2, 'blodberg', 'Blóðberg', 'jurt', 1, 'birt', 6, 8),
       (3, 'leyni', 'Leynijurt', 'jurt', 1, 'drog', 6, 8),
       (4, 'kantarella', 'Kantarella', 'sveppur', 0, 'birt', 8, 9),
       (5, 'vetrarjurt', 'Vetrarjurt', 'jurt', 1, 'birt', 11, 2)`,
    ),
    env.DB.prepare(
      `INSERT INTO tinsla (tegund_id, hluti, fra, til, athugasemd) VALUES
       (1, 'blod', 6, 7, 'Fyrir blómgun'), (1, 'rot', 9, 10, NULL), (3, 'blom', 7, 7, NULL)`,
    ),
  ])
})

describe('tínsludagatalið', () => {
  it('bil yfir áramót', () => {
    expect(iBili(11, 2, 12)).toBe(true)
    expect(iBili(11, 2, 1)).toBe(true)
    expect(iBili(11, 2, 3)).toBe(false)
    expect(iBili(6, 8, 7)).toBe(true)
  })

  it('hlutar gilda ef til; annars bilið á tegundinni; drög sjást ekki', async () => {
    const b = await saekjaTinslu(env.DB)
    expect(b.filter((x) => x.tegund_id === 1).map((x) => [x.hluti, x.fra, x.til])).toEqual([['blod', 6, 7], ['rot', 9, 10]])
    expect(b.find((x) => x.tegund_id === 2)).toMatchObject({ hluti: 'heil', fra: 6, til: 8 })
    expect(b.find((x) => x.tegund_id === 4)?.hluti).toBe('sveppur')
    expect(b.some((x) => x.tegund_id === 3)).toBe(false)
  })

  it('mánaðarsíða flokkar eftir hlutum', async () => {
    const h = await html('/dagatal/7')
    expect(h).toContain('<h2>Blöð</h2>')
    expect(h).toContain('<h2>Öll jurtin</h2>')
    expect(h).toContain('Fyrir blómgun')
    expect(h).not.toContain('<h2>Rætur</h2>')
    expect(h).not.toContain('Leynijurt')
    expect(await html('/dagatal/10')).toContain('<h2>Rætur</h2>')
    // Kantarella hefur enga síðu: tengt í skrána. Sveppavarúð fylgir.
    const agust = await html('/dagatal/8')
    expect(agust).toContain('/skra?q=Kantarella')
    expect(agust).toContain('<h2>Sveppir</h2>')
    expect(await html('/dagatal/1')).toContain('Vetrarjurt')
  })

  it('tínslulisti til að prenta: gátreitir, varúð, taka með', async () => {
    await env.DB.prepare("UPDATE tegundir SET varast_md = 'Líkist **eitruðum** sveppum. Meira hér.' WHERE id = 1").run()
    const h = await html('/dagatal/7/listi')
    expect(h).toContain('Tínslulisti · Júlí')
    expect(h).toContain('Ætihvönn')
    expect(h).toContain('Varast: Líkist eitruðum sveppum.')
    expect(h).not.toContain('Meira hér')
    expect(h).not.toContain('Leynijurt')
    expect(h).toContain('Taka með')
    expect(await html('/dagatal/7')).toContain('href="/dagatal/7/listi"')
    expect((await fetchW('/dagatal/13/listi')).status).toBe(404)
  })

  it('ógildir mánuðir eru 404', async () => {
    for (const m of ['0', '13', '07']) expect((await fetchW(`/dagatal/${m}`)).status).toBe(404)
    expect((await fetchW('/dagatal')).status).toBe(200)
  })

  it('yfirlitið og jurtasíðan sýna tínslu eftir hlutum', async () => {
    const ar = await html('/dagatal')
    expect(ar).toContain('Blöð: jún–júl · Rætur: sep–okt')
    const j = await html('/jurtir/hvonn')
    expect(j).toContain('Blöð: jún–júl')
    expect(j).toContain('Rætur: sep–okt')
    // Ein lína fyrir alla jurtina þarf ekki heiti hlutans.
    expect(await html('/jurtir/blodberg')).not.toContain('>Öll jurtin: ')
  })

  it('admin: les og vistar tínslu eftir hlutum', async () => {
    expect(lesaTinslu({ tinsla_blod_fra: '5', tinsla_blod_til: '6', tinsla_blod_ath: ' Ung ', tinsla_rot_fra: '' })).toEqual([
      { hluti: 'blod', fra: 5, til: 6, athugasemd: 'Ung' },
    ])
    expect(lesaTinslu({ tinsla_ber_fra: '8' })).toBeNull()
    expect(lesaTinslu({ tinsla_ber_fra: '8', tinsla_ber_til: '13' })).toBeNull()

    const g = efnisgerdir.tegundir
    const halft = stadfesta(g, { heiti: 'Ný', riki: 'jurt', stada: 'birt', tinsla_ber_fra: '8' })
    expect(halft.ok).toBe(false)
    const n = stadfesta(g, { heiti: 'Ný', riki: 'jurt', stada: 'birt', sida: '1', tinsla_ber_fra: '8', tinsla_ber_til: '9' })
    if (!n.ok) throw new Error(JSON.stringify(n.villur))
    const id = await vista(env.DB, g, null, n)
    expect((await saekjaTengsl(env.DB, g, id)).tinsla).toEqual({ tinsla_ber_fra: '8', tinsla_ber_til: '9' })
    const aftur = stadfesta(g, { heiti: 'Ný', riki: 'jurt', stada: 'birt', sida: '1' })
    if (!aftur.ok) throw new Error()
    await vista(env.DB, g, id, aftur)
    expect((await saekjaTengsl(env.DB, g, id)).tinsla).toEqual({})
  })
})
