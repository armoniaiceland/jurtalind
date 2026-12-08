import { env } from 'cloudflare:test'
import { beforeEach, describe, expect, it } from 'vitest'
import { aetlun, framkvaema, lesaCsv, type Aetlun } from '../src/lib/innflutningur'

const HAUS = 'Heiti;Latneskt heiti;Önnur heiti;Ætt;Ríki;Nytjar;Stutt lýsing'

async function aet(texti: string): Promise<Aetlun> {
  const a = await aetlun(env.DB, texti)
  if ('villa' in a) throw new Error(a.villa)
  return a
}

describe('lesaCsv', () => {
  it('les semíkommu, kommu og dálkhlé, gæsalappir, BOM og línuskil innan reita', () => {
    expect(lesaCsv('﻿a;b\r\n1;"x;y"\n')).toEqual([['a', 'b'], ['1', 'x;y']])
    expect(lesaCsv('a,b\n"með ""gæsalöppum""","lína 1\nlína 2"')).toEqual([['a', 'b'], ['með "gæsalöppum"', 'lína 1\nlína 2']])
    expect(lesaCsv('a\tb\n1\t2\n\n')).toEqual([['a', 'b'], ['1', '2']])
  })
})

describe('aetlun og framkvaema', () => {
  beforeEach(async () => {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM tegundir'),
      env.DB.prepare(
        "INSERT INTO tegundir (id, slug, heiti, latneskt_heiti, aett, riki, stada, leit) VALUES (900, 'blodberg', 'Blóðberg', 'Thymus praecox', 'Varablómaætt', 'jurt', 'birt', 'blodberg thymus praecox')",
      ),
      env.DB.prepare("INSERT INTO nytjar (tegund_id, nytjar) VALUES (900, 'te')"),
    ])
  })

  it('flokkar raðir í nýjar, breyttar, óbreyttar og hafnaðar', async () => {
    const a = await aet(
      [
        HAUS,
        'Blóðberg;Thymus praecox;Brúðberg;Varablómaætt;jurt;te, krydd;Ilmar.', // breytt: önnur heiti, nytjar, lýsing
        'Vallhumall;Achillea millefolium;;Körfublómaætt;;Hefðbundin notkun;', // ný
        ';Engin heiti;;;;;', // hafnað: heiti vantar
        'Furðujurt;;;;;galdrar;', // hafnað: óþekktar nytjar
        'Lerkisveppur;;;;dýr;;', // hafnað: ríki
        'Vallhumall;Achillea millefolium;;;;;', // hafnað: tvítekið
      ].join('\n'),
    )
    expect(a.nyjar.map((n) => n.gildi.heiti)).toEqual(['Vallhumall'])
    expect(a.nyjar[0].gildi.nytjar).toEqual(['laekningar'])
    expect(a.breyttar).toHaveLength(1)
    expect(a.breyttar[0].breytingar.map((b) => b.dalkur).sort()).toEqual(['nytjar', 'onnur_heiti', 'stutt_lysing'])
    expect(a.hafnadar.map((h) => [h.lina, h.astaeda.tegund])).toEqual([
      [4, 'heitiVantar'],
      [5, 'othekktarNytjar'],
      [6, 'ogiltRiki'],
      [7, 'tvitekid'],
    ])
  })

  it('parar eftir latnesku heiti þótt íslenska heitið sé annað, og tómir reitir breyta engu', async () => {
    const a = await aet('Heiti,Latneskt heiti,Ætt\nBlóðberg villt,THYMUS  PRAECOX,\n')
    expect(a.nyjar).toHaveLength(0)
    expect(a.breyttar[0].id).toBe(900)
    // Parað þótt stafsetning latneska heitisins sé önnur; ritháttur skrárinnar er þá breyting.
    expect(a.breyttar[0].breytingar).toEqual([
      { dalkur: 'heiti', gamalt: 'Blóðberg', nytt: 'Blóðberg villt' },
      { dalkur: 'latneskt_heiti', gamalt: 'Thymus praecox', nytt: 'THYMUS PRAECOX' },
    ])
  })

  it('óbreytt röð er talin en ekki vistuð; óþekktir dálkar eru hunsaðir', async () => {
    const a = await aet('Heiti;Latneskt heiti;Litur\nBlóðberg;Thymus praecox;rauður\n')
    expect(a.obreyttar).toBe(1)
    expect(a.hunsadirDalkar).toEqual(['Litur'])
  })

  it('skilar villu fyrir tóma skrá og skrá án heitisdálks', async () => {
    expect(await aetlun(env.DB, '')).toEqual({ villa: 'tomt' })
    expect(await aetlun(env.DB, 'Heiti\n')).toEqual({ villa: 'tomt' })
    expect(await aetlun(env.DB, 'Nafn á latínu;Ætt\nx;y')).toEqual({ villa: 'heitiDalkVantar' })
  })

  it('vistar nýjar sem drög og uppfærir breyttar, með nytjum og leit', async () => {
    const a = await aet([HAUS, 'Blóðberg;Thymus praecox;Brúðberg;;;te, krydd;', 'Lerkisveppur;Suillus grevillei;;;sveppur;matur;Vex með lerki.'].join('\n'))
    expect(await framkvaema(env.DB, a)).toEqual({ nyjar: 1, breyttar: 1 })
    const ny = await env.DB.prepare("SELECT * FROM tegundir WHERE slug = 'lerkisveppur'").first<Record<string, unknown>>()
    expect(ny).toMatchObject({ heiti: 'Lerkisveppur', riki: 'sveppur', stada: 'drog', sida: 0, stutt_lysing: 'Vex með lerki.', leit: 'lerkisveppur suillus grevillei' })
    const nytjar = await env.DB.prepare('SELECT nytjar FROM nytjar WHERE tegund_id = ? ORDER BY nytjar').bind(ny!.id).all<{ nytjar: string }>()
    expect(nytjar.results.map((r) => r.nytjar)).toEqual(['matur'])
    const b = await env.DB.prepare('SELECT onnur_heiti, aett, leit, stada FROM tegundir WHERE id = 900').first()
    expect(b).toEqual({ onnur_heiti: 'Brúðberg', aett: 'Varablómaætt', leit: 'blodberg thymus praecox brudberg', stada: 'birt' })
    const bn = await env.DB.prepare('SELECT nytjar FROM nytjar WHERE tegund_id = 900 ORDER BY nytjar').all<{ nytjar: string }>()
    expect(bn.results.map((r) => r.nytjar)).toEqual(['krydd', 'te'])
    // Sama skrá aftur: allt óbreytt.
    const aftur = await aet([HAUS, 'Blóðberg;Thymus praecox;Brúðberg;;;te, krydd;', 'Lerkisveppur;Suillus grevillei;;;sveppur;matur;Vex með lerki.'].join('\n'))
    expect([aftur.nyjar.length, aftur.breyttar.length, aftur.obreyttar]).toEqual([0, 0, 2])
  })
})
