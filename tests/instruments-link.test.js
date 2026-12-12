// フッターの Instruments へのリンク（Bowo Prasetyo のアプリをすべて並べたページ）。
// app.js は読み込むと画面を起動するため、ソースの文字列で確かめる。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readRepoFile } from "../scripts/cdn-scripts.js";

const app = readRepoFile("app.js").toString();

test("フッターは Instruments の日本語版に、パラメーターの付かない素のリンクで飛ぶ", () => {
  assert.match(app, /const INSTRUMENTS_URL = "https:\/\/bowo-prasetyo\.github\.io\/projects\/ja\/";/);
  const footer = app.slice(app.indexOf("const SiteFooter"), app.indexOf("// ===== 一般向け画面"));
  assert.match(footer, /<a class="instruments" :href="instrumentsUrl">/);
  assert.match(footer, /Instruments：Bowo Prasetyo のアプリ一覧<\/a>/);
  assert.match(footer, /<svg class="instruments-mark"[^>]*aria-hidden="true"/, "目盛りの印は読み上げない");
});
