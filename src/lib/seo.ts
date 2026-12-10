// Leitarvélar og deilingar (SPEC.md, kafli 6j): kanónísk slóð, Open Graph, skipulögð gögn
// (schema.org JSON-LD) og sitemap.xml. Vefurinn er alltaf á https://jurtalind.is.

export const VEFUR = 'https://jurtalind.is'
export const SJALFGEFIN_MYND = '/myndir/gras-poster.jpg'

/** Fyrirspurnarbreytur sem skipta máli fyrir efni síðunnar; öðrum er sleppt í kanónískri slóð. */
const HALDA = ['flokkur', 'gerd']

export function kanoniskSlod(url: string): string {
  const u = new URL(url)
  const q = new URLSearchParams()
  for (const k of HALDA) {
    const v = u.searchParams.get(k)
    if (v) q.set(k, v)
  }
  const qs = q.toString()
  return `${VEFUR}${u.pathname}${qs ? `?${qs}` : ''}`
}

/** Leitarniðurstöður og síður án eigin efnis eiga ekki heima í leitarvélum. */
export function aEkkiAdSkra(url: string): boolean {
  const u = new URL(url)
  if (u.searchParams.get('q')) return true
  return /^\/(leit|eyda\/|boka\/takk|grasavis\/lestur\/|innsending\/reitur)/.test(u.pathname)
}

export const algild = (slod: string) => (/^https?:\/\//.test(slod) ? slod : `${VEFUR}${slod.startsWith('/') ? '' : '/'}${slod}`)

/** Hreinn texti úr Markdown, styttur á orðamörkum (fyrir lýsingar og útdrætti). */
export function textiUrMd(md: string | null | undefined, hamark = 160): string | undefined {
  if (!md) return undefined
  const t = md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/[*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!t) return undefined
  if (t.length <= hamark) return t
  const s = t.slice(0, hamark - 1)
  return `${s.slice(0, Math.max(s.lastIndexOf(' '), hamark * 0.6))}…`
}

/** Línur í lista (hráefni) úr Markdown. */
export const linurUrMd = (md: string | null | undefined) =>
  (md ?? '')
    .split('\n')
    .map((l) => l.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '').trim())
    .filter((l) => l && !l.startsWith('#'))

/** JSON í <script>: engin `</` eða `<!--` sem gætu lokað taginu. */
export const jsonISkriftu = (gogn: unknown) => JSON.stringify(gogn).replace(/</g, '\\u003c')

export type Sitemapfaersla = { slod: string; breytt?: string | null }

export function sitemapXml(faerslur: Sitemapfaersla[]): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const rows = faerslur.map((f) => `  <url><loc>${esc(algild(f.slod))}</loc>${f.breytt ? `<lastmod>${esc(f.breytt.slice(0, 10))}</lastmod>` : ''}</url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
}
