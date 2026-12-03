[English](./README.md) · **한국어**

<h1 align="center">Huddle up plz, penguin letters.</h1>

<div align="center">

  <b>긴 번역을 원문이 차지하던 자리에 그대로 넣는 라이브러리.</b><br />
  버튼은 <code>저장</code>에 맞춰 디자인했는데 프랑스어는 <code>Enregistrer</code>다. 그래도 버튼 크기는 그대로다.<br />
  <sub>의존성 없음 · 프레임워크 없이도 됨 · 쓰던 i18n JSON을 그대로 받음</sub>

</div>

<p align="center">
  <a href="https://justicehwan.github.io/plz-penguin-letters/"><img src="./docs/demo-button.ko.svg" width="270" alt="▶ 데모 직접 눌러 보기" /></a>
</p>

&nbsp;

<div align="center">

  <img src="./docs/demo.gif" width="760" alt="한국어로 디자인한 버튼을 영어, 프랑스어, 독일어, 베트남어로 바꾼다. 전: 버튼이 커지다 잘린다. plz-penguin-letters 를 쓰면: 모든 버튼이 크기 그대로다." />

</div>

&nbsp;

```bash
npm install plz-penguin-letters
```

```js
import { installPenguinLetters } from "plz-penguin-letters";
import ko from "./locales/ko.json"; // 화면을 디자인한 언어
import fr from "./locales/fr.json"; // 지금 보여 주는 언어

installPenguinLetters({ base: ko, text: fr });
```

앱 맨 위에서 한 번만 부른다. 화면 코드에는 아무것도 붙이지 않아도 된다.

## 문제

화면은 한 언어에 맞춰 그린다. 그러다 세 배 긴 번역이 들어오면 버튼이 커지고, 탭이 줄바꿈되고, 표 머리글이 열을 밀어낸다.

펭귄 글자들은 퍼지지 않는다. 원문의 글자 하나가 한 칸이고, 번역은 그 칸들 안에 뭉친다. 줄을 쌓고, 가로로 조금 좁히고, 꼭 필요한 만큼만 작아진다. 낱말이 차지하는 상자는 1픽셀도 변하지 않는다.

```
눈치          →   PERC EPT
(두 글자)         IVEN ESS      같은 상자 안의 perceptiveness
```

## 예시 더 보기

**탭**

<img src="./docs/demo-tabs.gif" width="760" alt="탭 바. 전: 긴 번역이 뒤쪽 탭을 화면 밖으로 민다. 후: 탭 다섯 개가 제자리에 있다." />

**표 머리글**

<img src="./docs/demo-table.gif" width="760" alt="표. 전: 머리글이 길어져 열이 넓어지다 마지막 열이 잘린다. 후: 열이 움직이지 않는다." />

**큰 낱말 하나 (칸 테두리 표시)**

<img src="./docs/demo-word.gif" width="760" alt="120px 의 「설정」. 두 글자가 각각 한 칸이고, Settings · Paramètres · Einstellungen 이 그 안에 쌓인다." />

## 쓰는 법

원문이 무엇이었는지 알려 주는 방법이 세 가지다. 맞는 것을 쓴다.

### 1. 번역 파일

```js
installPenguinLetters({ base: ko, text: fr });
```

두 파일을 키로 짝짓는다(중첩된 키도 된다). 버튼에 `Enregistrer`가 보이고 `ko.json`의 같은 키가 `저장`이면, 그 버튼은 `저장`의 자리를 갖는다.

언어가 바뀌면 새 파일로 다시 부른다. 앞의 설치는 알아서 걷힌다.

### 2. 짝 직접 주기

번역 파일이 없으면 짝을 직접 준다. 왼쪽이 화면에 보이는 글, 오른쪽이 원문이다.

```js
installPenguinLetters({ pairs: { "Save changes": "저장", Settings: "설정" } });
```

### 3. 속성

```html
<span data-penguin-letters="눈치">perceptiveness</span>
```

```js
installPenguinLetters();
```

속성이 붙은 요소는 어디에 있든 늘 처리한다.

### 요소 하나만 직접

```js
import { penguinLetters } from "plz-penguin-letters";

const undo = penguinLetters(element, { base: "눈치", text: "perceptiveness" });
```

### React

React용 패키지는 없다. 필요가 없어서다.

```tsx
useEffect(() => installPenguinLetters({ base: ko, text: messages }), [messages]);
```

두 함수 모두 원래대로 되돌리는 함수를 돌려준다.

## 건드리지 않는 것

- 원문보다 넓지 않은 번역(`확인` → `OK`).
- 글 말고 다른 것이 같이 든 요소(라벨 옆의 아이콘, 문장 속 링크). 처리하고 싶으면 라벨을 `<span>`으로 감싼다.
- `include` 밖의 요소와 `exclude` 안의 요소.
- 서로 다른 원문 두 개에 걸리는 글(`Fermer`가 `닫기`이기도 `종료`이기도 할 때). 이런 것은 속성으로 표시한다.

## 옵션

| 옵션 | 기본값 | |
| --- | --- | --- |
| `base`, `text` | — | 번역 파일: 원문 언어와 지금 보여 주는 언어. |
| `pairs` | — | `{ "보이는 글": "원문" }`. 번역 파일보다 먼저다. |
| `include` | 버튼, 링크, 라벨, `th`, `legend`, `summary`, 제목, `role` button · tab · menuitem | 사전으로 찾을 자리. |
| `exclude` | — | 건드리지 않을 영역의 선택자. |
| `uppercase` | `true` | 대문자로 그린다. 높이가 고르고 아래로 내려가는 획이 없어서 쌓았을 때 칸이 찬다. |
| `rows` | 자동 | 줄 수. 자동이면 글자가 가장 크게 나오는 줄 수를 고른다. |
| `maxRows` | `3` | 자동으로 고를 때의 한도. |
| `squeeze` | `0.5` | 가로로 좁히는 한도. 이보다 좁혀야 하면 글자를 줄인다. |
| `cellGap` | `0` | 칸 사이 틈(그린 글자 크기 대비). |
| `lineGap` | `0.08` | 줄 사이 틈(글자 크기 대비). |
| `spread` | `0.08` | 짧은 조각은 자간을 이만큼까지 벌려 칸을 채운다. |
| `down` | `false` | 가로로 이어 읽지 않고, 한 칸을 아래로 다 읽은 뒤 다음 칸으로 간다. |
| `debug` | `false` | 칸 테두리를 그린다. |

`penguinLetters(element, options)`는 `base`와 `text`를 글로 받고, `uppercase`부터 아래의 배치 옵션을 같이 받는다.

## 알아 둘 것

- **낭독기**는 번역을 평범한 낱말 하나로 읽는다. 쪼갠 조각은 낭독기에 숨긴다.
- **글자 수로 자른다.** 음절 자리가 아니다. `PERC / IVEN`은 사전의 하이픈 자리와 다르다.
- **변화를 따라간다.** 나중에 생긴 요소도 처리하고, 프레임워크가 글을 다시 쓰면 다시 배치하고, 요소 크기가 바뀌거나 웹 폰트가 다 읽히면 다시 계산한다.
- **서버 렌더링**: `document`가 없는 곳에서 부르면 아무것도 하지 않는다.
- **브라우저**: Chromium, Firefox, WebKit에서 테스트했다. `Intl.Segmenter`가 필요하다.

## 개발

```bash
npm run dev    # 놀이터
npm test       # 배치 테스트(node) + 브라우저 테스트(playwright, 세 엔진)
npm run build  # dist/esm + dist/cjs, 타입 선언 포함
npm run record # 리드미 움짤(docs/demo*.gif) 다시 만들기 — ffmpeg 필요
```

## 라이선스

MIT
