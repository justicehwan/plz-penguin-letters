import assert from "node:assert/strict";
import { test } from "node:test";
import { plan, type Measure, type Plan } from "./plan.ts";

/** 가짜 글꼴 — 모든 글자의 폭이 글자 크기의 0.6배, 획 높이가 0.72배다. */
const measure: Measure = (text, size) => ({ width: [...text].length * 0.6 * size, ascent: 0.72 * size, descent: 0 });
/** 줄마다 칸을 띄어 적은 모양 — 가로로 읽는 순서. */
const across = (p: Plan) => Array.from({ length: p.rows }, (_, r) => p.cells.map((lines) => lines[r]?.text ?? "").join(" ")).join(" / ");
/** 줄을 셋까지 쌓게 두고 본다 — 기본은 한 줄이다. */
const shape = (base: string, text: string, options = {}) => across(plan(base, text, 160, measure, { maxRows: 3, ...options }));

test("줄 수를 고른다 — 장평이 한도 밑으로 안 내려가는 가장 적은 줄 수. 칸마다 글자가 적으면 칸 없이 줄로만 쌓는다", () => {
  assert.equal(shape("확인", "CONFIRM"), "CON / FIRM");
  assert.equal(shape("확인", "CONFIRM", { squeeze: 0.25 }), "CONFIRM");
  // 기본은 한 줄로만 좁힌다.
  assert.equal(shape("눈치", "PERCEPTIVENESS", { maxRows: 1 }), "PERCEPTIVENESS");
  assert.equal(across(plan("눈치", "PERCEPTIVENESS", 160, measure)), "PERCEPTIVENESS");
  assert.equal(shape("눈치", "PERCEPTIVENESS", { maxRows: 2 }), "PERC EPT / IVEN ESS");
  assert.equal(shape("확인", "CONFIRM", { fill: false }), "CONFIRM");
  assert.equal(shape("다운로드", "DOWNLOAD"), "DOWNLOAD");
  assert.equal(shape("눈치", "PERCEPTIVENESS"), "PERC EPT / IVEN ESS");
  assert.equal(shape("국제화", "INTERNATIONALIZATION"), "INTE RNA TIO / NALI ZAT ION");
});

test("줄 수를 주면 그대로 쓴다 — 윗줄이 짧고 가운데가 가장 길다", () => {
  assert.equal(shape("눈치", "PERCEPTIVENESS", { rows: 1 }), "PERCEPTIVENESS");
  assert.equal(shape("눈치", "PERCEPTIVENESS", { rows: 3 }), "PE RC / EPT IV / ENE SS");
  assert.equal(shape("확인", "CONFIRM", { rows: 2 }), "CON / FIRM");
});

test("칸마다 아래로 읽기", () => {
  const p = plan("눈치", "PERCEPTIVENESS", 160, measure, { down: true, maxRows: 3 });
  assert.deepEqual(p.cells.map((lines) => lines.map((line) => line.text)), [["PER", "CEPT"], ["IVE", "NESS"]]);
});

test("기준 글의 자리를 넘지 않는다 — 높이를 꽉 채우고, 채우기를 끄면 장평이 한도 밑으로 내려가지 않는다", () => {
  for (const [base, text] of [["눈치", "PERCEPTIVENESS"], ["저장", "SAVE"], ["약관", "TERMS AND CONDITIONS"], ["OK", "확인했습니다"]]) {
    for (const rows of [undefined, 1, 2, 3]) {
     for (const fill of [true, false]) {
      const p = plan(base, text, 160, measure, { rows, fill, maxRows: 3 });
      const whole = measure(base, 160);
      assert.ok((fill || p.squeeze >= 0.5 - 1e-9) && p.squeeze <= 1, `${text} 장평 ${p.squeeze}`);
      for (const line of p.cells.flat()) {
        const width = (measure(line.text, p.size).width + line.spacing * ([...line.text].length - 1)) * p.squeeze;
        assert.ok(width <= whole.width / p.cols + 0.01, `${text} ${rows}줄: 「${line.text}」 폭 ${width}`);
      }
      const height = (0.72 + (p.rows - 1) * p.pitch) * p.size;
      assert.ok(height <= whole.ascent + 0.01, `${text} ${rows}줄: 높이 ${height}`);
      if (fill) assert.ok(height >= whole.ascent - 0.01, `${text} ${rows}줄: 높이 ${height} — 덜 찼다`);
     }
    }
  }
});

test("부호가 따로 붙은 글자를 가운데서 자르지 않고, 빈 글도 받는다", () => {
  // e + 결합 부호(U+0301) 넷 — 글자 수로는 넷이다.
  assert.equal(shape("가나", "éééé", { rows: 2 }), "éé / éé");
  assert.deepEqual(plan("눈치", "", 160, measure).cells, []);
});
