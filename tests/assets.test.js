import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const asset = (name) => new URL(`../assets/${name}`, import.meta.url);

// PNG の幅と高さ（IHDR チャンク）
function pngSize(buf) {
  assert.equal(buf.toString("ascii", 1, 4), "PNG", "PNG ではありません");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test("Social preview 画像は GitHub の推奨サイズ（1280×640）で、1MB 未満", () => {
  const buf = readFileSync(asset("social-preview.png"));
  assert.deepEqual(pngSize(buf), { width: 1280, height: 640 });
  assert.ok(statSync(asset("social-preview.png")).size < 1024 * 1024);
});

test("Social preview の元データは、ロゴ（mark.svg）と同じ図形を使う", () => {
  const html = readFileSync(asset("social-preview.html"), "utf8");
  const mark = readFileSync(asset("mark.svg"), "utf8");
  for (const shape of mark.match(/<(?:path|rect|circle)\b[^>]*\/>/g)) {
    assert.ok(html.includes(shape.trim()), `mark.svg の図形が social-preview.html にありません: ${shape}`);
  }
});
