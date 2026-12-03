/**
 * 배치 계산 — 기준 글이 차지하는 자리(폭 × 획 높이)에 넣을 글을 나눠 넣는 방법을 정한다. 화면을 읽지도 쓰지도 않는다.
 * 기준 글의 한 글자가 한 칸이다. 넣을 글을 줄과 칸으로 나누고, 글자 크기와 장평(가로로 좁히는 비율)을 낱말 전체에 하나씩 정한다.
 * 글자 폭과 획 높이는 받은 `measure` 로 잰다 — 브라우저에서는 캔버스로, 테스트에서는 가짜로.
 */

/** 글을 그 크기로 그렸을 때의 폭과, 획이 실제로 닿는 높이(기준선 위 `ascent` · 아래 `descent`). */
export type Measure = (text: string, size: number) => { width: number; ascent: number; descent: number };

export interface PlanOptions {
  /** 줄 수. 주지 않으면 글자가 가장 크게 나오는 줄 수를 고른다. */
  rows?: number;
  /** 쌓을 수 있는 줄 수의 한도. 기본은 1 — 한 줄로만 좁힌다. 2 · 3 을 주면 한 줄로 너무 가늘어질 때 그만큼까지 줄을 쌓는다. */
  maxRows?: number;
  /** 가로로 좁히는 한도 — 줄 수를 고를 때 쓴다(이보다 더 좁혀야 하는 줄 수는 밀린다). `fill` 을 끄면 이보다 더 좁히지 않고 글자 크기를 줄인다. */
  squeeze?: number;
  /** 높이를 꽉 채운다 — 한도보다 더 좁혀야 해도 글자를 줄이지 않고 길쭉하게 둔다. 끄면 글자가 작아져 기준 글보다 낮아 보인다. 기본 켬. */
  fill?: boolean;
  /** 칸 사이 틈(넣을 글의 글자 크기 대비). 0 이면 가장 넓은 조각이 칸 끝에 닿는다. */
  cellGap?: number;
  /** 줄 사이 틈(넣을 글의 글자 크기 대비). 0 이면 위아래 줄의 획이 맞닿는다. */
  lineGap?: number;
  /** 짧은 조각의 자간을 이만큼(글자 크기 대비)까지 벌려 칸을 채운다. 0 이면 벌리지 않는다. */
  spread?: number;
  /** 칸마다 아래로 읽는다(한 칸을 다 읽고 다음 칸). 끄면 가로로 이어 읽는다. */
  down?: boolean;
}

export interface Plan {
  /** 기준 글의 폭. */
  width: number;
  cols: number;
  rows: number;
  /** 넣을 글의 글자 크기(px). */
  size: number;
  /** 장평 — 모든 조각에 같은 값을 쓴다. */
  squeeze: number;
  /** 줄 높이(글자 크기 대비). */
  pitch: number;
  /** 칸마다, 위에서 아래로 놓을 조각들. `spacing` 은 자간(px). */
  cells: { text: string; spacing: number }[][];
}

const DEFAULTS = { maxRows: 1, squeeze: 0.5, fill: true, cellGap: 0, lineGap: 0.08, spread: 0.08, down: false };
/** 칸마다 이 글자 수를 넘어야 칸으로 나눈다 — 그보다 적으면 조각이 한두 글자뿐이라, 칸 없이 줄로만 쌓는다(확인 · CON / FIRM). */
const ONE_LINE = 4;

const segmenter = new Intl.Segmenter();
/** 눈에 보이는 글자 단위로 나눈다 — 부호가 따로 붙은 글자나 이모지를 가운데서 자르지 않는다. */
const graphemes = (text: string) => [...segmenter.segment(text)].map((part) => part.segment);

/** `total` 을 `parts` 개로 고르게 나눈 크기들 — 남는 것은 `order` 에 적힌 자리부터 하나씩 더 준다. */
function split(total: number, parts: number, order: number[]) {
  const sizes: number[] = Array(parts).fill(Math.floor(total / parts));
  for (let i = 0; i < total % parts; i++) sizes[order[i % order.length]]++;

  return sizes;
}

/** 줄마다 넣을 글자 수 — 윗줄이 짧고 가운데가 가장 길다(3·4, 3·4·3). 가운데부터 아래, 위 순서로 남는 글자를 준다. */
function lineSizes(count: number, rows: number) {
  const middle = Math.floor(rows / 2);
  const order = [middle];
  for (let step = 1; order.length < rows; step++) {
    if (middle + step < rows) order.push(middle + step);
    if (middle - step >= 0) order.push(middle - step);
  }

  return split(count, rows, order);
}

/** 크기대로 차례로 자른다. */
function cut(items: string[], sizes: number[]) {
  let at = 0;

  return sizes.map((size) => items.slice(at, (at += size)));
}

/** `score` — 장평 한도를 지켰다면 나왔을 글자 크기. 줄 수를 고를 때 견준다. */
function layout(base: string, chars: string[], fontSize: number, wanted: number, measure: Measure, o: typeof DEFAULTS): Plan & { score: number } {
  const whole = measure(base, fontSize);
  const letters = Math.max(1, graphemes(base).length);
  const perCell = Math.ceil(chars.length / letters);
  const celled = perCell > ONE_LINE;
  // 줄 수는 모든 칸이 같다 — 한 줄에 놓을 글자가 하나는 있어야 한다.
  const rows = Math.max(1, Math.min(wanted, celled ? perCell : chars.length));
  // 한 줄이면 칸으로 나누지 않는다 — 나누면 낱말 가운데에 띄어쓰기 같은 틈만 생긴다.
  const cols = rows === 1 || !celled ? 1 : letters;
  const gap = cols === 1 ? 0 : o.cellGap;
  const order = [...Array(cols).keys()];
  // ponytail: 글자 수로 자른다(띄어쓰기도 글자 하나) — 낱말 사이·음절 자리에서 자르려면 자를 자리 후보를 받아 고르게 바꾼다.
  const pieces = o.down
    ? // 칸부터 나누고, 칸마다 줄로 나눈다.
      cut(chars, split(chars.length, cols, order)).map((part) => cut(part, lineSizes(part.length, rows)))
    : // 줄부터 나누고(윗줄이 짧게), 줄마다 칸으로 나눈다.
      ((lines) => order.map((c) => lines.map((line) => line[c])))(
        cut(chars, lineSizes(chars.length, rows)).map((line) => cut(line, split(line.length, cols, order))),
      );
  const texts = pieces.map((lines) => lines.map((line) => line.join("")).filter(Boolean));
  // 글자 크기는 획 높이로 맞춘다 — 쌓은 글의 획 위 끝에서 아래 끝까지가 기준 글의 획 높이와 같아지게.
  // 글자 상자 높이로 맞추면, 알파벳은 상자 위아래가 비어 있어 기준 글보다 작고 헐렁해 보인다.
  const inks = texts.map((lines) => lines.map((line) => measure(line, 100)));
  const ascent = Math.max(...inks.flat().map((ink) => ink.ascent)) / 100;
  const descent = Math.max(0, ...inks.flat().map((ink) => ink.descent)) / 100;
  // 줄 높이는 획 높이에 틈을 더한 것 — 성조 부호나 한자처럼 획이 높은 글자도 위아래 줄이 겹치지 않는다.
  const pitch = ascent + descent + o.lineGap;
  let size = (whole.ascent + Math.max(0, whole.descent)) / (ascent + descent + (rows - 1) * pitch);
  // 칸 사이 틈은 넣을 글의 글자 크기에 맞춘다 — 글자가 작아지면 획도 가늘어져, 기준 글과 같은 틈은 넓어 보인다.
  const roomAt = (at: number) => (whole.width / cols) * (1 - gap * (at / fontSize));
  // 폭은 그릴 크기로 직접 잰다 — 작은 글자는 자간을 넓게 잡는 글꼴이 있어, 큰 크기에서 잰 폭을 비례로 줄이면 어긋난다.
  const widthsAt = (at: number) => texts.map((lines) => lines.map((line) => measure(line, at).width));
  /** 가장 넓은 조각이 칸에 들어가려면 좁혀야 하는 비율. */
  const fit = roomAt(size) / Math.max(1, ...widthsAt(size).flat());
  // 한도까지 좁혀도 안 들어가면 그만큼 글자를 줄여야 한다 — 높이를 채울 때는 줄이지 않고 한도보다 더 좁힌다(길쭉해진다).
  const score = fit < o.squeeze ? (size * fit) / o.squeeze : size;
  if (!o.fill) size = score;
  const room = roomAt(size);
  const widths = widthsAt(size);
  // 글자 크기와 장평은 낱말 전체가 같다 — 가장 넓은 조각이 칸에 들어가는 값을 모든 조각에 쓴다.
  const squeeze = Math.min(1, room / Math.max(1, ...widths.flat()));
  // 짧은 조각은 글자 모양을 바꾸지 않고 자간을 벌려 칸을 채운다(한도까지). 한 글자뿐인 조각은 벌릴 데가 없다.
  const cells = texts.map((lines, c) =>
    lines.map((text, r) => {
      const gaps = graphemes(text).length - 1;
      const spare = room / squeeze - widths[c][r];

      return { text, spacing: gaps > 0 ? Math.min(size * o.spread, Math.max(0, spare / gaps)) : 0 };
    }),
  );

  return { width: whole.width, cols, rows, size, squeeze, pitch, cells, score };
}

/**
 * `base`(기준 글)를 `fontSize` 로 그린 자리에 `text`(넣을 글)를 넣는 배치를 돌려준다.
 * 줄 수를 주지 않으면 한 줄부터 한도까지 해 보고, 장평이 한도 밑으로 내려가지 않는 가장 적은 줄 수를 고른다 — 한 줄로 가늘어지느니 줄을 쌓는다.
 * 높이를 채우지 않을 때(`fill: false`)는 글자가 가장 크게 나오는 줄 수를 고른다.
 */
export function plan(base: string, text: string, fontSize: number, measure: Measure, options: PlanOptions = {}): Plan {
  const o = { ...DEFAULTS, ...options };
  const chars = graphemes(text);
  if (chars.length === 0) return { width: measure(base, fontSize).width, cols: 1, rows: 1, size: fontSize, squeeze: 1, pitch: 1, cells: [] };
  if (options.rows) return layout(base, chars, fontSize, options.rows, measure, o);
  // 글자 수보다 많은 줄은 못 쌓는다 — 줄 수가 깎인 것은 앞의 것과 같으니 뺀다.
  const tries = Array.from({ length: Math.max(1, o.maxRows) }, (_, i) => layout(base, chars, fontSize, i + 1, measure, o)).filter((tried, i) => tried.rows === i + 1);
  if (!o.fill) return tries.reduce((best, next) => (next.score > best.score + 0.01 ? next : best));

  return tries.find((tried) => tried.squeeze >= o.squeeze - 1e-9) ?? tries.reduce((best, next) => (next.squeeze > best.squeeze ? next : best));
}
