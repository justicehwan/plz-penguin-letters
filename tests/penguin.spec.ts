import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    penguinLetters: typeof import("../src/index.ts").penguinLetters;
    undo: () => void;
  }
}

/** 낱말 쌍 — 영어 · 부호가 높은 베트남어 · 폭이 넓은 일본어 · 넣을 글이 더 짧은 경우. */
const PAIRS = [
  ["눈치", "perceptiveness"],
  ["저장", "enregistrer"],
  ["약관", "điều khoản và điều kiện"],
  ["문의", "お問い合わせ"],
  ["perceptiveness", "눈치"],
];

test("칸 없이 쌓인 줄은 글 정렬을 따른다 — 왼쪽 정렬이면 줄 머리가 원문의 왼쪽 끝에 붙는다", async ({ page }) => {
  await page.goto("/tests/page.html");
  await page.waitForFunction(() => typeof window.penguinLetters === "function");
  /** 줄마다, 상자의 왼쪽·오른쪽 끝에서 떨어진 거리. */
  const gaps = (align: string) =>
    page.evaluate((align) => {
      const el = document.getElementById("after")!;
      el.style.textAlign = align;
      window.penguinLetters(el, { base: "추천 워크플로우", text: "Recommended workflows", spread: 0, maxRows: 2 });
      const frame = el.querySelector("[data-penguin-plan]")!.getBoundingClientRect();

      return [...el.querySelectorAll("[data-penguin-plan] > :last-child > * > *")].map((line) => {
        const box = line.getBoundingClientRect();

        return [Math.round(box.left - frame.left), Math.round(frame.right - box.right)];
      });
    }, align);
  const left = await gaps("left");
  expect(left.length).toBe(2);
  for (const [fromLeft, fromRight] of left) expect(fromLeft === 0 && fromRight > 0, `왼쪽 정렬 ${fromLeft}·${fromRight}`).toBe(true);
  for (const [fromLeft, fromRight] of await gaps("right")) expect(fromRight === 0 && fromLeft > 0, `오른쪽 정렬 ${fromLeft}·${fromRight}`).toBe(true);
  for (const [fromLeft, fromRight] of await gaps("center")) expect(Math.abs(fromLeft - fromRight) <= 1, `가운데 정렬 ${fromLeft}·${fromRight}`).toBe(true);
});

test("글에 딱 맞는 요소는 놓인 자리를 따른다 — 아이콘 옆 라벨은 아이콘 쪽에, 버튼에 혼자 든 라벨은 가운데에", async ({ page }) => {
  await page.goto("/tests/page.html");
  await page.waitForFunction(() => typeof window.penguinLetters === "function");
  // 버튼의 글 정렬은 가운데지만, 라벨을 놓는 것은 flex 다.
  const gaps = (html: string) =>
    page.evaluate((html) => {
      document.body.insertAdjacentHTML("beforeend", html);
      const el = document.body.lastElementChild!.querySelector<HTMLElement>("span")!;
      window.penguinLetters(el, { base: "추천 워크플로우", text: "Recommended workflows", spread: 0, maxRows: 2 });
      const frame = el.querySelector("[data-penguin-plan]")!.getBoundingClientRect();
      const line = el.querySelector("[data-penguin-plan] > :last-child > * > *")!.getBoundingClientRect();

      return [Math.round(line.left - frame.left), Math.round(frame.right - line.right)];
    }, html);
  const style = "display:flex;align-items:center;gap:8px;width:400px;padding:8px 16px;font:400 24px system-ui";
  const [iconLeft, iconRight] = await gaps(`<button style="${style}"><i style="width:20px;height:20px;background:#000"></i><span></span></button>`);
  expect(iconLeft === 0 && iconRight > 0, `아이콘 옆 ${iconLeft}·${iconRight}`).toBe(true);
  const [aloneLeft, aloneRight] = await gaps(`<button style="${style};justify-content:center"><span></span></button>`);
  expect(Math.abs(aloneLeft - aloneRight) <= 1 && aloneLeft > 0, `혼자 ${aloneLeft}·${aloneRight}`).toBe(true);
});

test.beforeEach(async ({ page }) => {
  await page.goto("/tests/page.html");
  await page.waitForFunction(() => typeof window.penguinLetters === "function");
});

/** 요소들이 차지한 자리. */
const places = (page: Page) =>
  page.evaluate(() =>
    ["title", "button", "after"].map((id) => {
      const { left, top, width, height } = document.getElementById(id)!.getBoundingClientRect();

      return [left, top, width, height].map((value) => Math.round(value * 100) / 100).join(",");
    }),
  );

/** 조각이 상자의 좌우 밖으로 가장 많이 나간 거리(px) — 자간은 마지막 글자 뒤에도 붙어 그만큼은 뺀다. */
const overflow = (page: Page) =>
  page.evaluate(() => {
    let worst = -Infinity;
    for (const box of document.querySelectorAll("[data-penguin-plan]")) {
      const frame = box.getBoundingClientRect();
      for (const cell of box.lastElementChild!.children) {
        for (const line of cell.children as HTMLCollectionOf<HTMLElement>) {
          const rect = line.getBoundingClientRect();
          worst = Math.max(worst, frame.left - rect.left, rect.right - parseFloat(line.style.letterSpacing) - frame.right);
        }
      }
    }

    return worst;
  });

for (const [base, text] of PAIRS) {
  test(`자리가 변하지 않고 조각이 밖으로 나가지 않는다 — ${base} · ${text}`, async ({ page }) => {
    for (const id of ["title", "button"]) await page.evaluate(([id, base]) => (document.getElementById(id)!.textContent = base), [id, base]);
    const before = await places(page);
    await page.evaluate(
      ([base, text]) => {
        for (const id of ["title", "button"]) window.penguinLetters(document.getElementById(id)!, { base, text });
      },
      [base, text],
    );
    expect(await places(page)).toEqual(before);
    expect(await overflow(page)).toBeLessThanOrEqual(0.5);
  });
}

test("화면 낭독기는 조각이 아니라 원문을 읽는다", async ({ page }) => {
  await page.evaluate(() => window.penguinLetters(document.getElementById("button")!, { base: "저장", text: "enregistrer" }));
  await expect(page.locator("#button")).toHaveAccessibleName("enregistrer");
});

test("글자 크기가 바뀌면 다시 계산한다", async ({ page }) => {
  await page.evaluate(() => window.penguinLetters(document.getElementById("title")!, { base: "눈치", text: "perceptiveness" }));
  const mark = () => page.locator("#title [data-penguin-plan]").getAttribute("data-penguin-plan");
  const first = await mark();
  await page.evaluate(() => (document.body.style.fontSize = "200px"));
  await expect.poll(mark).not.toBe(first);
  expect(await overflow(page)).toBeLessThanOrEqual(0.5);
});

test("걷으면 원래 내용으로 돌아오고, 다시 부르면 앞의 것을 먼저 걷는다", async ({ page }) => {
  const html = () => page.evaluate(() => document.getElementById("title")!.innerHTML);
  const before = await html();
  await page.evaluate(() => {
    const el = document.getElementById("title")!;
    const first = window.penguinLetters(el, { base: "눈치", text: "perceptiveness" });
    window.undo = window.penguinLetters(el, { base: "눈치", text: "tinh ý" });
    // 이미 걷힌 것을 또 걷어도 아무 일도 없다.
    first();
  });
  await expect(page.locator("#title [data-penguin-plan]")).toHaveCount(1);
  await page.evaluate(() => {
    window.undo();
    window.undo();
  });
  expect(await html()).toBe(before);
});
