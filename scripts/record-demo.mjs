// 리드미의 전후 비교 움짤(docs/demo*.gif)을 다시 만든다 — index.html 을 띄워 언어를 바꿔 가며 한 장씩 찍고 ffmpeg 로 묶는다.
// 화면을 디자인한 언어마다 한 벌씩 만든다 — 영어 화면(demo*.gif)은 영어 리드미에, 한국어 화면(demo*.ko.gif)은 한국어 리드미에 쓴다.
// 쓰는 법: node scripts/record-demo.mjs [장면 이름...]   (이름을 안 주면 전부. ffmpeg 가 깔려 있어야 한다)
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const PORT = 5196;
const FPS = 10;
/** 한 언어에 머무는 장수(1.4초). */
const HOLD = 14;
const server = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--bypass-lock"], { stdio: "ignore" });
const work = mkdtempSync(join(tmpdir(), "penguin-demo-"));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  const browser = await chromium.launch();
  // 글자가 작아 두 배로 찍는다.
  const page = await browser.newPage({ viewport: { width: 800, height: 450 }, deviceScaleFactor: 2 });
  // 큰 낱말 장면은 줄을 쌓는 모습을 보여 준다 — 나머지는 기본(한 줄)이다.
  const open = async (scene, base) => {
    for (let i = 0; ; i += 1) {
      try {
        await page.goto(`http://localhost:${PORT}/index.html?shot&scene=${scene}&base=${base}&rows=${scene === "word" ? 3 : 1}`);
        break;
      } catch (error) {
        if (i > 40) throw error;
        await wait(250);
      }
    }
    await page.waitForFunction(() => "__demo" in window);
  };
  await open("buttons", "en");
  const { scenes } = await page.evaluate(() => window.__demo);
  mkdirSync("docs", { recursive: true });
  for (const base of ["en", "ko"]) for (const scene of process.argv.slice(2).length > 0 ? process.argv.slice(2) : scenes) {
    await open(scene, base);
    const { langs } = await page.evaluate(() => window.__demo);
    const frames = join(work, `${base}-${scene}`);
    mkdirSync(frames);
    let index = 0;
    for (const lang of langs) {
      await page.evaluate((code) => window.__demo.set(code), lang);
      await page.waitForTimeout(200);
      const shot = await page.screenshot();
      for (let k = 0; k < HOLD; k += 1) writeFileSync(join(frames, `f${String((index += 1)).padStart(4, "0")}.png`), shot);
    }
    // 색 팔레트를 먼저 뽑아 쓰면 글자 가장자리가 덜 깨진다.
    const out = `docs/demo${scene === "buttons" ? "" : `-${scene}`}${base === "en" ? "" : `.${base}`}.gif`;
    const input = ["-y", "-framerate", String(FPS), "-i", join(frames, "f%04d.png")];
    execFileSync("ffmpeg", [...input, "-vf", "palettegen=stats_mode=diff", join(frames, "palette.png")], { stdio: "ignore" });
    execFileSync("ffmpeg", [...input, "-i", join(frames, "palette.png"), "-lavfi", "paletteuse=dither=none", "-loop", "0", out], { stdio: "ignore" });
    console.log(`${out} — ${index}장, ${(index / FPS).toFixed(1)}초`);
  }
  await browser.close();
} finally {
  server.kill();
  rmSync(work, { recursive: true, force: true });
}
