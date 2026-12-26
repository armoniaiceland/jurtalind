import { env } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'
import { AFRIT_FORSKEYTI, GEYMA, lesaAfrit, takaAfrit, type Afrit } from '../src/lib/afrit'

async function lesaGz(obj: R2ObjectBody): Promise<Afrit> {
  return JSON.parse(await new Response(obj.body.pipeThrough(new DecompressionStream('gzip'))).text())
}

describe('afrit', () => {
  it('les allar töflur nema bokasidur, með dálkum og röðum', async () => {
    await env.DB.prepare("INSERT INTO textar (lykill, gildi) VALUES ('afrit_profun', 'Blóðberg ''og'' \"gæsalappir\"')").run()
    await env.DB.prepare("INSERT INTO bokasidur (bok, sida, texti, leit) VALUES ('x', 1, 't', 't')").run()
    const a = await lesaAfrit(env.DB)
    expect(a.utgafa).toBe(1)
    expect(a.toflur.bokasidur).toBeUndefined()
    expect(a.toflur.d1_migrations).toBeUndefined()
    expect(Object.keys(a.toflur)).toEqual(expect.arrayContaining(['tegundir', 'greinar', 'textar', 'myndir']))
    const t = a.toflur.textar
    const i = t.dalkar.indexOf('gildi')
    expect(t.radir.some((r) => r[i] === 'Blóðberg \'og\' "gæsalappir"')).toBe(true)
  })

  it('les stórar töflur í síðum', async () => {
    const stmt = env.DB.prepare('INSERT INTO textar (lykill, gildi) VALUES (?, ?)')
    await env.DB.batch(Array.from({ length: 1203 }, (_, n) => stmt.bind(`afrit_sida_${n}`, String(n))))
    const a = await lesaAfrit(env.DB)
    const t = a.toflur.textar
    const lyklar = new Set(t.radir.map((r) => r[t.dalkar.indexOf('lykill')]))
    for (const n of [0, 499, 500, 1000, 1202]) expect(lyklar.has(`afrit_sida_${n}`)).toBe(true)
    expect(lyklar.size).toBe(t.radir.length)
  })

  it('vistar gzip-afrit í R2 og geymir aðeins síðustu GEYMA', async () => {
    for (let d = 1; d <= GEYMA + 3; d++) {
      await takaAfrit(env.DB, env.MEDIA, new Date(Date.UTC(2026, 0, d, 3, 17)))
    }
    const listi = await env.MEDIA.list({ prefix: AFRIT_FORSKEYTI })
    const lyklar = listi.objects.map((o) => o.key).sort()
    expect(lyklar.length).toBe(GEYMA)
    expect(lyklar[0]).toBe('afrit/2026-01-04.json.gz')
    expect(lyklar.at(-1)).toBe(`afrit/2026-01-${GEYMA + 3}.json.gz`)
    const nyjast = await lesaGz((await env.MEDIA.get(lyklar.at(-1)!))!)
    expect(nyjast.tekid).toBe(`2026-01-${GEYMA + 3}T03:17:00.000Z`)
    expect(nyjast.toflur.tegundir).toBeDefined()
  })
})
