import { env } from 'cloudflare:test'
import { exports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

const fetchW = (url: string) => (exports as any).default.fetch(new Request('https://jurtalind.test' + url, { redirect: 'manual' }))
const texti = async (url: string) => (await fetchW(url)).text()

beforeAll(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM tegundir'),
    env.DB.prepare(
      `INSERT INTO tegundir (id, slug, heiti, riki, hopur, raektud, sida, stada, leit,
         saning_inni_fra, saning_inni_til, saning_uti_fra, saning_uti_til, utplontun_fra, utplontun_til, sol, vetrarthol, raektun_md) VALUES
       (1, 'morgunfru', 'Morgunfrú', 'jurt', 'jurt', 1, 1, 'birt', 'morgunfru', 3, 4, 5, 6, 6, 6, 'sol', 'einaer', '- Sáið inni í mars.'),
       (2, 'gulrot', 'Gulrót', 'jurt', 'jurt', 1, 1, 'birt', 'gulrot', NULL, NULL, 5, 6, NULL, NULL, 'sol', 'einaer', '- Sáið beint úti.'),
       (3, 'skessujurt', 'Skessujurt', 'jurt', 'jurt', 0, 1, 'birt', 'skessujurt', NULL, NULL, NULL, NULL, 5, 6, 'halfskuggi', 'fjolaer', '- Fáið rótarbút.'),
       (4, 'blodberg', 'Blóðberg', 'jurt', 'jurt', 0, 1, 'birt', 'blodberg', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
       (5, 'falin', 'Falin', 'jurt', 'jurt', 1, 1, 'drog', 'falin', 3, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL)`,
    ),
    env.DB.prepare('UPDATE tegundir SET tinsla_fra = 7, tinsla_til = 9 WHERE id = 1'),
  ])
})

describe('/raektun', () => {
  it('sýnir yfirlit yfir ræktaðar tegundir, ekki villtar né drög', async () => {
    const h = await texti('/raektun')
    expect(h).toContain('<h1>Ræktunardagatalið</h1>')
    expect(h).toContain('href="/jurtir/morgunfru#raektun"')
    expect(h).toContain('href="/jurtir/gulrot#raektun"')
    expect(h).not.toContain('/jurtir/skessujurt#raektun')
    expect(h).not.toContain('falin')
  })

  it('flokkar mánuð eftir verkum', async () => {
    const h = await texti('/raektun/3')
    expect(h).toContain('<h2>Forræktun inni</h2>')
    expect(h).toContain('Morgunfrú')
    expect(h).not.toContain('Gulrót')
    const mai = await texti('/raektun/5')
    expect(mai).toContain('<h2>Sáð úti</h2>')
    expect(mai).toContain('Gulrót')
    expect(await texti('/raektun/9')).toContain('<h2>Uppskera</h2>')
  })

  it('hafnar ógildum mánuði', async () => {
    expect((await fetchW('/raektun/13')).status).toBe(404)
  })

  it('er líka til á ensku', async () => {
    const r = await fetchW('/en/raektun/3')
    expect(r.status).toBe(200)
    expect(await r.text()).toContain('lang="en"')
  })
})

describe('ræktunarkafli á tegundarsíðu', () => {
  it('birtist hjá ræktuðum tegundum með ræktunarráðum', async () => {
    const h = await texti('/jurtir/morgunfru')
    expect(h).toContain('id="raektun"')
    expect(h).toContain('Ræktunarráð')
    expect(h).toContain('Sáið inni í mars.')
    expect(h).toContain('href="/raektun/')
  })

  it('birtist hjá villtri tegund sem hefur ræktunarráð', async () => {
    expect(await texti('/jurtir/skessujurt')).toContain('id="raektun"')
  })

  it('birtist ekki hjá villtri tegund án ræktunarráða', async () => {
    expect(await texti('/jurtir/blodberg')).not.toContain('id="raektun"')
  })
})
