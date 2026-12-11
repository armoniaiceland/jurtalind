import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { setjaPostlistasendi, type Postur } from '../src/lib/postlisti'

const sendir: Postur[] = []
const fetchW = (slod: string, init?: RequestInit) => (exports as any).default.fetch(new Request(`https://jurtalind.is${slod}`, init))
const posta = (slod: string, gogn: Record<string, string>, haus: Record<string, string> = { origin: 'https://jurtalind.is' }) =>
  fetchW(slod, { method: 'POST', body: new URLSearchParams(gogn), headers: { 'content-type': 'application/x-www-form-urlencoded', ...haus }, redirect: 'manual' })

beforeAll(() => {
  setjaPostlistasendi(async (_env, postar) => {
    sendir.push(...postar)
    return true
  })
})

describe('mánaðarpósturinn', () => {
  it('skráning sendir staðfestingarpóst; ekkert fyrr en staðfest', async () => {
    const r = await posta('/postlisti', { netfang: 'Anna@Daemi.is', samthykki: '1', uppruni: 'gluggi' })
    expect(r.status).toBe(303)
    expect(r.headers.get('location')).toBe('/postlisti/takk')
    const a = await env.DB.prepare("SELECT * FROM askrifendur WHERE netfang = 'anna@daemi.is'").first<{ stada: string; lykill: string; uppruni: string }>()
    expect(a).toMatchObject({ stada: 'obirt', uppruni: 'gluggi' })
    expect(sendir.at(-1)!.til).toBe('anna@daemi.is')
    expect(sendir.at(-1)!.texti).toContain(`/postlisti/stadfesta/${a!.lykill}`)

    // Tengillinn einn og sér staðfestir ekki (póstskannar), aðeins hnappurinn.
    expect(await (await fetchW(`/postlisti/stadfesta/${a!.lykill}`)).text()).toContain('Staðfesta skráningu')
    expect((await env.DB.prepare("SELECT stada FROM askrifendur WHERE lykill = ?").bind(a!.lykill).first<{ stada: string }>())!.stada).toBe('obirt')
    await posta(`/postlisti/stadfesta/${a!.lykill}`, {})
    expect((await env.DB.prepare("SELECT stada FROM askrifendur WHERE lykill = ?").bind(a!.lykill).first<{ stada: string }>())!.stada).toBe('stadfest')
  })

  it('án samþykkis eða með ógilt netfang: villa, ekkert vistað', async () => {
    expect((await posta('/postlisti', { netfang: 'bjarni@daemi.is' })).status).toBe(400)
    expect((await posta('/postlisti', { netfang: 'ekki-netfang', samthykki: '1' })).status).toBe(400)
    expect(await env.DB.prepare("SELECT id FROM askrifendur WHERE netfang = 'bjarni@daemi.is'").first()).toBeNull()
  })

  it('staðfestingarpóstur ekki oftar en einu sinni á sólarhring', async () => {
    const fyrir = sendir.length
    await posta('/postlisti', { netfang: 'kalli@daemi.is', samthykki: '1' })
    await posta('/postlisti', { netfang: 'kalli@daemi.is', samthykki: '1' })
    expect(sendir.length - fyrir).toBe(1)
  })

  it('afskráning með einum smelli (RFC 8058) eyðir netfanginu', async () => {
    const a = await env.DB.prepare("SELECT lykill FROM askrifendur WHERE netfang = 'anna@daemi.is'").first<{ lykill: string }>()
    const r = await posta(`/postlisti/afskra/${a!.lykill}`, { 'List-Unsubscribe': 'One-Click' }, {})
    expect(r.status).toBe(200)
    const eftir = await env.DB.prepare('SELECT stada, netfang FROM askrifendur WHERE lykill = ?').bind(a!.lykill).first<{ stada: string; netfang: string }>()
    expect(eftir!.stada).toBe('afskrad')
    expect(eftir!.netfang).not.toContain('anna')
  })

  it('gluggi á efnissíðum en ekki á skráningarsíðunni; form virkar án JavaScript', async () => {
    await env.DB.prepare("INSERT INTO greinar (slug, titill, flokkur, stada, birt_at) VALUES ('g-postur', 'Grein', 'annad', 'birt', '2026-01-01')").run()
    const g = await (await fetchW('/greinar/g-postur')).text()
    expect(g).toContain('id="postlistagluggi"')
    const s = await (await fetchW('/postlisti')).text()
    expect(s).not.toContain('id="postlistagluggi"')
    expect(s).toContain('action="/postlisti"')
  })
})

describe('mánaðarpósturinn í admin', () => {
  it('drög úr dagatalinu og sending á staðfesta áskrifendur', async () => {
    const { buaTilDrog } = await import('../src/routes/admin-postlisti')
    await env.DB.batch([
      env.DB.prepare("INSERT INTO tegundir (id, slug, heiti, riki, sida, stada, tinsla_fra, tinsla_til) VALUES (901, 'hvonn-p', 'Ætihvönn', 'jurt', 1, 'birt', 6, 9)"),
      env.DB.prepare("INSERT INTO askrifendur (netfang, lykill, stada) VALUES ('sigga@daemi.is', 'lykill-sigga-0123456789abc', 'stadfest'), ('obirt@daemi.is', 'lykill-obirt-0123456789abc', 'obirt')"),
    ])
    const d = await buaTilDrog(env.DB, 7)
    expect(d.titill).toBe('Jurtalind í júlí')
    expect(d.efni).toContain('[Ætihvönn](/jurtir/hvonn-p)')
    expect(d.efni).toContain('/dagatal/7/listi')

    const { frettabrefspostur } = await import('../src/lib/postlisti')
    const p = frettabrefspostur('sigga@daemi.is', 'lykill-sigga-0123456789abc', d.titill, d.efni)
    expect(p.html).toContain('href="https://jurtalind.is/jurtir/hvonn-p"')
    expect(p.afskra).toBe('https://jurtalind.is/postlisti/afskra/lykill-sigga-0123456789abc')
  })
})
