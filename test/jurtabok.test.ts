import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const heiti = async (url: string) => [...(await (await fetchW(url)).text()).matchAll(/class="rod" href="\/jurtir\/([^"]+)"/g)].map((m) => m[1])

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM tegundir'),
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, riki, hopur, sida, stada, leit) VALUES
       (1, 'blodberg', 'Blóðberg', 'jurt', 'jurt', 1, 'birt', 'blodberg'),
       (2, 'blaber', 'Bláber', 'jurt', 'tre', 1, 'birt', 'blaber'),
       (3, 'birki', 'Birki', 'jurt', 'tre', 1, 'birt', 'birki'),
       (4, 'sol', 'Söl', 'jurt', 'thorungur', 1, 'birt', 'sol'),
       (5, 'kualubbi', 'Kúalubbi', 'sveppur', 'jurt', 1, 'birt', 'kualubbi'),
       (6, 'hrutaber', 'Hrútaber', 'jurt', 'jurt', 1, 'birt', 'hrutaber'),
       (7, 'falin', 'Falin', 'jurt', 'jurt', 1, 'drog', 'falin')`,
    ),
    env.DB.prepare("INSERT INTO tegundir (id, slug, heiti, riki, hopur, raektud, sida, stada, leit) VALUES (8, 'rabarbari', 'Rabarbari', 'jurt', 'jurt', 1, 1, 'birt', 'rabarbari')"),
    env.DB.prepare("INSERT INTO tegundir (id, slug, heiti, riki, hopur, sida, stada, leit) VALUES (9, 'brennisoley', 'Brennisóley', 'jurt', 'jurt', 1, 'birt', 'brennisoley')"),
    // Rauðberjalyng (10) er friðað: í „Varist“ en líka í sínum flokki, því það hefur nytjar.
    env.DB.prepare("INSERT INTO tegundir (id, slug, heiti, riki, hopur, sida, stada, leit) VALUES (10, 'raudberjalyng', 'Rauðberjalyng', 'jurt', 'jurt', 1, 'birt', 'raudberjalyng')"),
    env.DB.prepare("INSERT INTO tinsla (tegund_id, hluti, fra, til) VALUES (2, 'ber', 8, 9), (6, 'ber', 8, 9), (3, 'blod', 5, 6)"),
    // Brennisóley (9) hefur engar nytjar og fer því aðeins í „Varist“.
    env.DB.prepare("INSERT INTO nytjar (tegund_id, nytjar) VALUES (1, 'te'), (2, 'matur'), (3, 'annad'), (4, 'matur'), (5, 'matur'), (6, 'matur'), (8, 'matur'), (10, 'matur')"),
  ])
})

describe('/jurtir?flokkur=', () => {
  it('sýnir flipa með fjölda og síar eftir flokki', async () => {
    const h = await (await fetchW('/jurtir')).text()
    expect(h).toContain('class="flipar vidmot"')
    expect(h).toMatch(/Ber <span class="fjoldi">2<\/span>/)
    expect(h).not.toContain('flokkur=flett') // tómur flokkur fær engan flipa
    expect(await heiti('/jurtir?flokkur=ber')).toEqual(['blaber', 'hrutaber'])
    expect(await heiti('/jurtir?flokkur=tre')).toEqual(['birki', 'blaber'])
    expect(await heiti('/jurtir?flokkur=thorungur')).toEqual(['sol'])
    expect(await heiti('/jurtir?flokkur=sveppur')).toEqual(['kualubbi'])
    expect(await heiti('/jurtir?flokkur=jurt')).toEqual(['blodberg', 'hrutaber', 'raudberjalyng']) // ræktaðar jurtir ekki með villtum
    expect(await heiti('/jurtir?flokkur=gardur')).toEqual(['rabarbari'])
    expect(await heiti('/jurtir?flokkur=varist')).toEqual(['brennisoley', 'raudberjalyng'])
    expect(await heiti('/jurtir')).not.toContain('brennisoley') // eitraðar tegundir ekki í „Allt“
  })

  it('hunsar óþekktan flokk og merkir valinn flipa', async () => {
    expect(await heiti('/jurtir?flokkur=<script>')).toHaveLength(8)
    expect(await (await fetchW('/jurtir?flokkur=ber')).text()).toContain('href="/jurtir?flokkur=ber#tegundir" aria-current="page"')
  })
})

describe('/jurtir með mörgum tegundum', () => {
  it('ræður við fleiri en 100 myndir (hámark D1 á breytum)', async () => {
    const stmts = []
    for (let i = 0; i < 120; i++) {
      stmts.push(env.DB.prepare("INSERT INTO myndir (id, r2_key, alt) VALUES (?, ?, 'x')").bind(1000 + i, `m/${i}.webp`))
      stmts.push(env.DB.prepare("INSERT INTO tegundir (id, slug, heiti, riki, hopur, sida, stada, leit, forsidumynd_id) VALUES (?, ?, ?, 'jurt', 'jurt', 1, 'birt', ?, ?)").bind(1000 + i, `t${i}`, `T${i}`, `t${i}`, 1000 + i))
    }
    await env.DB.batch(stmts)
    expect((await fetchW('/jurtir')).status).toBe(200)
  })
})
