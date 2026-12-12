// randomUUID needs a secure context. Use the same browser source of randomness
// for local IDs when previewing over a LAN without HTTPS.
export function localId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}
