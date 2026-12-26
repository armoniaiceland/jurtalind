// Vikulegt afrit af D1 í R2 (SPEC.md, kafli 8).
// Allar töflur eru lesnar í heilu lagi og vistaðar sem gzip-þjappað JSON undir
// `afrit/YYYY-MM-DD.json.gz`. Síðustu GEYMA afrit eru geymd, eldri eytt.
// `bokasidur` er sleppt: texti gömlu bókanna er í git (data/baekur/) og fluttur inn þaðan.
// Endurheimt: `node scripts/endurheimta-afrit.mjs <skrá> --local | --remote`.

export const AFRIT_FORSKEYTI = 'afrit/'
export const GEYMA = 12
const SLEPPA = new Set(['bokasidur', 'd1_migrations', 'innsendingatakmork'])
const SIDA = 500

export type Afrit = {
  utgafa: 1
  tekid: string
  toflur: Record<string, { dalkar: string[]; radir: unknown[][] }>
}

async function toflur(db: D1Database): Promise<string[]> {
  const { results } = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name")
    .all<{ name: string }>()
  return results.map((r) => r.name).filter((n) => !SLEPPA.has(n))
}

/** Les allar töflur, SIDA raðir í einu eftir rowid svo stórar töflur sprengi ekki svarstærð D1. */
export async function lesaAfrit(db: D1Database, tekid = new Date()): Promise<Afrit> {
  const afrit: Afrit = { utgafa: 1, tekid: tekid.toISOString(), toflur: {} }
  for (const tafla of await toflur(db)) {
    const nafn = `"${tafla.replace(/"/g, '""')}"`
    const { results: dalkaradir } = await db.prepare(`PRAGMA table_info(${nafn})`).all<{ name: string }>()
    const dalkar = dalkaradir.map((d) => d.name)
    const radir: unknown[][] = []
    let sidasta = Number.MIN_SAFE_INTEGER
    for (;;) {
      // Fyrsti dálkurinn er rowid, til að vita hvar næsta síða byrjar.
      const sida = await db
        .prepare(`SELECT rowid, * FROM ${nafn} WHERE rowid > ? ORDER BY rowid LIMIT ${SIDA}`)
        .bind(sidasta)
        .raw<unknown[]>()
      for (const r of sida) radir.push(r.slice(1))
      if (sida.length < SIDA) break
      sidasta = sida[sida.length - 1][0] as number
    }
    afrit.toflur[tafla] = { dalkar, radir }
  }
  return afrit
}

async function gzip(texti: string): Promise<ArrayBuffer> {
  return new Response(new Blob([texti]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
}

/** Tekur afrit, vistar það í R2 og eyðir eldri afritum umfram GEYMA. Skilar lykli afritsins. */
export async function takaAfrit(db: D1Database, r2: R2Bucket, nu = new Date()): Promise<string> {
  const afrit = await lesaAfrit(db, nu)
  const lykill = `${AFRIT_FORSKEYTI}${nu.toISOString().slice(0, 10)}.json.gz`
  await r2.put(lykill, await gzip(JSON.stringify(afrit)), {
    httpMetadata: { contentType: 'application/gzip' },
    customMetadata: { toflur: String(Object.keys(afrit.toflur).length) },
  })
  const oll: string[] = []
  let cursor: string | undefined
  do {
    const listi = await r2.list({ prefix: AFRIT_FORSKEYTI, cursor })
    oll.push(...listi.objects.map((o) => o.key))
    cursor = listi.truncated ? listi.cursor : undefined
  } while (cursor)
  const eyda = oll.sort().slice(0, Math.max(0, oll.length - GEYMA))
  if (eyda.length) await r2.delete(eyda)
  return lykill
}
