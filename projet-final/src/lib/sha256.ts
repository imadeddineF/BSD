import { ALPHABET } from "./text.ts";

function firstPrimes(count: number) {
  const primes: number[] = [];
  for (let n = 2; primes.length < count; n++) {
    if (primes.every((p) => n % p !== 0)) primes.push(n);
  }
  return primes;
}

// les 32 premiers bits après la virgule
function fractionBits(value: number) {
  return Math.floor((value % 1) * 2 ** 32);
}

const PRIMES = firstPrimes(64);
const INITIAL_HASH = PRIMES.slice(0, 8).map((p) => fractionBits(Math.sqrt(p)));
const ROUND_CONSTANTS = PRIMES.map((p) => fractionBits(Math.cbrt(p)));

function rotate(word: number, bits: number) {
  return (word >>> bits) | (word << (32 - bits));
}

// message + bit 1 + zéros + longueur en bits, en blocs de 64 octets
function pad(bytes: Uint8Array) {
  const padded = new Uint8Array(Math.ceil((bytes.length + 9) / 64) * 64);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bytes.length / 2 ** 29));
  view.setUint32(padded.length - 4, bytes.length * 8);
  return view;
}

function expandBlock(view: DataView, offset: number, words: Int32Array) {
  for (let i = 0; i < 16; i++) words[i] = view.getInt32(offset + i * 4);
  for (let i = 16; i < 64; i++) {
    const x = words[i - 15];
    const y = words[i - 2];
    const s0 = rotate(x, 7) ^ rotate(x, 18) ^ (x >>> 3);
    const s1 = rotate(y, 17) ^ rotate(y, 19) ^ (y >>> 10);
    words[i] = words[i - 16] + s0 + words[i - 7] + s1;
  }
}

export function sha256(bytes: Uint8Array) {
  const view = pad(bytes);
  const hash = Int32Array.from(INITIAL_HASH);
  const words = new Int32Array(64);

  for (let offset = 0; offset < view.byteLength; offset += 64) {
    expandBlock(view, offset, words);
    let [a, b, c, d, e, f, g, h] = hash;

    for (let i = 0; i < 64; i++) {
      const s1 = rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25);
      const choice = (e & f) ^ (~e & g);
      const t1 = (h + s1 + choice + ROUND_CONSTANTS[i] + words[i]) | 0;
      const s0 = rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + majority) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }

    [a, b, c, d, e, f, g, h].forEach((word, i) => {
      hash[i] += word;
    });
  }

  return Array.from(hash, (word) => (word >>> 0).toString(16).padStart(8, "0")).join("");
}

const encoder = new TextEncoder();

export function hashText(text: string) {
  return sha256(encoder.encode(text));
}

// 26⁴ essais, avec une pause à chaque première lettre pour ne pas bloquer la page
export async function findPassword(hash: string, onProgress?: (letter: string) => void) {
  const target = hash.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(target)) {
    throw new Error("Une empreinte SHA-256 fait 64 caractères, de 0 à 9 et de a à f.");
  }
  for (const first of ALPHABET) {
    onProgress?.(first);
    await new Promise((resolve) => setTimeout(resolve));
    for (const second of ALPHABET) {
      for (const third of ALPHABET) {
        for (const fourth of ALPHABET) {
          const word = first + second + third + fourth;
          if (hashText(word) === target) return word;
        }
      }
    }
  }
  return null;
}
