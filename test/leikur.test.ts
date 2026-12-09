import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { hjalplegt, veljaSpurningu, type Leikjurt } from '../src/routes/leikur'

const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual', ...init }))
const svara = (gogn: Record<string, string>) =>
  fetchW('/leikur', { method: 'POST', body: new URLSearchParams(gogn), headers: { 'content-type': 'application/x-www-form-urlencoded' } })

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO myndir (id, r2_key, alt) VALUES (1, 'a.jpg', 'Blóðberg í blóma'), (2, 'b.jpg', 'x'), (3, 'c.jpg', 'x'), (4, 'd.jpg', 'x'), (5, 'e.jpg', 'x'), (6, 'f.jpg', 'x')`),
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, aett, riki, sida, stada, forsidumynd_id, varast_md) VALUES
       (1, 'blodberg', 'Blóðberg', 'Varablómaætt', 'jurt', 1, 'birt', 1, NULL),
       (2, 'vallhumall', 'Vallhumall', 'Körfublómaætt', 'jurt', 1, 'birt', 2, NULL),
       (3, 'hvonn', 'Ætihvönn', 'Sveipjurtaætt', 'jurt', 1, 'birt', 3, 'Líkist eitruðum sveipjurtum.'),
       (4, 'fifill', 'Túnfífill', 'Körfublómaætt', 'jurt', 1, 'birt', 4, NULL),
       (5, 'kantarella', 'Kantarella', NULL, 'sveppur', 1, 'birt', 5, NULL),
       (6, 'leyni', 'Leynijurt', NULL, 'jurt', 1, 'drog', 6, NULL),
       (7, 'myndlaus', 'Myndlaus', NULL, 'jurt', 1, 'birt', NULL, NULL)`,
    ),
    env.DB.prepare(
      `INSERT INTO eiginleikar (tegund_id, svid, gildi) VALUES
       (1, 'blomlitur', 'fjolublar'), (1, 'haed', 'lag'), (2, 'blomlitur', 'hvitur'), (2, 'haed', 'lag'), (3, 'blomlitur', 'hvitur')`,
    ),
  ])
})

const j = (id: number, aett: string | null): Leikjurt => ({ id, slug: `j${id}`, heiti: `J${id}`, latneskt_heiti: null, aett, forsidumynd_id: id })

describe('leikurinn', () => {
  it('velur fjóra kosti, aldrei sömu jurt tvisvar í röð, og eina úr sömu ætt', () => {
    const jurtir = [j(1, 'A'), j(2, 'B'), j(3, 'C'), j(4, 'A'), j(5, 'D'), j(6, 'E')]
    for (let i = 0; i < 30; i++) {
      const s = veljaSpurningu(jurtir, 1)!
      expect(s.rett.id).not.toBe(1)
      expect(new Set(s.kostir.map((k) => k.id)).size).toBe(4)
      expect(s.kostir).toContain(s.rett)
    }
    const s = veljaSpurningu(jurtir, null, (l) => [...l])!
    expect(s.rett.id).toBe(1)
    expect(s.kostir.map((k) => k.id)).toEqual([1, 4, 2, 3])
    expect(veljaSpurningu(jurtir.slice(0, 3), null)).toBeNull()
  })

  it('hjálplegt: svið þar sem jurtirnar eru ólíkar', () => {
    const a = new Map([['blomlitur', ['fjolublar']], ['haed', ['lag']]] as const) as any
    const b = new Map([['blomlitur', ['hvitur']], ['haed', ['lag']]] as const) as any
    expect(hjalplegt(a, b)).toEqual([['Blómlitur', 'Fjólublár']])
    expect(hjalplegt(a, null)).toEqual([['Blómlitur', 'Fjólublár'], ['Hæð', expect.any(String)]])
  })

  it('spurning: aðeins birtar jurtir með mynd, engir sveppir, svarið ekki í alt-texta, no-store', async () => {
    const r = await fetchW('/leikur')
    expect(r.headers.get('cache-control')).toBe('no-store')
    const h = await r.text()
    expect(h.match(/name="svar"/g)).toHaveLength(4)
    expect(h).not.toContain('Kantarella')
    expect(h).not.toContain('Leynijurt')
    expect(h).not.toContain('Myndlaus')
    expect(h).not.toContain('Blóðberg í blóma')
  })

  it('svarsíða: rétt og rangt, munur og varúð', async () => {
    const rangt = await (await svara({ rett: '3', kostir: '1,2,3,4', svar: '2' })).text()
    expect(rangt).toContain('Ekki alveg.')
    expect(rangt).toContain('Þú valdir Vallhumall.')
    expect(rangt).toContain('Líkist eitruðum sveipjurtum.')
    expect(rangt).toContain('href="/jurtir/hvonn"')
    expect(rangt).toContain('href="/leikur?fyrri=3"')
    const rett = await (await svara({ rett: '1', kostir: '1,2,3,4', svar: '1' })).text()
    expect(rett).toContain('Rétt!')
    expect(rett).toContain('Fjólublár')
  })

  it('ekkert valið: sama spurning aftur; ógild spurning: ný', async () => {
    const r = await svara({ rett: '1', kostir: '1,2,3,4' })
    expect(r.status).toBe(400)
    expect(await r.text()).toContain('Veldu eitt heiti.')
    expect((await svara({ rett: '5', kostir: '5,1,2,3', svar: '5' })).status).toBe(303)
    expect((await svara({ rett: '1', kostir: '2,3,4', svar: '1' })).status).toBe(303)
  })
})
