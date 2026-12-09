import { describe, expect, it } from 'vitest'
import { Manadarkafli, type TinsluJurt } from '../src/views/dagatal'

const t = ((k: string) => ({ 'forsida.jurtir_titill': 'Í tínslu núna', 'forsida.tinsla_virding': 'Tíndu af virðingu.' })[k] ?? k) as never
const j = (heiti: string, fra: number, til: number): TinsluJurt =>
  ({ slug: heiti.toLowerCase(), heiti, latneskt_heiti: null, bil: [{ fra, til }] })
const jurtir = [j('Blóðberg', 6, 8), j('Kúmen', 8, 9), j('Marinkjarni', 4, 6), j('Mjaðurt', 7, 8), j('Vallhumall', 6, 9)]
const birta = async (manudur: number, listi = jurtir) => String(await Manadarkafli({ jurtir: listi, t, manudur }))

describe('mánaðarkaflinn á forsíðu', () => {
  it('sýnir jurtir í tínslu, nýjar fyrst, með fjölda í orðum', async () => {
    const h = await birta(7)
    expect(h).toContain('>07<')
    expect(h).toContain('Í júlí er hægt að tína')
    expect(h).toContain('Mjaðurt og tvær aðrar')
    expect(h).toContain('SÓLMÁNUÐUR')
    expect(h).toContain('Nr. 07 — Í tínslu núna')
    expect(h).not.toContain('Kúmen')
    expect(h.indexOf('Mjaðurt')).toBeLessThan(h.indexOf('Blóðberg'))
  })

  it('yfir veturinn segir hvenær tínslan hefst og sýnir fyrstu vorjurtirnar', async () => {
    const h = await birta(12)
    expect(h).toContain('Í desember hvílist landið')
    expect(h).toContain('Tínslan hefst aftur í apríl')
    expect(h).toContain('Nr. 04 — Fyrstar á vorin')
    expect(h.indexOf('Marinkjarni')).toBeLessThan(h.indexOf('Blóðberg'))
  })

  it('merkir tínslumánuði og núverandi mánuð í ræmunni', async () => {
    const h = await birta(1)
    expect(h).toMatch(/<li class="nu"><a href="\/dagatal\/1" aria-current="page" title="Janúar">/)
    expect(h).toMatch(/<li class="ja"><a href="\/dagatal\/4" title="Apríl">/)
    expect(h).toMatch(/<li><a href="\/dagatal\/3" title="Mars">/)
  })

  it('mánuðirnir eru tenglar sem sýna valinn mánuð', async () => {
    const h = await birta(1)
    expect(h).toContain('<span class="visually-hidden">Apríl</span>')
  })

  it('ein jurt, eða ein og ein önnur', async () => {
    expect(await birta(4)).toContain('>Marinkjarni</h2>')
    expect(await birta(9, [j('Kúmen', 8, 9), j('Einir', 9, 10)])).toContain('Einir og ein önnur')
  })
})
