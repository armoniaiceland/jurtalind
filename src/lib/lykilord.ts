// Lykilorð og innskráningarkaka. Aðeins WebCrypto, engir aukapakkar.
//
// Hash-snið: pbkdf2$<ítranir>$<salt, base64url>$<hash, base64url> (SHA-256, 32 bæti).
// Workers leyfa að hámarki 100.000 ítranir í PBKDF2.

const textEnc = new TextEncoder()

export function b64url(bytes: ArrayBuffer | Uint8Array): string {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let s = ''
  for (const b of u8) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function fromB64url(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  const out = new Uint8Array(b.length)
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i)
  return out
}

/** Samanburður sem tekur jafn langan tíma óháð því hvar strengirnir eru ólíkir. */
export function jafnt(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]
  return d === 0
}

async function pbkdf2(lykilord: string, salt: Uint8Array, itranir: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', textEnc.encode(lykilord), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: itranir }, key, 256)
  return new Uint8Array(bits)
}

export async function hashLykilord(lykilord: string, itranir = 100_000): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2$${itranir}$${b64url(salt)}$${b64url(await pbkdf2(lykilord, salt, itranir))}`
}

export async function stadfestaLykilord(lykilord: string, geymt: string | undefined): Promise<boolean> {
  if (!geymt) return false
  const [snid, itr, salt, hash] = geymt.split('$')
  const itranir = Number(itr)
  if (snid !== 'pbkdf2' || !Number.isInteger(itranir) || itranir < 10_000 || itranir > 100_000 || !salt || !hash) return false
  return jafnt(await pbkdf2(lykilord, fromB64url(salt), itranir), fromB64url(hash))
}

// --- Innskráningarkaka -------------------------------------------------------
// Gildi: <rennur út, unix-sek>.<HMAC-SHA256>. HMAC er reiknað yfir gildistímann og
// lykilorðs-hashið, svo þegar lykilorði er breytt falla allar eldri kökur úr gildi.

async function hmac(lykill: string, gogn: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', textEnc.encode(lykill), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, textEnc.encode(gogn)))
}

export async function buaTilSetu(lykill: string, lykilordHash: string, rennurUt: number): Promise<string> {
  return `${rennurUt}.${b64url(await hmac(lykill, `jurtalind-admin|${rennurUt}|${lykilordHash}`))}`
}

export async function stadfestaSetu(
  gildi: string | undefined,
  lykill: string | undefined,
  lykilordHash: string | undefined,
  nuna = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!gildi || !lykill || !lykilordHash) return false
  const [exp, sig] = gildi.split('.')
  const rennurUt = Number(exp)
  if (!Number.isInteger(rennurUt) || rennurUt <= nuna || !sig) return false
  let undirskrift: Uint8Array
  try {
    undirskrift = fromB64url(sig)
  } catch {
    return false
  }
  return jafnt(await hmac(lykill, `jurtalind-admin|${rennurUt}|${lykilordHash}`), undirskrift)
}
