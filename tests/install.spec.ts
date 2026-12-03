import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    installPenguinLetters: typeof import("../src/index.ts").installPenguinLetters;
    uninstall: () => void;
  }
}

/** 번역 파일 둘 — 중첩된 키, 원문보다 짧은 번역(OK), 서로 다른 원문에 걸린 같은 글(Fermer)이 들어 있다. */
const KO = { common: { save: "저장", ok: "확인했습니다", close: "닫기", quit: "종료" } };
const FR = { common: { save: "Enregistrer", ok: "OK", close: "Fermer", quit: "Fermer" } };

test.beforeEach(async ({ page }) => {
  await page.goto("/tests/install.html");
  await page.waitForFunction(() => typeof window.installPenguinLetters === "function");
});

const install = (page: Page, options: object = {}) =>
  page.evaluate(([base, text, options]) => void (window.uninstall = window.installPenguinLetters({ base, text, ...options })), [KO, FR, options] as const);
/** 그 요소에 상자를 넣었는가. */
const boxed = (page: Page, id: string) => page.locator(`#${id} > [data-penguin-plan]`);
const width = (page: Page, id: string) => page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().width, id);

test("번역 파일로 원문을 찾아 넣는다 — 자리는 원문 크기다", async ({ page }) => {
  const before = await width(page, "save");
  await install(page);
  await expect(boxed(page, "save")).toHaveCount(1);
  await page.evaluate(() => (document.getElementById("ok")!.textContent = "저장"));
  // 원문을 그대로 쓴 버튼과 폭이 같다.
  expect(await width(page, "save")).toBeCloseTo(await width(page, "ok"), 1);
  expect(await width(page, "save")).toBeLessThan(before);
  await expect(page.locator("#save")).toHaveAccessibleName("Enregistrer");
});

test("건드리지 않는 것 — 원문보다 짧은 번역 · 다른 요소가 같이 든 요소 · 찾는 자리가 아닌 요소 · 뺀 영역", async ({ page }) => {
  await install(page, { exclude: "#skip" });
  await expect(boxed(page, "save")).toHaveCount(1);
  for (const id of ["ok", "icon", "para", "skipped"]) await expect(boxed(page, id)).toHaveCount(0);
});

test("표시(data-penguin-letters)가 붙은 요소는 사전 없이도 넣는다", async ({ page }) => {
  await page.evaluate(() => void (window.uninstall = window.installPenguinLetters()));
  await expect(boxed(page, "marked")).toHaveCount(1);
  await expect(boxed(page, "save")).toHaveCount(0);
});

test("짝을 직접 줄 수 있고, 같은 글이 서로 다른 원문에 걸리면 건너뛴다", async ({ page }) => {
  await page.evaluate(() => (document.getElementById("ok")!.textContent = "Fermer"));
  await install(page);
  await expect(boxed(page, "save")).toHaveCount(1);
  await expect(boxed(page, "ok")).toHaveCount(0);
  await page.evaluate(() => void (window.uninstall = window.installPenguinLetters({ pairs: { Fermer: "닫기" } })));
  await expect(boxed(page, "ok")).toHaveCount(1);
  // 다시 설치하면 앞의 설치는 걷힌다.
  await expect(boxed(page, "save")).toHaveCount(0);
});

test("나중에 생긴 요소도 넣고, 바깥 코드가 글을 다시 쓰면 새 글로 다시 넣는다", async ({ page }) => {
  await install(page);
  await page.evaluate(() => (document.getElementById("later")!.innerHTML = '<button id="fresh">Enregistrer</button>'));
  await expect(boxed(page, "fresh")).toHaveCount(1);
  // 프레임워크가 글만 든 요소를 고칠 때처럼 내용을 통째로 다시 쓴다.
  await page.evaluate(() => (document.getElementById("fresh")!.textContent = "OK"));
  await expect(boxed(page, "fresh")).toHaveCount(0);
  await expect(page.locator("#fresh")).toHaveText("OK");
  await page.evaluate(() => (document.getElementById("fresh")!.textContent = "Enregistrer"));
  await expect(boxed(page, "fresh")).toHaveCount(1);
});

test("걷으면 모두 원래 글로 돌아온다", async ({ page }) => {
  const html = () => page.evaluate(() => document.body.innerHTML);
  const before = await html();
  await install(page);
  await expect(boxed(page, "save")).toHaveCount(1);
  await page.evaluate(() => {
    window.uninstall();
    window.uninstall();
  });
  expect(await html()).toBe(before);
});
