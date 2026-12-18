import { describe, it, expect } from 'vitest'
import { md } from '../src/lib/markdown'

describe('bókatitlar í Markdown', () => {
  it('skáletraður bókatitill verður tengill á bókasíðuna', () => {
    expect(md('Í *The Armonia Method* er fjallað um tónheilun.')).toContain('<a href="/baekur/the-armonia-method"><em>The Armonia Method</em></a>')
    expect(md('- Guðný Lára (2026). *Rætur þekkingar: Materia medica um tíu íslenskar lækningajurtir*.')).toContain('href="/baekur/raetur-thekkingar"')
    expect(md('*Íslenzk grasafræði* kom út 1830.')).toContain('href="/baekur/islenzk-grasafraedi"')
  })
  it('tvöfaldar ekki tengla og lætur aðrar bækur vera', () => {
    const h = md('Ritgerðin [*Rætur þekkingar*](/skjol/raetur-thekkingar.pdf) og *Grasnytjar á Íslandi: Þjóðtrú og saga*.')
    expect(h).toContain('<a href="/skjol/raetur-thekkingar.pdf"><em>Rætur þekkingar</em></a>')
    expect(h).not.toContain('/baekur/raetur-thekkingar')
    expect(h).not.toContain('/baekur/grasnytjar')
    expect(md('*Achillea millefolium*')).not.toContain('<a')
  })
})
