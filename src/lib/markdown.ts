// Markdown Guðnýjar (SPEC.md, kafli 7): hrátt HTML óvirkt, tenglar aðeins https:, mailto:
// og innri slóðir, myndir aðeins af /m/. Allt annað er birt sem venjulegur texti.
// Notendatexti (innsendingar, spjall) fer ALDREI hingað.

import { Marked, type Tokens } from 'marked'

export function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function leyfdSlod(href: string): boolean {
  return /^https:\/\//i.test(href) || /^mailto:/i.test(href) || (/^\/(?!\/)/.test(href) && !href.includes('\\'))
}

// Skáletraður bókatitill (*Grasnytjar*, *The Armonia Method: A Guide…*) verður tengill á
// bókasíðuna á vefnum, nema hann sé þegar inni í tengli. Sjá src/lib/baekur.ts.
const BOKATITLAR: [string, string][] = [
  ['Grasnytjar', 'grasnytjar'],
  ['Íslenzk grasafræði', 'islenzk-grasafraedi'],
  ['Um íslenzkar drykkurtir', 'um-islenzkar-drykkurtir'],
  ['Flóra Íslands', 'flora-islands'],
  ['Bygging og líf plantna', 'bygging-og-lif-plantna'],
  ['Rætur þekkingar', 'raetur-thekkingar'],
  ['The Armonia Method', 'the-armonia-method'],
]

function bokaslod(texti: string): string | null {
  const t = texti.trim()
  for (const [titill, slug] of BOKATITLAR) if (t === titill || t.startsWith(titill + ':')) return `/baekur/${slug}`
  return null
}

type Tok = Tokens.Generic & { iTengli?: boolean }

function merkjaITengli(tokens: Tok[] | undefined) {
  for (const t of tokens ?? []) {
    t.iTengli = true
    merkjaITengli(t.tokens as Tok[] | undefined)
  }
}

const marked = new Marked({
  gfm: true,
  breaks: false,
  walkTokens(t) {
    const tok = t as Tok
    if (tok.type === 'link') return merkjaITengli(tok.tokens as Tok[])
    if (tok.type !== 'em' || tok.iTengli) return
    const href = bokaslod(tok.text)
    if (!href) return
    const em: Tok = { type: 'em', raw: tok.raw, text: tok.text, tokens: tok.tokens, iTengli: true }
    merkjaITengli(em.tokens as Tok[])
    Object.assign(tok, { type: 'link', href, title: null, text: tok.text, tokens: [em], iTengli: true })
  },
  renderer: {
    html(t: Tokens.HTML | Tokens.Tag) {
      return escape(t.text)
    },
    link(this: { parser: { parseInline(t: Tokens.Generic[]): string } }, t: Tokens.Link) {
      const texti = this.parser.parseInline(t.tokens)
      if (!leyfdSlod(t.href)) return texti
      const ytri = /^https:/i.test(t.href)
      const titill = t.title ? ` title="${escape(t.title)}"` : ''
      return `<a href="${escape(t.href)}"${titill}${ytri ? ' rel="noopener"' : ''}>${texti}</a>`
    },
    image(t: Tokens.Image) {
      if (!/^\/m\/[A-Za-z0-9/_.-]+$/.test(t.href)) return escape(t.text)
      return `<img src="${escape(t.href)}" alt="${escape(t.text)}" loading="lazy">`
    },
  },
})

export function md(texti: string | null | undefined): string {
  if (!texti) return ''
  return marked.parse(texti, { async: false }) as string
}
