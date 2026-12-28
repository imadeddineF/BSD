export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function normalize(text: string) {
  return text.replace(/œ/gi, "oe").normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
}

export function toLetters(text: string) {
  return normalize(text).replace(/[^A-Z]/g, "");
}
