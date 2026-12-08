// Upplýsingasíður (SPEC.md, verk 15): /s og /s/:slug. Grasakonan skrifar þær í admin.

import { Hono } from 'hono'
import type { AppEnv } from '../env'
import { vefur } from '../i18n/is'
import { saekjaTexta } from '../lib/vefur'
import { Md, Rammi } from '../views/vefur'

export const sidur = new Hono<AppEnv>()

/** Slóðir birtra upplýsingasíðna, svo aðrar síður vísi aðeins á þær sem eru til. */
export async function birtarSidur(db: D1Database): Promise<Set<string>> {
  const { results } = await db.prepare("SELECT slug FROM sidur WHERE stada = 'birt'").all<{ slug: string }>()
  return new Set(results.map((r) => r.slug))
}

sidur.get('/s', async (c) => {
  const db = c.env.DB
  const [t, r] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT slug, titill FROM sidur WHERE stada = 'birt' ORDER BY rod, titill").all<{ slug: string; titill: string }>(),
  ])
  return c.html(
    <Rammi t={t} titill={vefur.sidur.gottAdVita} breyta="/admin/sidur">
      <section class="efnishaus">
        <div class="innri">
          <h1>{vefur.sidur.gottAdVita}</h1>
          <p class="inngangur">{vefur.upplysingar.inngangur}</p>
        </div>
      </section>
      <section class="flotur">
        <div class="innri">
          {r.results.length ? (
            <ul class="listi">
              {r.results.map((s) => (
                <li>
                  <a class="rod" href={`/s/${s.slug}`}>
                    <h3>{s.titill}</h3>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p class="aukatexti">{vefur.ekkertEnn}</p>
          )}
        </div>
      </section>
    </Rammi>,
  )
})

sidur.get('/s/:slug', async (c) => {
  const db = c.env.DB
  const [t, s] = await Promise.all([
    saekjaTexta(db),
    db.prepare("SELECT id, titill, meginmal_md FROM sidur WHERE slug = ? AND stada = 'birt'").bind(c.req.param('slug')).first<{ id: number; titill: string; meginmal_md: string | null }>(),
  ])
  if (!s) return c.notFound()
  return c.html(
    <Rammi t={t} titill={s.titill} breyta={`/admin/sidur/${s.id}`}>
      <article>
        <header class="efnishaus">
          <div class="innri">
            <p class="midi">
              <a class="tengill" href="/s">{vefur.sidur.gottAdVita}</a>
            </p>
            <h1>{s.titill}</h1>
          </div>
        </header>
        <div class="flotur">
          <div class="innri">
            <Md texti={s.meginmal_md} />
          </div>
        </div>
      </article>
    </Rammi>,
  )
})
