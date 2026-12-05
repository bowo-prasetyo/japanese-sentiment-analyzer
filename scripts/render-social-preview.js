// GitHub の Social preview 画像（assets/social-preview.png, 1280×640）を、assets/social-preview.html から作る。
// 画像を変えたときだけ手で実行する（CI では実行しない）。
//
//   node scripts/render-social-preview.js
//
// 必要なもの: Playwright（Chromium）。フォント（Noto Sans JP・Inter、どちらも SIL OFL）は
// 一時フォルダに npm から取得する（このプロジェクトの依存関係には加えない）。
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "tenbin-social-"));
try {
  execFileSync("npm", ["install", "--prefix", work, "--no-save", "--silent", "@fontsource/noto-sans-jp@5.3.1", "@fontsource/inter@5.3.0"], { stdio: "inherit" });
  const html = readFileSync(join(root, "assets/social-preview.html"), "utf8").replaceAll("FONT_DIR", `file://${join(work, "node_modules")}`);
  const page = join(work, "social-preview.html");
  writeFileSync(page, html);

  // Playwright はプロジェクトの依存関係ではないので、グローバルに入っているものを使う
  const require = createRequire(join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "noop.js"));
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  await tab.goto(`file://${page}`);
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: join(root, "assets/social-preview.png") });
  await browser.close();
  console.log("assets/social-preview.png を書き出しました（1280×640）");
} finally {
  rmSync(work, { recursive: true, force: true });
}
