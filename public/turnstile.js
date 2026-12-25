// Ruslvörnin (Turnstile) er sótt fyrst þegar lesandi byrjar á formi, ekki við hverja
// síðuhleðslu: hún er um 330 KB. Ef sent er áður en hún er tilbúin bíður formið eftir henni.
if (!window.jurtalindTurnstile) {
  window.jurtalindTurnstile = true
  let hladid = false
  const hlada = () => {
    if (hladid) return
    hladid = true
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
    s.async = true
    document.head.append(s)
  }
  for (const reitur of document.querySelectorAll('.cf-turnstile')) {
    const form = reitur.closest('form')
    if (!form) continue
    form.addEventListener('focusin', hlada, { once: true })
    form.addEventListener('pointerdown', hlada, { once: true })
    form.addEventListener('submit', (e) => {
      const svar = form.querySelector('[name="cf-turnstile-response"]')
      if (svar && svar.value) return
      e.preventDefault()
      hlada()
      const bida = setInterval(() => {
        const s = form.querySelector('[name="cf-turnstile-response"]')
        if (s && s.value) {
          clearInterval(bida)
          form.requestSubmit()
        }
      }, 300)
      setTimeout(() => clearInterval(bida), 20000)
    })
  }
}
