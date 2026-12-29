import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyKey,
  crackKeys,
  encodeMessage,
  makeKeys,
  modPow,
  numbersToWord,
  parseNumbers,
} from "../src/lib/rsa.ts";

test("puissance modulo", () => {
  assert.equal(modPow(9, 3, 55), 14);
  assert.equal(modPow(14, 27, 55), 9);
  assert.equal(modPow(7, 0, 55), 1);
});

test("fabrique les clés", () => {
  assert.deepEqual(makeKeys(5, 11, 3), { p: 5, q: 11, n: 55, phi: 40, d: 27 });
  assert.equal(makeKeys(61, 53, 17).d, 2753);
  assert.throws(() => makeKeys(5, 11, 4), /premier avec/);
  assert.throws(() => makeKeys(2, 3, 5), /dépasser 25/);
  assert.throws(() => makeKeys(9, 11, 3), /nombres premiers/);
  assert.throws(() => makeKeys(7, 7, 5), /différents/);
});

test("chiffre et déchiffre", () => {
  assert.deepEqual(applyKey(encodeMessage("BSD"), 3, 55), [1, 2, 27]);
  assert.deepEqual(applyKey(encodeMessage("9"), 3, 55), [14]);
  const encrypted = applyKey(encodeMessage("Clé secrète"), 17, 3233);
  assert.equal(numbersToWord(applyKey(encrypted, 2753, 3233)), "CLESECRETE");
  assert.throws(() => applyKey([60], 3, 55), /trop grand/);
  assert.throws(() => parseNumbers("12 abc"));
});

test("casse une petite clé", () => {
  assert.deepEqual(crackKeys(3233, 17), { p: 53, q: 61, n: 3233, phi: 3120, d: 2753 });
  assert.equal(crackKeys(3083 * 3203, 65537).q, 3203);
  assert.throws(() => crackKeys(101, 3), /premier/);
  assert.throws(() => crackKeys(105, 5), /deux nombres premiers/);
});

test("messages du TP3", () => {
  const first = parseNumbers("3125 9151 8206 13913 13323 9151 10919 230");
  assert.equal(numbersToWord(applyKey(first, 14077, 17869)), "FZRNSZYL");
  const second = parseNumbers("857 3112 2571 2275 3152 3249 2571 1542");
  assert.equal(numbersToWord(applyKey(second, crackKeys(4343, 23).d, 4343)), "NEDCXODH");
});
