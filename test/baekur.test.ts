import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'
import { bokaleitartexti } from '../src/lib/baekur'
import { merkja } from '../src/lib/leit'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))

describe('bokaleitartexti', () => {
  it('jafnar z og s, langt s og sérstafi', () => {
    expect(bokaleitartexti('Íslenzk GRASAFRÆÐI')).toBe('islensk grasafraedi')
    expect(bokaleitartexti('ſem vaxa')).toBe('sem vaxa')
    expect(bokaleitartexti('sjálf')).toBe(bokaleitartexti('siálf'))
    expect(bokaleitartexti('fóðr-urt')).toBe('fodrurt')
  })
})

describe('merkja', () => {
  it('merkir orð með leitarorðinu og heldur bilum og línuskilum', () => {
    const h = merkja('Blóðberg, vex\ná melum.', ['blodberg'], bokaleitartexti)
    expect(h).toEqual([
      { texti: 'Blóðberg', merkt: true },
      { texti: ', vex\ná melum.', merkt: false },
    ])
    expect(merkja('ekkert hér', [], bokaleitartexti)).toEqual([{ texti: 'ekkert hér', merkt: false }])
  })
})

describe('/baekur', () => {
  beforeAll(async () => {
    const setja = (bok: string, sida: number, texti: string) =>
      env.DB.prepare('INSERT INTO bokasidur (bok, sida, texti, leit) VALUES (?, ?, ?, ?)').bind(bok, sida, texti, bokaleitartexti(texti))
    await env.DB.batch([
      setja('islenzk-grasafraedi', 153, '13. Hvönn (Angelica).\n\nSeyði af henni gefist inn með salti.'),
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

  it('leitar í báðum bókum og vísar á síðuna í textaútgáfunni', async () => {
    const h = await (await fetchW('/baekur?q=hvonn')).text()
    expect(h).toContain('href="/baekur/islenzk-grasafraedi/s/153?q=hvonn#m"')
    expect(h).toContain('<mark>Hvönn</mark>')
  })

  it('leit innan bókar takmarkast við hana og z = s', async () => {
    expect(await (await fetchW('/baekur/grasnytjar?q=hvonn')).text()).not.toContain('/s/153')
    expect(await (await fetchW('/baekur/grasnytjar?q=urtar%20beit')).text()).toContain('/baekur/grasnytjar/s/30?q=')
    expect(await (await fetchW('/baekur/islenzk-grasafraedi?q=seydi')).text()).toContain('/s/153?q=seydi')
  })

  it('síða í textaútgáfu: málsgreinar, leitarorð merkt, flakk og PDF-tengill', async () => {
    const r = await fetchW('/baekur/islenzk-grasafraedi/s/153?q=seydi')
    expect(r.status).toBe(200)
    const h = await r.text()
    expect(h).toContain('<p>13. Hvönn (Angelica).</p>')
    expect(h).toContain('<mark id="m">Seyði</mark>')
    expect(h).toContain('href="/baekur/islenzk-grasafraedi/s/152?q=seydi"')
    expect(h).toContain('href="/baekur/islenzk-grasafraedi/s/154?q=seydi"')
    expect(h).toContain('href="/skjol/islenzk-grasafraedi-1830.pdf#page=153"')
    expect(h).toContain('href="/baekur/islenzk-grasafraedi/texti#s-153"')
  })

  it('auð síða innan bókar sýnir ábendingu, síður utan bókar gefa 404', async () => {
    const r = await fetchW('/baekur/grasnytjar/s/2')
    expect(r.status).toBe(200)
    expect(await r.text()).toContain('Enginn texti á þessari síðu')
    expect((await fetchW('/baekur/grasnytjar/s/0')).status).toBe(404)
    expect((await fetchW('/baekur/grasnytjar/s/306')).status).toBe(404)
    expect((await fetchW('/baekur/grasnytjar/s/abc')).status).toBe(404)
  })

  it('„Fara á síðu“ vísar áfram, líka innan heildartextans', async () => {
    const r = await fetchW('/baekur/grasnytjar/s?sida=999&q=beit')
    expect(r.status).toBe(303)
    expect(r.headers.get('location')).toBe('/baekur/grasnytjar/s/305?q=beit')
    const r2 = await fetchW('/baekur/grasnytjar/texti?sida=30')
    expect(r2.status).toBe(303)
    expect(r2.headers.get('location')).toBe('/baekur/grasnytjar/texti#s-30')
  })

  it('öll bókin sem texti, með akkeri á hverri síðu', async () => {
    const h = await (await fetchW('/baekur/grasnytjar/texti')).text()
    expect(h).toContain('id="s-30"')
    expect(h).toContain('id="s-305"')
    expect(h).toContain('Beiti-lyng.')
    expect(h).toContain('href="/baekur/grasnytjar/s/30"')
  })

  it('escape-ar texta úr bókunum og leitarorðið', async () => {
    const h = await (await fetchW('/baekur?q=bl%C3%B3%C3%B0berg')).text()
    expect(h).not.toContain('<script>x')
    expect(await (await fetchW('/baekur/islenzk-grasafraedi/s/200?q=bl%C3%B3%C3%B0berg')).text()).not.toContain('<script>x')
    expect(await (await fetchW('/baekur/islenzk-grasafraedi/texti')).text()).not.toContain('<script>x')
    const h2 = await (await fetchW('/baekur?q=%3Cb%3Ezzz')).text()
    expect(h2).not.toContain('<b>zzz')
  })

  it('óþekkt bók gefur 404', async () => {
    expect((await fetchW('/baekur/ekki-til')).status).toBe(404)
  })
})

describe('kynningarmyndband', () => {
  it('Rætur þekkingar sýnir smámynd sem vísar á YouTube, án iframe', async () => {
    const h = await (await (exports as any).default.fetch(new Request('https://jurtalind.test/baekur/raetur-thekkingar'))).text()
    expect(h).toContain('class="kynningarmyndband"')
    expect(h).toContain('href="https://www.youtube.com/watch?v=7qAHT8xSEdI"')
    expect(h).toContain('src="/myndir/myndband-raetur-thekkingar-2.webp"')
    expect(h).not.toContain('<iframe')
  })

  it('birtist líka í greininni um Rætur þekkingar', async () => {
    await env.DB.prepare("INSERT INTO greinar (slug, titill, flokkur, stada, birt_at, meginmal_md) VALUES ('raetur-thekkingar-tiu-islenskar-laekningajurtir', 'Rætur þekkingar', 'annad', 'birt', '2026-01-01', 'Texti.')").run()
    const h = await (await (exports as any).default.fetch(new Request('https://jurtalind.test/greinar/raetur-thekkingar-tiu-islenskar-laekningajurtir'))).text()
    expect(h).toContain('class="kynningarmyndband"')
    expect(h).toContain('youtube.com/watch?v=7qAHT8xSEdI')
  })
})

