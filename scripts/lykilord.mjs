// Býr til hash fyrir ADMIN_LYKILORD_HASH. Notkun: npm run lykilord -- "lykilorðið"
// Sama snið og src/lib/lykilord.ts (pbkdf2$ítranir$salt$hash).
const lykilord = process.argv[2]
if (!lykilord || lykilord.length < 12) {
  console.error('Notkun: npm run lykilord -- "lykilorð, að minnsta kosti 12 stafir"')
  process.exit(1)
}
const b64url = (u8) => Buffer.from(u8).toString('base64url')
const itranir = 100_000
const salt = crypto.getRandomValues(new Uint8Array(16))
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(lykilord), 'PBKDF2', false, ['deriveBits'])
const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: itranir }, key, 256)
console.log(`pbkdf2$${itranir}$${b64url(salt)}$${b64url(new Uint8Array(bits))}`)
