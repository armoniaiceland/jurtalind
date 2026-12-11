// Sprettigluggi mánaðarpóstsins (SPEC.md 6m). Opnast einu sinni, eftir 25 sekúndur eða þegar
// lesandinn er kominn hálfa leið niður síðuna. Lokun er munuð í 60 daga og skráning að eilífu
// (í localStorage á tæki lesandans, ekki vafrakaka). Án JavaScript opnast hann aldrei.
;(() => {
  const g = document.getElementById('postlistagluggi')
  if (!g || typeof g.showModal !== 'function') return
  const LYKILL = 'jurtalind-postlisti'
  let geymt = null
  try {
    geymt = JSON.parse(localStorage.getItem(LYKILL) || 'null')
  } catch {}
  if (geymt && (geymt.skrad || Date.now() - geymt.lokad < 60 * 86400000)) return
  const muna = (o) => {
    try {
      localStorage.setItem(LYKILL, JSON.stringify(o))
    } catch {}
  }
  let opnad = false
  const opna = () => {
    if (opnad || document.querySelector('dialog[open]')) return
    opnad = true
    removeEventListener('scroll', aSkrun)
    g.showModal()
  }
  const aSkrun = () => {
    const h = document.documentElement
    if (h.scrollTop > (h.scrollHeight - h.clientHeight) * 0.5) opna()
  }
  setTimeout(opna, 25000)
  addEventListener('scroll', aSkrun, { passive: true })
  g.addEventListener('close', () => muna({ lokad: Date.now() }))
  g.addEventListener('click', (e) => {
    if (e.target === g) g.close()
  })
  g.querySelector('.postlistaform').addEventListener('submit', () => muna({ skrad: true }))
})()
