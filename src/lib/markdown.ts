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

const marked = new Marked({
  gfm: true,
  breaks: false,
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
