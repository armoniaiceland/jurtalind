import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { buaTilSetu, hashLykilord, stadfestaLykilord, stadfestaSetu } from '../src/lib/lykilord'
import { oruggAfturSlod } from '../src/middleware/auth'
import { md } from '../src/lib/markdown'
import { buaTilSlug } from '../src/lib/texti'

const LYKILORD = 'profun-lykilord-123'
const B = 'https://jurtalind.test'
const SAMI = { Origin: B, 'Content-Type': 'application/x-www-form-urlencoded' }
const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual', ...init }))

beforeAll(async () => {
  // Bindings eru föst í stillingunum, svo hashið er sett hér.
  ;(env as any).ADMIN_LYKILORD_HASH = await hashLykilord(LYKILORD)
})

describe('lykilorð og kaka', () => {
  it('staðfestir rétt lykilorð og hafnar röngu', async () => {
    const h = await hashLykilord('eitthvad-langt')
    expect(await stadfestaLykilord('eitthvad-langt', h)).toBe(true)
    expect(await stadfestaLykilord('eitthvad-annad', h)).toBe(false)
    expect(await stadfestaLykilord('x', undefined)).toBe(false)
    expect(await stadfestaLykilord('x', 'drasl')).toBe(false)
  })

  it('kaka rennur út og fellur úr gildi þegar lykilorði er breytt', async () => {
    const nu = 1_000_000
    const k = await buaTilSetu('lykill', 'hash-a', nu + 60)
    expect(await stadfestaSetu(k, 'lykill', 'hash-a', nu)).toBe(true)
    expect(await stadfestaSetu(k, 'lykill', 'hash-a', nu + 61)).toBe(false)
    expect(await stadfestaSetu(k, 'lykill', 'hash-b', nu)).toBe(false)
    expect(await stadfestaSetu(k, 'annar', 'hash-a', nu)).toBe(false)
    expect(await stadfestaSetu(`${nu + 9999}.${k.split('.')[1]}`, 'lykill', 'hash-a', nu)).toBe(false)
  })

  it('áframsending eftir innskráningu fer aldrei út fyrir admin', () => {
    expect(oruggAfturSlod('/admin/greinar/1')).toBe('/admin/greinar/1')
    expect(oruggAfturSlod('https://vondur.is')).toBe('/admin')
    expect(oruggAfturSlod('//vondur.is')).toBe('/admin')
    expect(oruggAfturSlod('/adminx')).toBe('/admin')
    expect(oruggAfturSlod('/admin//vondur.is')).toBe('/admin')
  })
})

describe('texti', () => {
  it('býr til slóðir án sérstafa', () => {
    expect(buaTilSlug('Manstu lyktina af blóðbergi?')).toBe('manstu-lyktina-af-blodbergi')
    expect(buaTilSlug('Þjóðtrú og ætihvönn')).toBe('thjodtru-og-aetihvonn')
  })
  it('Markdown leyfir ekki HTML eða hættulega tengla', () => {
    const h = md('<script>x</script>\n\n[a](javascript:alert(1)) [b](https://armonia.is) ![c](https://vondur.is/x.png)')
    expect(h).not.toContain('<script')
    expect(h).not.toContain('javascript:')
    expect(h).not.toContain('vondur.is')
    expect(h).toContain('href="https://armonia.is"')
  })
})

async function skraInn(): Promise<string> {
  const r = await fetchW('/admin/innskraning', { method: 'POST', headers: SAMI, body: `lykilord=${LYKILORD}&aftur=%2Fadmin` })
  expect(r.status).toBe(303)
  const kaka = r.headers.get('set-cookie')!
  expect(kaka).toMatch(/HttpOnly/i)
  expect(kaka).toMatch(/SameSite=Strict/i)
  return kaka.split(';')[0]
}

describe('admin', () => {
  it('vísar óinnskráðum á innskráningu og API skilar 401', async () => {
    const r = await fetchW('/admin/greinar')
    expect(r.status).toBe(303)
    expect(r.headers.get('location')).toContain('/admin/innskraning')
    expect((await fetchW('/api/myndir', { method: 'POST', headers: { Origin: B } })).status).toBe(401)
  })

  it('hafnar röngu lykilorði og takmarkar tilraunir', async () => {
    const reyna = () => fetchW('/admin/innskraning', { method: 'POST', headers: { ...SAMI, 'CF-Connecting-IP': '10.0.0.9' }, body: 'lykilord=rangt' })
    expect((await reyna()).status).toBe(401)
    for (let i = 0; i < 9; i++) await reyna()
    expect((await reyna()).status).toBe(429)
  })

  it('hafnar POST frá öðrum vef', async () => {
    const kaka = await skraInn()
    const r = await fetchW('/admin/textar', { method: 'POST', headers: { ...SAMI, Origin: 'https://vondur.is', Cookie: kaka }, body: 'x=1' })
    expect(r.status).toBe(403)
  })

  it('býr til grein, birtir hana og breytir texta vefsins', async () => {
    const kaka = await skraInn()
    const h = { ...SAMI, Cookie: kaka }
    const ny = await fetchW('/admin/greinar/ny', { method: 'POST', headers: h, body: new URLSearchParams({ titill: 'Mosar á Íslandi', flokkur: 'grasafraedi', meginmal_md: 'Halló **mosi**', stada: 'birt' }).toString() })
    expect(ny.status).toBe(303)
    const sida = await fetchW('/greinar/mosar-a-islandi')
    expect(sida.status).toBe(200)
    const html = await sida.text()
    expect(html).toContain('<strong>mosi</strong>')
    expect(html).toMatch(/href="\/admin\/greinar\/\d+"/)

    // Sama heiti aftur fær sjálfkrafa -2
    await fetchW('/admin/greinar/ny', { method: 'POST', headers: h, body: new URLSearchParams({ titill: 'Mosar á Íslandi', flokkur: 'grasafraedi', stada: 'drog' }).toString() })
    expect(await env.DB.prepare("SELECT COUNT(*) n FROM greinar WHERE slug = 'mosar-a-islandi-2'").first('n')).toBe(1)
    // Drög eru ekki opinber
    expect((await fetchW('/greinar/mosar-a-islandi-2')).status).toBe(404)

    const t = await fetchW('/admin/textar', { method: 'POST', headers: h, body: new URLSearchParams({ 'forsida.titill_b': 'mosinn gefur' }).toString() })
    expect(t.status).toBe(303)
    expect(await (await fetchW('/')).text()).toContain('mosinn gefur')
  })

  it('hafnar ógildu formi án þess að vista', async () => {
    const kaka = await skraInn()
    const r = await fetchW('/admin/greinar/ny', { method: 'POST', headers: { ...SAMI, Cookie: kaka }, body: 'titill=&flokkur=rugl' })
    expect(r.status).toBe(400)
  })
})
