import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { aLandi, landshlutiReits, landshlutiUr, reitHorn, reiturUr, reiturUrSmelli, SMELLIKORT, xy } from '../src/lib/kort'
import { setjaTurnstileStadfestingu } from '../src/lib/samskipti'

const B = 'https://jurtalind.test'
const SAMI = { Origin: B, 'Content-Type': 'application/x-www-form-urlencoded' }
const fetchW = (url: string, init?: RequestInit) => (exports as any).default.fetch(new Request(B + url, { redirect: 'manual', ...init }))
let ip = 0
const senda = (url: string, gogn: Record<string, string>) =>
  fetchW(url, {
    method: 'POST',
    headers: { ...SAMI, 'cf-connecting-ip': `10.1.0.${++ip}` },
    body: new URLSearchParams({ samthykki: '1', 'cf-turnstile-response': 'gott', ...gogn }),
  })
const html = async (url: string) => (await fetchW(url)).text() as Promise<string>

// Smellur (CSS-pixlar á smellikortinu) á tiltekinn stað.
const smellur = (lat: number, lon: number) => {
  const [x, y] = xy(lat, lon)
  return { 'kort.x': String((x * SMELLIKORT.breidd) / 1000), 'kort.y': String((y * SMELLIKORT.breidd) / 1000) }
}

beforeAll(async () => {
  setjaTurnstileStadfestingu(async (leyndo, token) => leyndo === 'profun-leyndarmal' && token === 'gott')
  const f = (tegund: number, reitur: string | null, landshluti: string | null, dags: string, blomgun: number, stada = 'birt') =>
    env.DB.prepare(
      `INSERT INTO innsendingar (tegund, tegund_id, texti, dags_athugunar, blomgun, reitur, landshluti, netfang, samthykki_birting, samthykki_at, eydingarlykill, stada)
       VALUES ('fundur', ?, 'Fundur', ?, ?, ?, ?, 'a@b.is', 1, '2026-01-01T00:00:00Z', ?, ?)`,
    ).bind(tegund, dags, blomgun, reitur, landshluti, crypto.randomUUID(), stada)
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, riki, sida, stada, fela_a_korti) VALUES
       (1, 'blodberg', 'Blóðberg', 'jurt', 1, 'birt', 0),
       (2, 'mjadurt', 'Mjaðurt', 'jurt', 1, 'birt', 0),
       (3, 'sjaldgaef', 'Sjaldgæf', 'jurt', 1, 'birt', 1),
       (4, 'leyni', 'Leynijurt', 'jurt', 1, 'drog', 0)`,
    ),
    f(1, '641_-110', 'hofudborgarsvaedi', '2026-07-10', 1),
    f(1, '641_-110', 'hofudborgarsvaedi', '2026-06-02', 0),
    f(2, '656_-91', 'nordurland_eystra', '2026-07-20', 1),
    f(2, null, 'austurland', '2026-08-01', 0),
    f(1, '645_-108', 'vesturland', '2026-07-01', 1, 'bidur'),
    f(3, '652_-73', 'austurland', '2026-07-01', 1),
    f(4, '639_-103', 'sudurland', '2026-07-01', 1),
  ])
})

describe('reitir og landshlutar', () => {
  it('reitur er 0,1° × 0,2° og hornin reiknast', () => {
    expect(reiturUr(64.146, -21.94)).toBe('641_-110')
    expect(reiturUr(65.68, -18.09)).toBe('656_-91')
    expect(reitHorn('641_-110')).not.toBeNull()
    expect(reitHorn('rugl')).toBeNull()
    expect(reitHorn('700_-110')).toBeNull()
  })

  it('landshlutar þekktra staða', () => {
    const stadir: [number, number, string][] = [
      [64.146, -21.94, 'hofudborgarsvaedi'], // Reykjavík
      [64.0, -22.56, 'sudurnes'], // Keflavík
      [64.54, -21.92, 'vesturland'], // Borgarnes
      [66.07, -23.13, 'vestfirdir'], // Ísafjörður
      [65.74, -19.64, 'nordurland_vestra'], // Sauðárkrókur
      [65.68, -18.09, 'nordurland_eystra'], // Akureyri
      [65.26, -14.4, 'austurland'], // Egilsstaðir
      [64.25, -15.21, 'austurland'], // Höfn
      [63.93, -21.0, 'sudurland'], // Selfoss
      [64.26, -21.13, 'sudurland'], // Þingvellir
      [64.8, -18.0, 'halendi'], // Sprengisandur
    ]
    for (const [lat, lon, lh] of stadir) expect([lat, lon, landshlutiUr(lat, lon)]).toEqual([lat, lon, lh])
    expect(landshlutiReits('641_-110')).toBe('hofudborgarsvaedi')
  })

  it('smellur á land verður reitur; sjór og utan korts ekki', () => {
    expect(aLandi(...xy(64.8, -18.0))).toBe(true)
    expect(aLandi(...xy(63.5, -20.0))).toBe(false)
    const s = smellur(65.68, -18.09)
    expect(reiturUrSmelli(Number(s['kort.x']), Number(s['kort.y']))).toBe('656_-91')
    const sjor = smellur(63.4, -16.0)
    expect(reiturUrSmelli(Number(sjor['kort.x']), Number(sjor['kort.y']))).toBeNull()
    expect(reiturUrSmelli(-1, 10)).toBeNull()
    expect(reiturUrSmelli(NaN, 10)).toBeNull()
  })
})

describe('/kort', () => {
  it('sýnir birta fundi, ekki bið, drög eða faldar tegundir', async () => {
    const h = await html('/kort')
    expect(h).toContain('4 merkingar')
    expect(h).toContain('Blóðberg')
    expect(h).not.toContain('Sjaldgæf')
    expect(h).not.toContain('Leynijurt')
    expect(h.match(/class="kort-reitur /g)).toHaveLength(2)
    expect(h).toContain('2 merkingar í reitnum')
    // Fundur án reits er samt í töflunni eftir landshlutum.
    expect(h).toContain('<th scope="row">Austurland</th>')
    expect(h).not.toContain('<th scope="row">Vesturland</th>')
  })

  it('síur: tegund, mánuður, blómgun og reitur', async () => {
    expect(await html('/kort?tegund=mjadurt')).toContain('2 merkingar')
    expect(await html('/kort?manudur=7')).toContain('2 merkingar')
    expect(await html('/kort?blomgun=1&tegund=blodberg')).toContain('1 merking')
    const r = await html('/kort?reitur=641_-110')
    expect(r).toContain('Í þessum reit')
    expect(r).toContain('class="kort-reitur stig-2 valinn"')
    expect(await html('/kort?tegund=sjaldgaef')).toContain('Engar merkingar passa')
  })

  it('útbreiðsla og merkingar eru lög sem má velja; reitur sýnir hvað vex þar', async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO utbreidsla (tegund_id, reitur, fjoldi) VALUES (1, '641_-110', 3), (2, '641_-110', 1), (2, '656_-91', 2), (3, '641_-110', 5)"),
    ])
    try {
      const baedi = await html('/kort')
      expect(baedi.match(/class="kort-vex-smellur/g)).toHaveLength(2)
      expect(baedi).toContain('2 tegundir vaxa í reitnum')
      expect(baedi.match(/class="kort-reitur /g)).toHaveLength(2)
      const vex = await html('/kort?syna=vex')
      expect(vex.match(/class="kort-vex-smellur/g)).toHaveLength(2)
      expect(vex).not.toContain('class="kort-reitur ')
      const merkt = await html('/kort?syna=merkt')
      expect(merkt).not.toContain('kort-vex')
      expect(merkt.match(/class="kort-reitur /g)).toHaveLength(2)
      // Í reitnum: tegundirnar sem vaxa þar (falda tegundin ekki), og merkingarnar.
      const r = await html('/kort?reitur=641_-110')
      expect(r).toContain('2 tegundir vaxa í reitnum')
      expect(r).toContain('href="/jurtir/mjadurt">Mjaðurt</a>')
      expect(r).not.toContain('Sjaldgæf')
      expect(r).toContain('Merkingar lesenda</h3>')
      // Með valda jurt sést útbreiðsla hennar eins og áður.
      expect(await html('/kort?tegund=mjadurt')).toContain('class="kort-utbreidsla"')
    } finally {
      await env.DB.prepare('DELETE FROM utbreidsla').run()
    }
  })

  it('jurtasíða tengir á fundi, nema tegundin sé falin', async () => {
    expect(await html('/jurtir/blodberg')).toContain('href="/kort?tegund=blodberg"')
    expect(await html('/jurtir/sjaldgaef')).not.toContain('/kort?tegund=')
  })

  it('smellikortið er SVG og merkir valinn reit', async () => {
    const r = await fetchW('/kort.svg?reitur=641_-110')
    expect(r.headers.get('content-type')).toContain('image/svg+xml')
    const s = await r.text()
    expect(s.match(/<rect/g)).toHaveLength(2)
    expect((await (await fetchW('/kort.svg?reitur=<x>')).text()).match(/<rect/g)).toHaveLength(1)
  })
})

describe('staðarval í innsendingu', () => {
  it('smellur sýnir formið aftur með reit og heldur textanum, án þess að vista', async () => {
    const r = await senda('/innsending/reitur', { tegund: 'fundur', texti: 'Við lækinn', ...smellur(65.68, -18.09) })
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('name="reitur" value="656_-91"')
    expect(h).toContain('Norðurland eystra')
    expect(h).toContain('Við lækinn')
    expect(h).toContain('/kort.svg?reitur=656_-91')
    const sjor = await (await senda('/innsending/reitur', { tegund: 'fundur', ...smellur(63.4, -16.0) })).text()
    expect(sjor).toContain('Smelltu á landið')
    const hreinsad = await (await senda('/innsending/reitur', { tegund: 'fundur', reitur: '656_-91', hreinsa_reit: '1' })).text()
    expect(hreinsad).toContain('name="reitur" value=""')
  })

  it('fundur vistar reit og landshluta úr honum; annars valinn landshluta; minning hvorugt', async () => {
    const grunnur = { tegund_id: '1', netfang: 'x@y.is', dags_athugunar: '2026-07-01' }
    expect((await senda('/innsending', { ...grunnur, tegund: 'fundur', texti: 'K1', reitur: '656_-91', landshluti: 'vestfirdir' })).status).toBe(303)
    expect((await senda('/innsending', { ...grunnur, tegund: 'fundur', texti: 'K2', reitur: 'rugl', landshluti: 'austurland' })).status).toBe(303)
    expect((await senda('/innsending', { ...grunnur, tegund: 'minning', texti: 'K3', reitur: '656_-91', landshluti: 'austurland' })).status).toBe(303)
    expect((await senda('/innsending', { ...grunnur, tegund: 'fundur', texti: 'K4', landshluti: 'tunglid' })).status).toBe(303)
    const { results } = await env.DB.prepare("SELECT texti, reitur, landshluti FROM innsendingar WHERE texti LIKE 'K%' ORDER BY texti").all()
    expect(results).toEqual([
      { texti: 'K1', reitur: '656_-91', landshluti: 'nordurland_eystra' },
      { texti: 'K2', reitur: null, landshluti: 'austurland' },
      { texti: 'K3', reitur: null, landshluti: null },
      { texti: 'K4', reitur: null, landshluti: null },
    ])
  })
})
