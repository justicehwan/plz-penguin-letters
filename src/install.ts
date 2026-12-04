/**
 * 화면 전체 — `installPenguinLetters()` 로 한 번 설치하면, 원문을 아는 글을 찾아 원문 자리에 뭉쳐 넣고, 화면이 바뀌는 것을 지켜본다.
 *
 * 원문을 아는 길은 셋이고 같이 쓸 수 있다(위가 이긴다):
 *  1. 요소의 `data-penguin-letters="원문"` — 요소 안의 글이 넣을 글이다. 늘 넣는다.
 *  2. `pairs` — 「넣을 글 → 원문」 짝.
 *  3. `base` · `text` — 번역 파일(JSON) 둘. 같은 키끼리 짝짓는다(중첩도 푼다).
 * 2·3 은 `include` 에 맞는 요소에서만, 넣을 글이 원문보다 넓을 때만 넣는다 — 긴 문단까지 우겨넣지 않게.
 *
 * 글만 든 요소만 맡는다. 다른 요소(아이콘)가 같이 든 요소는 건드리지 않는다 — 프레임워크가 쥔 글 노드를 옮기면,
 * 프레임워크가 나중에 그 노드를 지우려다 오류를 낸다. 글만 든 요소는 프레임워크가 내용을 통째로 다시 써서 괜찮다(다시 쓰면 다시 넣는다).
 */

import { measurer, penguinLetters, PLAN_ATTRIBUTE } from "./letters.ts";
import type { PlanOptions } from "./plan.ts";

/** 번역 파일의 모양 — 키 아래에 글이나 더 깊은 묶음이 온다. 글이 아닌 값은 건너뛴다. */
export type Dictionary = { [key: string]: unknown };

export interface InstallOptions extends PlanOptions {
  /** 원문 번역 파일(디자인할 때의 언어). `text` 와 같이 준다. */
  base?: Dictionary;
  /** 지금 보여 주는 언어의 번역 파일. */
  text?: Dictionary;
  /** 「넣을 글 → 원문」 짝 — 번역 파일이 없을 때 직접 준다. */
  pairs?: Record<string, string>;
  /** 사전(`pairs` · 번역 파일)으로 찾을 요소 선택자. 표시(`data-penguin-letters`)가 붙은 요소는 이것과 상관없이 맡는다. */
  include?: string;
  /** 건드리지 않을 요소 선택자 — 그 안쪽까지 뺀다. */
  exclude?: string;
  /** 자리가 넉넉해도 원문 자리에 뭉친다. 끄면 길어진 글이 무언가를 밀거나 넘칠 때만 뭉친다(오른쪽이 빈 제목·라벨은 그대로 둔다). 기본 켬. */
  always?: boolean;
  /** 대문자로 바꿔 그린다. 기본 켬. */
  uppercase?: boolean;
  /** 칸 테두리를 그린다. */
  debug?: boolean;
}

/** 원문을 적는 표시. */
const ATTRIBUTE = "data-penguin-letters";
/** 사전으로 찾는 기본 자리 — 짧은 글이 들어가는 요소들. */
const INCLUDE = "button, a, label, th, legend, summary, h1, h2, h3, h4, h5, h6, [role='button'], [role='tab'], [role='menuitem']";

/** 번역 파일을 「점으로 이은 키 → 글」 로 편다. */
function flatten(dictionary: Dictionary, prefix = "", out = new Map<string, string>()) {
  for (const [key, value] of Object.entries(dictionary)) {
    if (typeof value === "string") out.set(prefix + key, value);
    else if (value && typeof value === "object") flatten(value as Dictionary, `${prefix}${key}.`, out);
  }

  return out;
}

/** 값이 끼어드는 자리 — `{count}` 처럼 이름만 든 것. */
const SLOT = /\{(\w+)\}/g;
/** 이름만 든 자리 말고는 중괄호·태그가 없는가 — 복수형·선택(`{count, plural, …}`)이나 서식 태그(`<b>`)가 든 문구는 풀지 못한다. */
const simple = (message: string) => !/[{}<]/.test(message.replace(SLOT, ""));

/**
 * 「넣을 글 → 원문」 을 찾는 함수. 같은 글이 서로 다른 원문에 걸리면 어느 쪽인지 알 수 없다 — null 을 돌려주고 건너뛴다.
 * 값이 끼어드는 문구(`{count} items`)는 화면의 글(`3 items`)에서 값을 읽어, 원문의 같은 이름 자리에 넣는다(`{count}개` → `3개`).
 */
function pairsOf({ base, text, pairs }: InstallOptions) {
  const bases = new Map<string, string | null>();
  const shapes: { shape: RegExp; names: string[]; origin: string }[] = [];
  const add = (shown: string, origin: string, wins = false) => {
    if (shown === origin) return;
    if (!shown.includes("{")) return void bases.set(shown, !wins && bases.has(shown) && bases.get(shown) !== origin ? null : origin);
    const names = [...shown.matchAll(SLOT)].map((slot) => slot[1]);
    // 글자가 하나도 없는 문구(`{name}`)는 무엇에나 맞아 버린다 — 뺀다.
    if (names.length === 0 || !simple(shown) || !simple(origin) || !shown.replace(SLOT, "").trim()) return;
    const parts = shown.split(SLOT).map((part, i) => (i % 2 ? "(.+?)" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    shapes.push({ shape: new RegExp(`^${parts.join("")}$`), names, origin });
  };
  if (base && text) {
    const origins = flatten(base);
    for (const [key, shown] of flatten(text)) {
      const origin = origins.get(key);
      if (origin !== undefined) add(shown.trim(), origin.trim());
    }
  }
  // 직접 준 짝이 번역 파일을 이긴다.
  for (const [shown, origin] of Object.entries(pairs ?? {})) add(shown.trim(), origin.trim(), true);
  /** 값이 든 문구로 푼 결과 — 화면이 바뀔 때마다 같은 글을 다시 맞춰 보지 않는다. */
  const solved = new Map<string, string | null | undefined>();

  return (shown: string) => {
    if (bases.has(shown)) return bases.get(shown);
    if (shapes.length === 0) return undefined;
    if (!solved.has(shown)) {
      // ponytail: 값이 든 문구를 차례로 다 맞춰 본다 — 그런 문구가 수천이면 앞머리 글자로 묶어 줄인다.
      const found = new Set<string>();
      for (const { shape, names, origin } of shapes) {
        const match = shape.exec(shown);
        if (!match) continue;
        const values = new Map(names.map((name, i) => [name, match[i + 1]]));
        // 원문에만 있는 자리는 채울 값이 없다.
        if ([...origin.matchAll(SLOT)].every((slot) => values.has(slot[1]))) found.add(origin.replace(SLOT, (_, name: string) => values.get(name) ?? ""));
      }
      if (solved.size > 2000) solved.clear();
      solved.set(shown, found.size === 1 ? [...found][0] : found.size > 1 ? null : undefined);
    }

    return solved.get(shown);
  };
}

/** 틀린 선택자는 없는 것으로 친다 — 선택자 오타 하나로 화면 전체가 죽지 않게. */
function validSelector(selector: string | undefined) {
  if (!selector) return "";
  try {
    document.documentElement.matches(selector);

    return selector;
  } catch {
    return "";
  }
}

/** 눈에 보이는 상자(배경·테두리·그림자)가 없는가 — 그냥 글이면 길어져도 「상자가 커졌다」 고 할 것이 없다. */
function plain(el: Element) {
  const style = getComputedStyle(el);
  const borders = [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth];

  return style.backgroundImage === "none" && /transparent|, 0\)$/.test(style.backgroundColor) && style.boxShadow === "none" && borders.every((width) => parseFloat(width) === 0);
}

/**
 * 번역이 들어가도 둘레가 그대로인가 — 글을 원문으로 잠깐 바꿔 놓고, 부모와 양옆 요소의 자리(상자가 보이는 요소면 자기 크기도)를 견준다.
 * 오른쪽이 비어 있는 제목·라벨처럼 길어져도 아무것도 밀지 않는 글은 뭉칠 까닭이 없다.
 */
function roomy(el: HTMLElement, base: string) {
  const node = el.firstChild as Text;
  const parent = el.parentElement;
  // 이미 넘쳐서 잘리고 있으면 자리가 없는 것이다.
  // `body` 는 뺀다 — 브라우저가 `body` 의 스크롤 폭을 화면 폭으로 돌려줘, 여백만 있어도 넘친 것처럼 보인다.
  if (el.scrollWidth > el.clientWidth || (parent && parent !== document.body && parent.scrollWidth > parent.clientWidth)) return false;
  const around = [parent, el.previousElementSibling, el.nextElementSibling].filter((item) => item !== null);
  const snap = () => [...around, ...(plain(el) ? [] : [el])].map((item) => item.getBoundingClientRect());
  const now = snap();
  const text = node.data;
  node.data = base;
  const designed = snap();
  node.data = text;
  // 세로는 줄 하나가 늘었는지만 본다 — 글꼴이 달라(한글·알파벳) 줄 높이가 1~2px 다른 것은 밀린 것이 아니다.
  const line = parseFloat(getComputedStyle(el).fontSize) / 2;

  return now.every((box, i) => {
    const was = designed[i];

    return Math.abs(box.left - was.left) < 1 && Math.abs(box.width - was.width) < 1 && Math.abs(box.top - was.top) < line && Math.abs(box.height - was.height) < line;
  });
}

/** 여러 번 설치해도 장치는 하나만 돈다 — 다시 설치하면 앞의 것을 걷고 새 설정으로 돈다(언어를 바꿀 때). */
let stop: (() => void) | null = null;

/**
 * 화면 전체에 설치한다. 돌려주는 함수를 부르면 걷는다(넣어 둔 것을 모두 원래 글로 되돌린다).
 * 브라우저에서만 돈다 — 문서나 변화 감시(MutationObserver)가 없는 곳(서버)에서는 아무것도 하지 않는다.
 * `body` 가 아직 없을 때(`<head>` 의 스크립트) 부르면 문서를 다 읽은 뒤에 시작한다.
 */
export function installPenguinLetters(options: InstallOptions = {}): () => void {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return () => {};
  stop?.();
  const { base: _base, text: _text, pairs: _pairs, include, exclude, always = true, ...rest } = options;
  const baseOf = pairsOf(options);
  const wanted = validSelector(include) || INCLUDE;
  const skipped = validSelector(exclude);
  /** 맡은 요소 — 그때 넣은 글과 걷는 함수. */
  /** 자리가 넉넉해 그대로 둔 요소와 그때의 글 — 화면이 바뀔 때마다 다시 재지 않는다. 창 크기가 바뀌면 비운다. */
  let spacious = new WeakMap<HTMLElement, string>();
  const handled = new Map<HTMLElement, { text: string; undo: () => void }>();

  const visit = (el: HTMLElement) => {
    // 넣어 둔 상자의 속(원문 자리·낭독용 글·조각)은 보지 않는다 — `include` 에 `span` 이 들면 그 속을 또 뭉쳐 끝없이 겹친다.
    if (el.closest(`[${PLAN_ATTRIBUTE}]`)) return;
    const done = handled.get(el);
    // 넣어 둔 그대로(비워 둔 글 노드 + 상자)면 볼 것이 없다.
    // 바깥 코드(프레임워크)가 글을 다시 썼거나 옆에 다른 것을 끼웠으면 걷고 처음부터 다시 본다.
    if (done && el.childNodes.length === 2 && el.firstChild?.nodeValue === "" && el.lastElementChild?.hasAttribute(PLAN_ATTRIBUTE)) return;
    done?.undo();
    handled.delete(el);
    if (skipped && el.closest(skipped)) return;
    // 글만 든 요소만 맡는다.
    if (el.childNodes.length !== 1 || el.firstChild?.nodeType !== Node.TEXT_NODE) return;
    const text = (el.textContent ?? "").trim();
    const marked = el.getAttribute(ATTRIBUTE)?.trim();
    const base = marked || (el.matches(wanted) ? baseOf(text) : undefined);
    if (!base || !text || base === text) return;
    if (!marked) {
      // 사전으로 찾은 글은 원문보다 넓을 때만 넣는다 — 원문 자리에 그냥 들어가면 그대로 둔다.
      const measure = measurer(el);
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (!measure || measure(text, size).width <= measure(base, size).width) return;
      // 원문보다 넓어도, 길어진 만큼 아무것도 밀지 않으면 그대로 둔다(`always` 를 껐을 때).
      if (!always && spacious.get(el) === text) return;
      if (!always && roomy(el, base)) return void spacious.set(el, text);
    }
    handled.set(el, { text, undo: penguinLetters(el, { ...rest, base, text }) });
  };
  const candidates = `[${ATTRIBUTE}], ${wanted}`;
  /** 바뀐 자리들 — 다음 프레임에 그 요소와 안쪽만 다시 본다. `everything` 이면 문서 전체를 본다(처음 · 창 크기가 바뀐 뒤). */
  const dirty = new Set<Element>();
  let everything = true;
  /** 바뀐 자리가 이보다 많으면 하나씩 보느니 문서 전체를 한 번 훑는다. */
  const MANY = 50;
  const scan = () => {
    frame = 0;
    for (const el of handled.keys()) {
      if (el.isConnected) continue;
      handled.get(el)?.undo();
      handled.delete(el);
    }
    const roots = everything || dirty.size > MANY ? [document.body] : [...dirty];
    everything = false;
    dirty.clear();
    for (const root of roots) {
      // 화면에서 빠졌거나 제외한 영역 안이면 볼 것이 없다 — 채팅처럼 글이 계속 흘러나오는 영역을 `exclude` 로 빼면 거기서는 일하지 않는다.
      if (!root.isConnected || (skipped && root.closest(skipped))) continue;
      if (root instanceof HTMLElement && root.matches(candidates)) visit(root);
      for (const el of root.querySelectorAll<HTMLElement>(candidates)) visit(el);
    }
  };
  let frame = 0;
  // 넣으면서 바꾼 것도 변화로 잡히지만, 다시 봐도 이미 맡은 요소는 건너뛰어 되풀이되지 않는다.
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      // 넣어 둔 상자 속에서 생긴 변화는 우리가 그린 것이다.
      if (target && !target.closest(`[${PLAN_ATTRIBUTE}]`)) dirty.add(target);
    }
    if (dirty.size > 0) frame ||= requestAnimationFrame(scan);
  });
  // 창이 좁아지면 넉넉하던 자리가 모자랄 수 있다 — 처음부터 다시 본다.
  const resized = () => {
    spacious = new WeakMap();
    everything = true;
    frame ||= requestAnimationFrame(scan);
  };
  const boot = () => {
    if (stopped) return;
    scan();
    window.addEventListener("resize", resized);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [ATTRIBUTE] });
  };
  let stopped = false;
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });

  const mine = () => {
    // 두 번 걷어도 한 번만 한다.
    if (stopped) return;
    stopped = true;
    if (stop === mine) stop = null;
    observer.disconnect();
    window.removeEventListener("resize", resized);
    cancelAnimationFrame(frame);
    for (const { undo } of handled.values()) undo();
    handled.clear();
  };
  stop = mine;

  return mine;
}
