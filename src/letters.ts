/**
 * 요소 하나 — `penguinLetters(el, { base, text })` 로 부르면, `base`(기준 글)가 차지하는 자리에 `text`(넣을 글)를 나눠 넣는다.
 * 요소의 글꼴·글자 크기를 그대로 쓰고, 상자 크기는 기준 글을 그렸을 때와 같다 — 번역이 길어져도 자리가 늘어나지 않는다.
 * 요소 안은 이 함수가 통째로 맡는다(원래 있던 내용은 걷을 때 되돌린다). 프레임워크에 기대지 않는다.
 *
 * 요소 안에 만드는 것:
 *  - 기준 글(보이지 않게) — 자리와 글줄 높이를 잡는다.
 *  - 넣을 글 원문(화면 밖) — 화면 낭독기와 찾기가 읽는다. 조각난 글자는 낭독기에서 가린다.
 *  - 조각들 — 기준 글 자리 위에 겹쳐 그린다.
 *
 * 화면 전체를 한 번에 맡기는 것은 `install.ts` 의 `installPenguinLetters()` 다 — 그쪽이 요소마다 이 함수를 부른다.
 */

import { plan, type Measure, type PlanOptions } from "./plan.ts";

export interface PenguinLettersOptions extends PlanOptions {
  /** 기준 글 — 이 글을 그린 자리가 상자 크기다(디자인할 때의 원문). */
  base: string;
  /** 넣을 글(번역). */
  text: string;
  /** 대문자로 바꿔 그린다 — 높이가 고르고 아래로 내려가는 획이 없어, 쌓았을 때 칸을 채운다. 기본 켬. */
  uppercase?: boolean;
  /** 칸 테두리를 그린다. */
  debug?: boolean;
}

/** 만든 상자에 붙는 표시 — 값은 고른 배치(`칸x줄 글자크기 장평`)다. */
export const PLAN_ATTRIBUTE = "data-penguin-plan";
/** 화면에는 안 보이고 낭독기는 읽는다. */
const SPOKEN = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
const CELL = "display:flex;flex-direction:column;justify-content:center;align-items:center;min-width:0";

/** 같은 요소에 다시 부르면 앞의 것을 먼저 걷는다. */
const undos = new WeakMap<HTMLElement, () => void>();
let ctx: CanvasRenderingContext2D | null = null;

/** 요소의 글꼴로 글의 폭과 획 높이를 재는 함수 — 캔버스로 잰다. 캔버스를 못 쓰는 곳이면 null. */
export function measurer(el: Element): Measure | null {
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return null;
  const pen = ctx;
  const style = getComputedStyle(el);

  return (content, size) => {
    pen.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
    const { width, actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = pen.measureText(content);

    return { width, ascent, descent };
  };
}

/** 대문자로 — 요소의 언어를 따른다(터키어 i 등). 틀린 언어 표시는 없는 것으로 친다. */
function upper(text: string, lang: string | undefined) {
  try {
    return text.toLocaleUpperCase(lang || undefined);
  } catch {
    return text.toUpperCase();
  }
}

/**
 * `el` 안을 기준 글 자리에 넣을 글을 뭉쳐 넣은 것으로 바꾼다. 돌려주는 함수를 부르면 원래 내용으로 되돌린다.
 * 글꼴이 늦게 실리거나 글자 크기가 바뀌면 다시 계산한다. 브라우저에서만 돈다 — 문서가 없는 곳(서버)에서는 아무것도 하지 않는다.
 */
export function penguinLetters(el: HTMLElement, options: PenguinLettersOptions): () => void {
  if (typeof document === "undefined") return () => {};
  undos.get(el)?.();
  const { base, text, uppercase = true, debug = false, ...rest } = options;
  const before = [...el.childNodes];
  const make = (css: string, content = "") => {
    const node = document.createElement("span");
    node.style.cssText = css;
    node.textContent = content;

    return node;
  };
  const box = make("position:relative;display:inline-block;white-space:nowrap");
  const ghost = make("visibility:hidden", base);
  const stage = make("");
  ghost.setAttribute("aria-hidden", "true");
  stage.setAttribute("aria-hidden", "true");
  box.append(ghost, make(SPOKEN, text), stage);
  el.replaceChildren(box);

  const draw = () => {
    const fontSize = parseFloat(getComputedStyle(ghost).fontSize);
    const canvas = measurer(ghost);
    if (!canvas || !fontSize) return;
    // 기준 글의 폭은 화면에서 잰다 — 자간 등 캔버스가 모르는 꾸밈이 있어도 상자와 어긋나지 않게.
    const measure: Measure = (content, size) =>
      content === base && size === fontSize ? { ...canvas(content, size), width: ghost.getBoundingClientRect().width } : canvas(content, size);
    const shown = uppercase ? upper(text, el.closest<HTMLElement>("[lang]")?.lang) : text;
    const { cols, rows, size, squeeze, pitch, cells } = plan(base, shown, fontSize, measure, rest);
    // ponytail: 조각 더미를 글자 상자 가운데에 둔다 — 획의 가운데와 조금 어긋날 수 있다. 눈에 띄면 기준선을 재서 획 끝에 맞춘다.
    stage.style.cssText = `position:absolute;inset:0;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));font-size:${size}px;line-height:${pitch};letter-spacing:normal`;
    stage.replaceChildren(
      ...cells.map((lines) => {
        const cell = make(debug ? `${CELL};outline:1px dashed` : CELL);
        // 자간은 마지막 글자 뒤에도 붙는다 — 그만큼 당겨 가운데를 맞춘다.
        cell.append(
          ...lines.map((line) =>
            make(`white-space:nowrap;transform:scaleX(${squeeze});letter-spacing:${line.spacing}px;margin-right:${-line.spacing}px`, line.text),
          ),
        );

        return cell;
      }),
    );
    box.setAttribute(PLAN_ATTRIBUTE, `${cols}x${rows} ${Math.round(size * 10) / 10}px ${squeeze.toFixed(2)}`);
  };
  draw();
  // 글자 크기가 바뀌거나 글꼴이 늦게 실리면 기준 글의 자리가 달라진다 — 조각은 자리 위에 띄워 둬서, 다시 그려도 자리는 안 바뀐다.
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(draw);
  observer?.observe(box);
  document.fonts?.addEventListener("loadingdone", draw);

  const undo = () => {
    // 두 번 걷어도 한 번만 한다.
    if (undos.get(el) !== undo) return;
    undos.delete(el);
    observer?.disconnect();
    document.fonts?.removeEventListener("loadingdone", draw);
    // 바깥 코드가 그사이 내용을 바꿨으면 그대로 둔다.
    if (box.parentNode === el) el.replaceChildren(...before);
  };
  undos.set(el, undo);

  return undo;
}
