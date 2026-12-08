import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { bokaleitartexti } from '../src/lib/baekur'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url))

describe('bokaleitartexti', () => {
  it('jafnar z og s, langt s og sérstafi', () => {
    expect(bokaleitartexti('Íslenzk GRASAFRÆÐI')).toBe('islensk grasafraedi')
    expect(bokaleitartexti('ſem vaxa')).toBe('sem vaxa')
  })
})

describe('/baekur', () => {
  beforeAll(async () => {
    const setja = (bok: string, sida: number, texti: string) =>
      env.DB.prepare('INSERT INTO bokasidur (bok, sida, texti, leit) VALUES (?, ?, ?, ?)').bind(bok, sida, texti, bokaleitartexti(texti))
    await env.DB.batch([
      setja('islenzk-grasafraedi', 153, '13. Hvönn (Angelica). Seyði af henni gefist inn með salti.'),
      setja('islenzk-grasafraedi', 200, 'Blóðberg <script>x</script> vex á melum.'),
      setja('grasnytjar', 30, 'Beiti-lyng. Eins og nafn þessarar urtar tíðir, er hún góð beit.'),
    ])
  })

  it('listasíðan sýnir báðar bækurnar með niðurhali', async () => {
    const r = await fetchW('/baekur')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('href="/baekur/grasnytjar"')
    expect(h).toContain('href="/skjol/islenzk-grasafraedi-1830.pdf"')
  })

  it('leitar í báðum bókum og vísar á síðu í PDF', async () => {
    const h = await (await fetchW('/baekur?q=hvonn')).text()
    expect(h).toContain('href="/skjol/islenzk-grasafraedi-1830.pdf#page=153"')
    expect(h).toContain('<mark>Hvönn</mark>')
  })

  it('leit innan bókar takmarkast við hana og z = s', async () => {
    expect(await (await fetchW('/baekur/grasnytjar?q=hvonn')).text()).not.toContain('#page=153')
    expect(await (await fetchW('/baekur/grasnytjar?q=urtar%20beit')).text()).toContain('grasnytjar-1783.pdf#page=30')
    expect(await (await fetchW('/baekur/islenzk-grasafraedi?q=seydi')).text()).toContain('#page=153')
  })

  it('escape-ar texta úr bókunum og leitarorðið', async () => {
    const h = await (await fetchW('/baekur?q=bl%C3%B3%C3%B0berg')).text()
    expect(h).not.toContain('<script>x')
    const h2 = await (await fetchW('/baekur?q=%3Cb%3Ezzz')).text()
    expect(h2).not.toContain('<b>zzz')
  })

  it('óþekkt bók gefur 404', async () => {
    expect((await fetchW('/baekur/ekki-til')).status).toBe(404)
  })
})
