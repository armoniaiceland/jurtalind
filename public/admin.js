// Admin: myndminnkun og upphleðsla, forskoðun á vali og staðfesting á eyðingu.
// Formin virka án þessa skrifta (nema upphleðsla nýrra mynda).
'use strict'

const LENGST = 2000
const LITIL = 600
const GAEDI = 0.82

async function lesaMynd(skra) {
  // imageOrientation: 'from-image' snýr myndinni rétt eftir EXIF. EXIF-gögnum (þ.m.t. GPS) er hent.
  return createImageBitmap(skra, { imageOrientation: 'from-image' })
}

async function teikna(bmp, lengst) {
  const k = Math.min(1, lengst / Math.max(bmp.width, bmp.height))
  const b = Math.round(bmp.width * k)
  const h = Math.round(bmp.height * k)
  const canvas = document.createElement('canvas')
  canvas.width = b
  canvas.height = h
  canvas.getContext('2d').drawImage(bmp, 0, 0, b, h)
  // Safari kann ekki að búa til WebP úr canvas og skilar þá PNG: notum JPEG í staðinn.
  let blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', GAEDI))
  if (!blob || blob.type !== 'image/webp') blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
  return { blob, b, h }
}

function setjaUpp(reitur) {
  const val = reitur.querySelector('[data-myndaval]')
  const forskodun = reitur.querySelector('[data-forskodun]')
  const upp = reitur.querySelector('[data-upphledsla]')
  const altInn = reitur.querySelector('[data-alt]')
  const skraInn = reitur.querySelector('[data-skra]')
  const stada = reitur.querySelector('[data-stada]')
  // Textarnir koma frá þjóninum (src/i18n/is.ts) í data-t-* eigindum.
  const T = {
    altFyrst: reitur.dataset.tAltfyrst,
    minnka: reitur.dataset.tMinnka,
    hleda: reitur.dataset.tHleda,
    tilbuin: reitur.dataset.tTilbuin,
    villa: reitur.dataset.tVilla,
  }
  if (upp) upp.hidden = false

  const syna = () => {
    const opt = val && val.selectedOptions[0]
    const slod = opt && opt.dataset.slod
    if (!forskodun) return
    if (slod) {
      forskodun.src = slod
      forskodun.hidden = false
    } else {
      forskodun.hidden = true
      forskodun.removeAttribute('src')
    }
  }
  if (val) val.addEventListener('change', syna)

  if (!skraInn) return
  skraInn.addEventListener('change', async () => {
    const skra = skraInn.files && skraInn.files[0]
    if (!skra) return
    const alt = altInn.value.trim()
    if (!alt) {
      stada.textContent = T.altFyrst
      skraInn.value = ''
      altInn.focus()
      return
    }
    try {
      stada.textContent = T.minnka
      const bmp = await lesaMynd(skra)
      const full = await teikna(bmp, LENGST)
      const litil = await teikna(bmp, LITIL)
      bmp.close && bmp.close()
      stada.textContent = T.hleda
      const fd = new FormData()
      const ending = full.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('full', full.blob, `mynd.${ending}`)
      fd.append('litil', litil.blob, `litil.${ending}`)
      fd.append('alt', alt)
      fd.append('breidd', String(full.b))
      fd.append('haed', String(full.h))
      const svar = await fetch('/api/myndir', { method: 'POST', body: fd, credentials: 'same-origin' })
      if (!svar.ok) throw new Error(String(svar.status))
      const m = await svar.json()
      if (val) {
        const opt = document.createElement('option')
        opt.value = String(m.id)
        opt.textContent = `#${m.id} ${m.alt}`
        opt.dataset.slod = m.litil
        val.insertBefore(opt, val.options[1] || null)
        val.value = String(m.id)
      }
      if (forskodun) {
        forskodun.src = m.litil
        forskodun.hidden = false
      }
      stada.textContent = T.tilbuin
      skraInn.value = ''
      altInn.value = ''
      // Á myndasafnssíðunni er enginn listi til að velja úr: endurhlöðum til að sýna myndina.
      if (!val) location.reload()
    } catch (e) {
      console.error(e)
      stada.textContent = T.villa
    }
  })
}

document.querySelectorAll('[data-myndreitur]').forEach(setjaUpp)

document.querySelectorAll('form[data-stadfesta]').forEach((f) => {
  f.addEventListener('submit', (e) => {
    if (!confirm(f.dataset.stadfesta)) e.preventDefault()
  })
})
