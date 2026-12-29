import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { findPassword, hashText, sha256 } from "../src/lib/sha256.ts";

test("empreintes connues", () => {
  assert.equal(hashText("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(hashText(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.equal(hashText("BSD"), "49d9777da612e1f4e9269fa9f93ea324a66f9dcc7722ad812de124ef3f266d93");
});

test("même résultat que Node sur toutes les tailles", () => {
  for (let length = 0; length <= 200; length++) {
    const bytes = Uint8Array.from({ length }, (_, i) => (i * 37 + length) % 256);
    assert.equal(sha256(bytes), createHash("sha256").update(bytes).digest("hex"));
  }
  assert.equal(hashText("Clé à l'école"), createHash("sha256").update("Clé à l'école").digest("hex"));
});

test("retrouve un mot de passe de 4 lettres", async () => {
  assert.equal(await findPassword(hashText("BSDX")), "BSDX");
  assert.equal(
    await findPassword("8052c48dbe9c171dee9a554ccb7b4cd1abad8052a41eff115f496e82347949b9"),
    "CAPA",
  );
  await assert.rejects(findPassword("abc"));
});
