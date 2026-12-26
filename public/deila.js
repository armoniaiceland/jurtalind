// Sýnir „Deila…“ hnappinn þar sem vafrinn styður Web Share API (aðallega símar),
// og „Prenta“ hnappinn (án JavaScript prentar fólk úr valmynd vafrans).
if (!window.jurtalindDeila) {
  window.jurtalindDeila = true
  if (navigator.share) {
    for (const b of document.querySelectorAll('[data-deila]')) {
      b.closest('[data-deila-li]').hidden = false
      b.addEventListener('click', () => navigator.share({ title: b.dataset.titill, url: b.dataset.slod }).catch(() => {}))
    }
  }
  for (const b of document.querySelectorAll('[data-prenta]')) {
    b.closest('[data-prenta-li]').hidden = false
    b.addEventListener('click', () => window.print())
  }
}
