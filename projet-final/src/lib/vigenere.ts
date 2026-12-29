import { ALPHABET, normalize, toLetters } from "./text.ts";

// fréquences des lettres en français (%), de A à Z
const FRENCH_FREQUENCIES = [
  7.64, 0.9, 3.26, 3.67, 14.72, 1.07, 0.87, 0.74, 7.53, 0.61, 0.07, 5.46, 2.97, 7.1, 5.8, 2.52,
  1.36, 6.69, 7.95, 7.24, 6.31, 1.84, 0.05, 0.43, 0.13, 0.33,
];
const MAX_KEY_LENGTH = 10;
const FRENCH_THRESHOLD = 150;

export type Attempt = { length: number; key: string; score: number };

function shiftWithKey(text: string, key: string, direction: 1 | -1) {
  const shifts = [...toLetters(key)].map((c) => ALPHABET.indexOf(c));
  if (shifts.length === 0) throw new Error("La clé doit contenir au moins une lettre.");

  let position = 0;
  return normalize(text).replace(/[A-Z]/g, (letter) => {
    const shift = shifts[position++ % shifts.length] * direction;
    return ALPHABET[(ALPHABET.indexOf(letter) + shift + 26) % 26];
  });
}

export function encrypt(text: string, key: string) {
  return shiftWithKey(text, key, 1);
}

export function decrypt(text: string, key: string) {
  return shiftWithKey(text, key, -1);
}

function countLetters(letters: string[]) {
  return [...ALPHABET].map((letter) => letters.filter((c) => c === letter).length);
}

export function findKey(text: string, length: number) {
  const letters = [...toLetters(text)];
  if (!Number.isInteger(length) || length < 1) {
    throw new Error("La longueur de la clé doit être un nombre entier positif.");
  }
  if (letters.length < length) throw new Error("Le texte est plus court que la clé.");

  return Array.from({ length }, (_, column) => {
    const counts = countLetters(letters.filter((_, i) => i % length === column));
    const mostFrequent = counts.indexOf(Math.max(...counts));
    return ALPHABET[(mostFrequent - ALPHABET.indexOf("E") + 26) % 26];
  }).join("");
}

// khi-deux : plus le score est petit, plus le texte ressemble à du français
export function frenchScore(text: string) {
  const letters = [...toLetters(text)];
  return countLetters(letters).reduce((total, count, i) => {
    const expected = (letters.length * FRENCH_FREQUENCIES[i]) / 100;
    return total + (count - expected) ** 2 / expected;
  }, 0);
}

export function findKeyLength(text: string) {
  const longest = Math.min(MAX_KEY_LENGTH, toLetters(text).length);
  if (longest < 2) throw new Error("Il faut au moins deux lettres pour chercher la clé.");

  const attempts: Attempt[] = Array.from({ length: longest - 1 }, (_, i) => {
    const key = findKey(text, i + 2);
    return { length: i + 2, key, score: frenchScore(decrypt(text, key)) };
  });
  const best =
    attempts.find(({ score }) => score < FRENCH_THRESHOLD) ??
    attempts.reduce((a, b) => (b.score < a.score ? b : a));
  return { best, attempts };
}

// à la bonne position, chiffré - clair donne la clé, qui doit se répéter
export function findKeyFromKnownText(text: string, knownText: string) {
  const toShifts = (value: string) => [...toLetters(value)].map((c) => ALPHABET.indexOf(c));
  const encrypted = toShifts(text);
  const known = toShifts(knownText);
  let best = { key: "", score: Infinity };

  for (let start = 0; start + known.length <= encrypted.length; start++) {
    const shifts = known.map((shift, i) => (encrypted[start + i] - shift + 26) % 26);
    for (let length = 2; length < known.length; length++) {
      if (shifts.some((shift, i) => shift !== shifts[i % length])) continue;
      const offset = length - (start % length);
      const key = Array.from({ length }, (_, i) => ALPHABET[shifts[(i + offset) % length]]).join("");
      const score = frenchScore(decrypt(text, key));
      if (score < best.score) best = { key, score };
    }
  }
  return best.key;
}
