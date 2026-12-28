import assert from "node:assert/strict";
import { test } from "node:test";
import {
  caesar,
  caesarBruteForce,
  generateSubstitutionKey,
  substitute,
  transpose,
  unsubstitute,
  untranspose,
} from "../src/lib/classical.ts";
import { toLetters } from "../src/lib/text.ts";

const KEY = "QWERTYUIOPASDFGHJKLZXCVBNM";

test("normalise le texte", () => {
  assert.equal(toLetters("Clé à l'école, cœur 14h"), "CLEALECOLECOEURH");
});

test("césar", () => {
  assert.equal(caesar("Bonjour", 3), "ERQMRXU");
  assert.equal(caesar("ERQMRXU", -3), "BONJOUR");
  assert.equal(caesar("ABC", -29), "XYZ");
  assert.equal(caesarBruteForce("ERQMRXU")[2].text, "BONJOUR");
});

test("substitution", () => {
  assert.equal(substitute("ATTAQUE", KEY), "QZZQJXT");
  assert.equal(unsubstitute("QZZQJXT", KEY), "ATTAQUE");
  assert.throws(() => substitute("ATTAQUE", "ABC"));
  const key = generateSubstitutionKey();
  assert.equal(unsubstitute(substitute("SECRET", key), key), "SECRET");
});

test("transposition", () => {
  assert.equal(transpose("RENDEZVOUSAMIDI", "PORTE"), "ESIEVMRZANOIDUD");
  assert.equal(untranspose("ESIEVMRZANOIDUD", "PORTE"), "RENDEZVOUSAMIDI");
  assert.equal(transpose("BONJOUR", "FRUIT"), "BUJXOROXNX");
  assert.equal(untranspose(transpose("MESSAGE", "ANANAS"), "ANANAS"), "MESSAGEXXXXX");
  assert.throws(() => untranspose("ABCD", "CLE"));
  assert.throws(() => transpose("ABCD", ""));
});

test("message à trois couches", () => {
  const layer = unsubstitute(untranspose("CJFXMVWXAF", "FRUIT"), "ZXSNGVLTHMUCKQYAEWOFIJPRBD");
  assert.equal(caesarBruteForce(layer)[0].text, "KIOSQUESAA");
});
