// Cifrado de extremo a extremo con la Web Crypto API del propio navegador.
// · Tu frase de cifrado se convierte en una clave con PBKDF2 (310.000 iteraciones, SHA-256).
// · Los datos se cifran con AES-GCM de 256 bits antes de salir del móvil.
// · Ni Google ni nadie más puede leerlos sin tu frase. Si la olvidas, no se pueden recuperar.
const te = new TextEncoder(), td = new TextDecoder();

function toB64(buf) {
  const bytes = new Uint8Array(buf); let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export const newSalt = () => toB64(crypto.getRandomValues(new Uint8Array(16)));

export async function deriveKey(pass, saltB64) {
  const base = await crypto.subtle.importKey('raw', te.encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromB64(saltB64), iterations: 310000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}
export const exportKey = async key => toB64(await crypto.subtle.exportKey('raw', key));
export const importKey = raw => crypto.subtle.importKey('raw', fromB64(raw), 'AES-GCM', true, ['encrypt', 'decrypt']);

// Comprimir antes de cifrar (los datos ocupan mucho menos), si el navegador lo permite
async function zip(bytes) {
  if (!window.CompressionStream) return { bytes, zip: false };
  const out = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  return { bytes: new Uint8Array(out), zip: true };
}
async function unzip(bytes) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

export async function encryptJSON(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const z = await zip(te.encode(JSON.stringify(obj)));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, z.bytes);
  return { iv: toB64(iv), data: toB64(ct), zip: z.zip };
}
export async function decryptJSON(key, { iv, data, zip: zipped }) {
  let pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) }, key, fromB64(data)));
  if (zipped) pt = await unzip(pt);
  return JSON.parse(td.decode(pt));
}
