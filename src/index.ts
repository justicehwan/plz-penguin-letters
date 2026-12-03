/**
 * plz-penguin-letters — 번역이 길어져도 자리가 늘어나지 않게, 원문이 차지하던 자리에 번역을 뭉쳐 넣는다.
 *
 *  - `installPenguinLetters()` 한 번 설치하면 화면 전체를 맡는다. 원문은 번역 파일(JSON) 두 개나, 요소의 `data-penguin-letters="원문"` 으로 알려 준다.
 *  - `penguinLetters(el, { base, text })` 요소 하나만 직접 맡긴다.
 *
 * 파일 구성: `install.ts` 요소를 찾아 지켜본다 · `letters.ts` 요소 하나를 재고 그린다 · `plan.ts` 배치를 계산한다(화면을 읽지 않는다).
 */

export { installPenguinLetters, type Dictionary, type InstallOptions } from "./install.ts";
export { penguinLetters, type PenguinLettersOptions } from "./letters.ts";
export type { PlanOptions } from "./plan.ts";
