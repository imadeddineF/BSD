import assert from "node:assert/strict";
import { test } from "node:test";
import {
  halve,
  matchPrint,
  parseFileName,
  prepareTrace,
  rotate,
  type GrayImage,
} from "../src/lib/fingerprint.ts";

function draw(width: number, height: number, pixel: (x: number, y: number) => number): GrayImage {
  const data = Uint8Array.from({ length: width * height }, (_, i) =>
    pixel(i % width, Math.floor(i / width)),
  );
  return { width, height, data };
}

function drawPrint(seed: number) {
  return draw(200, 240, (x, y) => {
    const distance = Math.hypot(x - 90 - 5 * seed, 1.3 * (y - 110 + 9 * seed));
    const waves = 4 * Math.sin(x / (17 + seed)) + 3 * Math.cos(y / (13 + 2 * seed));
    return 128 + 100 * Math.sin(distance * 0.7 + waves);
  });
}

function cut(print: GrayImage, left: number, top: number, size: number) {
  return draw(size, size, (x, y) => print.data[(top + y) * print.width + left + x]);
}

test("réduit et tourne une image", () => {
  assert.deepEqual([...halve(draw(4, 2, (x, y) => 10 * x + y)).data], [6, 26]);
  const image = draw(9, 9, (x, y) => 9 * y + x);
  assert.deepEqual(rotate(image, 0).data, image.data);
});

test("retrouve le bon doigt, l'angle et la position", () => {
  const trace = rotate(cut(drawPrint(1), 40, 60, 120), 24);
  const templates = prepareTrace(trace);
  const match = matchPrint(templates, drawPrint(1));
  assert.ok(match.score > 0.8, `score ${match.score}`);
  assert.equal(match.angle, -24);
  assert.ok(Math.abs(match.x - 70) <= 2 && Math.abs(match.y - 90) <= 2);
  for (const seed of [4, 7]) {
    assert.ok(matchPrint(templates, drawPrint(seed)).score < match.score - 0.2);
  }
});

test("une image unie ne ressemble à rien", () => {
  const blank = draw(120, 120, () => 200);
  assert.equal(matchPrint(prepareTrace(blank), drawPrint(1)).score, 0);
});

test("lit le nom et la clé d'un suspect", () => {
  const expected = { name: "Team 47 (vous)", key: "HETRE" };
  assert.deepEqual(parseFileName("Team 47 (vous) · clé HETRE.png".normalize("NFD")), expected);
  assert.deepEqual(parseFileName("team15_MUSCADE (1).png"), { name: "team15", key: "MUSCADE" });
  assert.deepEqual(parseFileName("doigt.png"), { name: "doigt", key: "" });
});
