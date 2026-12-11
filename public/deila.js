// Sýnir „Deila…“ hnappinn þar sem vafrinn styður Web Share API (aðallega símar).
if (navigator.share) {
  for (const b of document.querySelectorAll('[data-deila]')) {
    b.closest('[data-deila-li]').hidden = false
    b.addEventListener('click', () => navigator.share({ title: b.dataset.titill, url: b.dataset.slod }).catch(() => {}))
  }
}
