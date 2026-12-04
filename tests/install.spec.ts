import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    installPenguinLetters: typeof import("../src/index.ts").installPenguinLetters;
    uninstall: () => void;
  }
}

/** 번역 파일 둘 — 중첩된 키, 원문보다 짧은 번역(OK), 서로 다른 원문에 걸린 같은 글(Fermer)이 들어 있다. */
const KO = { common: { save: "저장", ok: "확인했습니다", close: "닫기", quit: "종료" }, picked: "{count}개 선택", files: "{count, plural, other {파일 #개}}", bold: "<b>{name}</b> 님" };
const FR = { common: { save: "Enregistrer", ok: "OK", close: "Fermer", quit: "Fermer" }, picked: "{count} éléments sélectionnés", files: "{count, plural, one {# fichier} other {# fichiers}}", bold: "Bonjour <b>{name}</b>" };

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

test("`always` 를 끄면 길어져도 아무것도 밀지 않는 글은 그대로 둔다 — 오른쪽이 빈 제목은 두고, 자리가 모자란 제목은 넣는다", async ({ page }) => {
  // 기본은 자리가 넉넉해도 원문 자리에 뭉친다.
  await install(page);
  await expect(boxed(page, "roomy")).toHaveCount(1);
  await install(page, { always: false });
  await expect(boxed(page, "cramped")).toHaveCount(1);
  await expect(boxed(page, "roomy")).toHaveCount(0);
  await expect(page.locator("#roomy")).toHaveText("Enregistrer");
});

test("넣어 둔 상자의 속은 다시 넣지 않는다 — 대상에 span 을 넣어도 겹치지 않는다", async ({ page }) => {
  await install(page, { include: "button, span" });
  await expect(boxed(page, "save")).toHaveCount(1);
  // 한 프레임 뒤에 다시 훑어도 상자 안에 상자가 생기지 않는다.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect(page.locator("[data-penguin-plan] [data-penguin-plan]")).toHaveCount(0);
});

test("값이 끼어드는 문구는 화면의 글에서 값을 읽어 원문에 넣는다 — 복수형·서식이 든 문구는 건너뛴다", async ({ page }) => {
  await page.evaluate(() => (document.getElementById("later")!.innerHTML = '<button id="picked">12 éléments sélectionnés</button> <button id="files">3 fichiers</button>'));
  await install(page);
  await expect(boxed(page, "picked")).toHaveCount(1);
  // 상자의 자리는 값을 넣은 원문이다.
  await expect(page.locator("#picked > [data-penguin-plan] > :first-child")).toHaveText("12개 선택");
  await expect(boxed(page, "files")).toHaveCount(0);
  // 값이 바뀌면 새 값으로 다시 넣는다.
  await page.evaluate(() => (document.getElementById("picked")!.firstChild as Text).data = "7 éléments sélectionnés");
  await expect(page.locator("#picked > [data-penguin-plan] > :first-child")).toHaveText("7개 선택");
});

test("바뀐 자리만 다시 본다 — 글이 계속 흘러나와도 문서 전체를 훑지 않는다", async ({ page }) => {
  await install(page);
  await expect(boxed(page, "save")).toHaveCount(1);
  const searched = await page.evaluate(async () => {
    // 문서 전체를 훑으면 `body` 에서 찾는다 — 그 횟수를 센다.
    let whole = 0;
    const find = document.body.querySelectorAll.bind(document.body);
    document.body.querySelectorAll = ((selector: string) => ((whole += 1), find(selector))) as typeof document.body.querySelectorAll;
    const para = document.getElementById("para")!;
    para.textContent = "";
    para.append("");
    for (let i = 0; i < 20; i += 1) {
      (para.firstChild as Text).data += "글";
      await new Promise((done) => requestAnimationFrame(done));
    }
    // 그래도 그 사이에 생긴 요소는 놓치지 않는다.
    document.getElementById("later")!.innerHTML = '<button id="fresh">Enregistrer</button>';
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

    return whole;
  });
  expect(searched).toBe(0);
  await expect(boxed(page, "fresh")).toHaveCount(1);
});

test("글 노드를 떼지 않는다 — 프레임워크가 쥔 글 노드를 고치거나 그 앞에 끼워도 터지지 않는다", async ({ page }) => {
  // React 는 글 노드를 쥐고 있다가 그 값을 바꾸거나, 그 앞에 아이콘을 끼우거나, 그 노드를 지운다.
  await page.evaluate(() => ((window as unknown as { held: ChildNode }).held = document.getElementById("save")!.firstChild!));
  await install(page);
  await expect(boxed(page, "save")).toHaveCount(1);
  const held = <T,>(run: (node: Text, button: HTMLElement) => T) =>
    page.evaluate(`(${run})(window.held, document.getElementById("save"))`) as Promise<T>;
  expect(await held((node, button) => node.parentNode === button)).toBe(true);
  // 값을 바꾼다 — 새 글로 다시 넣는다.
  await held((node) => void (node.data = "OK"));
  await expect(boxed(page, "save")).toHaveCount(0);
  await expect(page.locator("#save")).toHaveText("OK");
  await held((node) => void (node.data = "Enregistrer"));
  await expect(boxed(page, "save")).toHaveCount(1);
  // 앞에 아이콘을 끼운다 — 터지지 않고, 글만 든 요소가 아니게 됐으니 걷는다.
  await held((node, button) => void button.insertBefore(document.createElement("i"), node));
  await expect(boxed(page, "save")).toHaveCount(0);
  await expect(page.locator("#save")).toHaveText("Enregistrer");
  // 아이콘을 빼면 다시 넣고, 글 노드를 지워도 터지지 않는다.
  await held((_, button) => void button.querySelector("i")!.remove());
  await expect(boxed(page, "save")).toHaveCount(1);
  await held((node, button) => void button.removeChild(node));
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
