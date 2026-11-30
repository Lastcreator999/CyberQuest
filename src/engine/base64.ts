/**
 * Codificación Base64 propia (UTF-8), para no depender de atob/btoa,
 * que no existen en todos los motores de JavaScript.
 */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function utf8Bytes(texto: string): number[] {
  const out: number[] = [];
  for (const ch of texto) {
    let c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

function fromUtf8(bytes: number[]): string {
  let s = '';
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i++];
    if (b < 0x80) s += String.fromCodePoint(b);
    else if (b < 0xe0) s += String.fromCodePoint(((b & 31) << 6) | (bytes[i++] & 63));
    else if (b < 0xf0) s += String.fromCodePoint(((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
    else
      s += String.fromCodePoint(
        ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63),
      );
  }
  return s;
}

export function b64encode(texto: string): string {
  const b = utf8Bytes(texto);
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += ABC[(n >> 18) & 63] + ABC[(n >> 12) & 63];
    out += i + 1 < b.length ? ABC[(n >> 6) & 63] : '=';
    out += i + 2 < b.length ? ABC[n & 63] : '=';
  }
  return out;
}

/** Devuelve null si el texto no es Base64 válido. */
export function b64decode(texto: string): string | null {
  const limpio = texto.trim().replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(limpio) || limpio.length % 4 === 1) return null;
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of limpio.replace(/=+$/, '')) {
    buffer = (buffer << 6) | ABC.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  try {
    return fromUtf8(bytes);
  } catch {
    return null;
  }
}
