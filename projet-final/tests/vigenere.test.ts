import assert from "node:assert/strict";
import { test } from "node:test";
import { decrypt, encrypt, findKey, findKeyFromKnownText, findKeyLength } from "../src/lib/vigenere.ts";

const TEXT = `Le chiffre de Vigenère est un système de chiffrement par substitution
polyalphabétique. Pendant longtemps, on l'a cru incassable, et on le surnommait le chiffre
indéchiffrable. Pourtant, quand le texte est assez long, les fréquences des lettres trahissent la
clé : dans chaque colonne, la lettre la plus fréquente correspond presque toujours à un E, parce
que le E est de loin la lettre la plus utilisée dans la langue française. Il suffit alors de
calculer le décalage entre cette lettre et le E pour retrouver chaque lettre de la clé, puis de
vérifier que le texte déchiffré est bien lisible. Cette méthode a été décrite par Charles Babbage
puis publiée par Friedrich Kasiski au dix-neuvième siècle.`;

test("chiffre et déchiffre", () => {
  assert.equal(encrypt("ATTAQUE A L'AUBE", "CLE"), "CEXCBYG L P'CFFG");
  assert.equal(encrypt("La clé, 14h", "tp"), "EP VAX, 14W");
  assert.equal(decrypt("EP VAX, 14W", "TP"), "LA CLE, 14H");
  assert.throws(() => encrypt("ABC", "123"));
});

test("retrouve la clé avec sa longueur", () => {
  for (const key of ["SOLEIL", "BSD", "CRYPTO"]) {
    assert.equal(findKey(encrypt(TEXT, key), key.length), key);
  }
  assert.throws(() => findKey("ABC", 5));
  assert.throws(() => findKey("ABC", 1.5));
});

test("retrouve la clé sans sa longueur", () => {
  for (const key of ["SOLEIL", "BSD", "CRYPTO"]) {
    assert.equal(findKeyLength(encrypt(TEXT, key)).best.key, key);
  }
  assert.throws(() => findKeyLength("A"));
});

test("retrouve la clé avec un morceau de texte connu", () => {
  const encrypted = encrypt("Bravo, belle enquête ! Le code est cerise.", "PIVOINE");
  assert.equal(findKeyFromKnownText(encrypted, "le code est"), "PIVOINE");
  assert.equal(findKeyFromKnownText(encrypted, ""), "");
});
