export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function toLetters(text: string) {
  return text
    .replace(/œ/gi, "oe")
    .normalize("NFD")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
}

export function caesar(text: string, shift: number) {
  const offset = ((shift % 26) + 26) % 26;
  return [...toLetters(text)].map((c) => ALPHABET[(ALPHABET.indexOf(c) + offset) % 26]).join("");
}

export function caesarBruteForce(text: string) {
  return Array.from({ length: 25 }, (_, i) => ({ shift: i + 1, text: caesar(text, -(i + 1)) }));
}

function parseSubstitutionKey(key: string) {
  const letters = toLetters(key);
  if (letters.length !== 26 || new Set(letters).size !== 26) {
    throw new Error("La clé doit contenir les 26 lettres, chacune une seule fois.");
  }
  return letters;
}

export function generateSubstitutionKey() {
  const letters = [...ALPHABET];
  for (let i = letters.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.join("");
}

export function substitute(text: string, key: string) {
  const letters = parseSubstitutionKey(key);
  return [...toLetters(text)].map((c) => letters[ALPHABET.indexOf(c)]).join("");
}

export function unsubstitute(text: string, key: string) {
  const letters = parseSubstitutionKey(key);
  return [...toLetters(text)].map((c) => ALPHABET[letters.indexOf(c)]).join("");
}

function parseKeyword(keyword: string) {
  const letters = toLetters(keyword);
  if (!letters) throw new Error("Le mot-clé doit contenir au moins une lettre.");
  return letters;
}

// lettres en double : la colonne de gauche passe en premier
function columnOrder(keyword: string) {
  return [...keyword]
    .map((letter, index) => ({ letter, index }))
    .sort((a, b) => a.letter.charCodeAt(0) - b.letter.charCodeAt(0) || a.index - b.index)
    .map(({ index }) => index);
}

export function transpose(text: string, keyword: string) {
  const key = parseKeyword(keyword);
  const letters = toLetters(text);
  const rows = Math.ceil(letters.length / key.length);
  const padded = letters.padEnd(rows * key.length, "X");
  return columnOrder(key)
    .map((column) => [...padded].filter((_, i) => i % key.length === column).join(""))
    .join("");
}

export function untranspose(text: string, keyword: string) {
  const key = parseKeyword(keyword);
  const letters = toLetters(text);
  if (letters.length % key.length !== 0) {
    throw new Error(
      `Le texte a ${letters.length} lettres : il en faut un multiple de ${key.length}, la longueur du mot-clé.`,
    );
  }
  const rows = letters.length / key.length;
  const columns: string[] = [];
  columnOrder(key).forEach((column, i) => {
    columns[column] = letters.slice(i * rows, (i + 1) * rows);
  });
  return Array.from({ length: rows }, (_, row) => columns.map((c) => c[row]).join("")).join("");
}
