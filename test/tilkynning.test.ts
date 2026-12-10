import { describe, expect, it } from 'vitest'
import type { Env } from '../src/env'
import { setjaPostsendi, smidaPost, tilkynnaBokun, type Bokun } from '../src/lib/tilkynning'

const bokun: Bokun = {
  nafn: 'Sigga Jóns\r\nBcc: vondur@example.com',
  netfang: 'sigga@example.com',
  simi: '+354 555 1234',
  hvernig: 'sima',
  dagsetning: '2027-01-05',
  timi: ['morgun', 'kvold'],
  dagar: null,
  erindi: 'Mig langar að ræða vallhumal.',
}
const afkoda = (hrar: string) => {
  const [hausar, meginmal] = hrar.split('\r\n\r\n')
  const bytes = Uint8Array.from(atob(meginmal.replace(/\r\n/g, '')), (c) => c.charCodeAt(0))
  return { hausar, texti: new TextDecoder().decode(bytes) }
}

describe('Tilkynning um tímabókun', () => {
  it('smíðar póst með öruggum hausum og íslenskum texta', () => {
    const { hausar, texti } = afkoda(smidaPost('bokanir@jurtalind.is', 'gudny@example.com', bokun, 'https://jurtalind.is/admin/timabokanir'))
    expect(hausar).toContain('To: <gudny@example.com>')
    expect(hausar).toContain('Reply-To: <sigga@example.com>')
    expect(hausar).toMatch(/^Message-ID: <.+@jurtalind\.is>$/m)
    expect(hausar).not.toContain('Bcc:')
    expect(hausar.split('\r\n').every((l) => /^[\x20-\x7e]+$/.test(l))).toBe(true)
    expect(texti).toContain('Í síma')
    expect(texti).toContain('Fyrir hádegi, Á kvöldin')
    expect(texti).toContain('Mig langar að ræða vallhumal.')
    expect(texti).toContain('https://jurtalind.is/admin/timabokanir')
  })

  it('sendir á hvert netfang, sleppir ef tengingu vantar og kastar aldrei', async () => {
    const sent: string[] = []
    setjaPostsendi(async (_env, _fra, til) => {
      if (til === 'bilad@example.com') throw new Error('ekki staðfest')
      sent.push(til)
    })
    const env = { POSTUR: {} as SendEmail, POSTUR_FRA: 'bokanir@jurtalind.is', TILKYNNING_NETFONG: 'a@example.com, bilad@example.com ,b@example.com' } as Env
    await tilkynnaBokun(env, bokun, 'https://x/admin/timabokanir')
    expect(sent.sort()).toEqual(['a@example.com', 'b@example.com'])
    sent.length = 0
    await tilkynnaBokun({ ...env, POSTUR: undefined }, bokun, '')
    expect(sent).toEqual([])
  })
})
