import { ALPHABET, toLetters } from "./text.ts";

const MAX_MODULUS = 10_000_000;

export type Keys = { p: number; q: number; n: number; phi: number; d: number };

function checkModulus(n: number) {
  if (n <= 25) throw new Error("n doit dépasser 25, sinon deux lettres donnent le même nombre.");
  if (n > MAX_MODULUS) throw new Error("n est trop grand pour ce RSA jouet (10 millions maximum).");
}

// on réduit modulo n à chaque étape, en élevant au carré pour aller plus vite
export function modPow(base: number, exponent: number, n: number) {
  let result = 1;
  let factor = base % n;
  for (let rest = exponent; rest > 0; rest = Math.floor(rest / 2)) {
    if (rest % 2 === 1) result = (result * factor) % n;
    factor = (factor * factor) % n;
  }
  return result;
}

// inutile de chercher un diviseur au-delà de la racine de n
function smallestDivisor(n: number) {
  for (let divisor = 2; divisor * divisor <= n; divisor++) {
    if (n % divisor === 0) return divisor;
  }
  return n;
}

function isPrime(n: number) {
  return n >= 2 && smallestDivisor(n) === n;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// on ajoute e jusqu'à avoir (e × d) mod φ = 1
function findPrivateExponent(e: number, phi: number) {
  if (e < 2 || gcd(e, phi) !== 1) {
    throw new Error(`e = ${e} ne convient pas : il doit être premier avec φ = ${phi}.`);
  }
  let d = 1;
  for (let rest = e % phi; rest !== 1; rest = (rest + e) % phi) d++;
  return d;
}

export function makeKeys(p: number, q: number, e: number): Keys {
  const n = p * q;
  checkModulus(n);
  if (!isPrime(p) || !isPrime(q)) throw new Error("p et q doivent être des nombres premiers.");
  if (p === q) throw new Error("p et q doivent être différents.");
  const phi = (p - 1) * (q - 1);
  return { p, q, n, phi, d: findPrivateExponent(e, phi) };
}

export function crackKeys(n: number, e: number) {
  checkModulus(n);
  const p = smallestDivisor(n);
  if (p === n) throw new Error("n est premier : il ne peut pas s'écrire p × q.");
  if (!isPrime(n / p) || p * p === n) {
    throw new Error("n n'est pas le produit de deux nombres premiers différents.");
  }
  return makeKeys(p, n / p, e);
}

export function applyKey(numbers: number[], exponent: number, n: number) {
  checkModulus(n);
  const tooBig = numbers.find((m) => m >= n);
  if (tooBig !== undefined) throw new Error(`${tooBig} est trop grand : il faut moins que n = ${n}.`);
  return numbers.map((m) => modPow(m, exponent, n));
}

export function parseNumbers(text: string) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error("Écrivez des nombres séparés par des espaces.");
  }
  return parts.map(Number);
}

export function encodeMessage(message: string) {
  if (/^[\d\s,]+$/.test(message)) return parseNumbers(message);
  return [...toLetters(message)].map((letter) => ALPHABET.indexOf(letter));
}

export function numbersToWord(numbers: number[]) {
  return numbers.map((m) => ALPHABET[m] ?? "?").join("");
}
