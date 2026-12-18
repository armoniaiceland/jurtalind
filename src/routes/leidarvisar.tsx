// Leiðarvísar fyrir leitarvélar og lesendur (SPEC.md 6j): /grasalaeknir um grasalækningar og
// tíma hjá Guðnýju Láru, og /nytjajurtir þar sem nytjajurtirnar eru flokkaðar eftir notkun.
// Báðar síðurnar eru líka á ensku undir /en.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { enska, vefur } from '../i18n'
import { thyda } from '../lib/thydingar'
import { textiUrMd, VEFUR } from '../lib/seo'
import { saekjaTexta } from '../lib/vefur'
import { Md, MyndTag, Rammi } from '../views/vefur'
import { myndirEftirId } from './public'

export const leidarvisar = new Hono<AppEnv>()

leidarvisar.get('/grasalaeknir', async (c) => {
  const T = vefur.grasalaeknir
  const t = await saekjaTexta(c.env.DB)
  return c.html(
    <Rammi
      t={t}
      titill={T.titill}
      lysing={T.lysing}
      virk="boka"
      mynd="/myndir/gudny-lara.webp"
      gogn={[
        {
          '@type': 'FAQPage',
          mainEntity: T.spurt.map((x) => ({ '@type': 'Question', name: x.s, acceptedAnswer: { '@type': 'Answer', text: x.svar } })),
        },
        {
          '@type': 'Person',
          name: 'Guðný Lára Gunnarsdóttir',
          jobTitle: enska() ? 'Herbalist' : 'Grasalæknir',
          description: textiUrMd(T.inngangur, 300),
          image: `${VEFUR}/myndir/gudny-lara.webp`,
          url: `${VEFUR}${enska() ? '/en' : ''}/grasalaeknir`,
          knowsAbout: enska() ? ['Herbal medicine', 'Icelandic medicinal plants', 'Herbal tea'] : ['Grasalækningar', 'Íslenskar lækningajurtir', 'Jurtate', 'Nytjajurtir'],
          worksFor: { '@type': 'Organization', name: 'Armonia', url: 'https://armonia.is' },
        },
      ]}
      deila
    >
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{T.inngangur}</p>
        </div>
      </section>
      <section class="flotur">
        <div class="innri">
          <Md texti={T.meginmal} />
          <p>
            <a class="takki" href="/boka">{T.boka}</a>
          </p>
          <div class="meginmal">
            <h2>{T.spurtTitill}</h2>
            {T.spurt.map((x) => (
              <>
                <h3>{x.s}</h3>
                <p>{x.svar}</p>
              </>
            ))}
          </div>
        </div>
      </section>
    </Rammi>,
  )
})

type Jurt = { id: number; slug: string; heiti: string; latneskt_heiti: string | null; forsidumynd_id: number | null }

leidarvisar.get('/nytjajurtir', async (c) => {
  const T = vefur.nytjajurtir
  const db = c.env.DB
  const allir = [...new Set(T.flokkar.flatMap((f) => [...f.slugs]))]
  const [t, r] = await Promise.all([
    saekjaTexta(db),
    db
      .prepare(`SELECT id, slug, heiti, latneskt_heiti, forsidumynd_id FROM tegundir WHERE stada = 'birt' AND slug IN (${allir.map(() => '?').join(',')})`)
      .bind(...allir)
      .all<Jurt>(),
  ])
  const eftirSlug = new Map(thyda(r.results).map((x) => [x.slug, x]))
  const myndir = await myndirEftirId(db, r.results.map((x) => x.forsidumynd_id))
  return c.html(
    <Rammi t={t} titill={T.titill} lysing={T.lysing} virk="jurtir" deila>
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{T.inngangur}</p>
          <nav class="vidmot nytja-efnisyfirlit" aria-label={T.titill}>
            {T.flokkar.map((f) => (
              <a class="tengill" href={`#${f.lykill}`}>{f.titill}</a>
            ))}
          </nav>
        </div>
      </section>
      {T.flokkar.map((f) => {
        const jurtir = f.slugs.map((s) => eftirSlug.get(s)).filter((x): x is Jurt => !!x)
        if (jurtir.length === 0) return null
        return (
          <section class="flotur nytjaflokkur" id={f.lykill}>
            <div class="innri">
              <h2>{f.titill}</h2>
              <Md texti={f.texti} />
              <ul class="nytjagrind">
                {jurtir.map((j) => (
                  <li>
                    <a href={`/jurtir/${j.slug}`}>
                      <div class="smamynd">
                        <MyndTag mynd={myndir.get(j.forsidumynd_id ?? -1)} litil />
                      </div>
                      <span class="heiti">{j.heiti}</span>
                      {j.latneskt_heiti && <span class="latina aukatexti smatt">{j.latneskt_heiti}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )
      })}
    </Rammi>,
  )
})
