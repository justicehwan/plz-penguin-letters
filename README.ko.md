[English](./README.md) · **한국어**

<div align="center">

  <img src="./docs/penguin-letters.png" width="340" alt="거친 낙서 두 장. 위: SAVE 때문에 늘어난 버튼이 옆 버튼을 화면 밖으로 밀어 테두리가 찢어졌다. 아래: 같은 화면이 멀쩡하고, SAVE 가 두 줄로 쌓여 다른 버튼과 같은 크기의 버튼 안에 들어가 있다." />

</div>

<p align="center"><sub>뭉치기 전, 그리고 후.</sub></p>

<h1 align="center">Huddle up plz, penguin letters.</h1>

<div align="center">

  <b>번역한 글이 아무리 길어져도 레이아웃을 지키는 라이브러리.</b><br />
  펭귄들이 추위에 맞서 뭉치듯, 글자들이 레이아웃 깨짐에 맞서 번역 전 글자의 자리 안에 뭉친다.<br />
  <sub>의존성 없음 · 프레임워크 없음 · 버려지는 글자 없음</sub>

</div>

<p align="center">
  <a href="https://justicehwan.github.io/plz-penguin-letters/?base=ko"><img src="./docs/demo-button.ko.svg" width="270" alt="▶ 데모 직접 눌러 보기" /></a>
</p>

&nbsp;

<div align="center">

  <img src="./docs/demo.ko.gif" width="760" alt="한국어로 디자인한 버튼을 영어, 프랑스어, 독일어, 베트남어로 바꾼다. 전: 버튼이 커지다 잘린다. plz-penguin-letters 를 쓰면: 버튼은 크기 그대로고, 글자들이 뭉친다." />

</div>

&nbsp;

```bash
npm install plz-penguin-letters
```

```js
import { installPenguinLetters } from "plz-penguin-letters";
import ko from "./locales/ko.json"; // 화면을 디자인한 언어
import fr from "./locales/fr.json"; // 긴 쪽

installPenguinLetters({ base: ko, text: fr });
```

앱 맨 위에 한 줄. 레이아웃은 다시는 안 깨진다.

## 문제

화면을 한 언어로 디자인한다. 전부 딱 맞는다. 그리고 독일어 번역이 도착한다.

`설정`은 두 글자였다. `Einstellungen`은 열세 글자다. 버튼이 커지고, 탭이 화면 밖으로 떨어지고, 표 머리글이 옆 열을 옆 동네까지 민다.

보통은 유연한 레이아웃이나 짧은 문구, 아니면 긴 회의로 이걸 푼다. 우리는 펭귄에게 물어봤다.

## 펭귄식 해결책

황제펭귄은 남극의 겨울을 뭉쳐서 버틴다. 수천 마리가 어깨를 맞대고, 수천 마리가 들어갈 리 없는 자리에 들어간다.

글자도 그렇게 할 수 있다.

원문의 글자 하나가 한 칸이 된다. 번역은 글자 수대로 썰리고, 줄로 쌓이고, 들어갈 때까지 가로로 좁아진다. 낱말이 차지하는 상자는 1픽셀도 변하지 않는다.

```
눈치          →   PERC EPT
(두 글자)         IVEN ESS      perceptiveness, 14글자 전원 참석
```

글자는 하나도 안 빠지고, 픽셀은 하나도 안 움직인다.

## 뭉친 모습 더 보기

**탭** — 전에도 다섯 개, 후에도 다섯 개. `Benachrichtigungen` 18글자도 그 안에 다 들어 있다.

<img src="./docs/demo-tabs.ko.gif" width="760" alt="탭 바. 전: 긴 번역이 뒤쪽 탭을 화면 밖으로 민다. 후: 탭 다섯 개가 제자리에 있고 글자는 훨씬 작다." />

**표 머리글** — 열이 움직이지 않는다. 이렇게 평온했던 적이 없다.

<img src="./docs/demo-table.ko.gif" width="760" alt="표. 전: 머리글이 길어져 열이 넓어지다 마지막 열이 잘린다. 후: 열이 움직이지 않는다." />

**큰 낱말 하나 (칸 테두리 표시)** — 뭉친 속을 들여다본 모습.

<img src="./docs/demo-word.ko.gif" width="760" alt="120px 의 「설정」. 두 글자가 각각 한 칸이고, Settings · Paramètres · Einstellungen 이 그 안에 쌓인다." />

## 쓰는 법

원문이 무엇이었는지 알려 주는 방법이 세 가지다.

### 1. 번역 파일

```js
installPenguinLetters({ base: ko, text: fr });
```

두 파일을 키로 짝짓는다(중첩된 키도 된다). 버튼에 `Enregistrer`가 보이고 `ko.json`의 같은 키가 `저장`이면, 그 버튼은 `저장`의 자리를 갖는다.

언어가 바뀌면 새 파일로 다시 부른다. 앞의 설치는 제 손으로 치우고 나간다.

### 2. 짝 직접 주기

번역 파일이 없으면 짝을 직접 넘긴다. 왼쪽이 화면에 보이는 글, 오른쪽이 원문이다.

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

React용 패키지는 없다. 펭귄은 짐을 가볍게 다닌다.

```tsx
useEffect(() => installPenguinLetters({ base: ko, text: messages }), [messages]);
```

두 함수 모두 원래대로 되돌리는 함수를 돌려준다. 부르면 글자들이 다시 흩어진다.

## 안 뭉쳐도 되는 것들

- 원문보다 넓지 않은 번역(`확인` → `OK`). 짧은 펭귄은 자유롭게 다닌다.
- 글 말고 다른 것이 같이 든 요소(라벨 옆의 아이콘, 문장 속 링크). 얘도 뭉치게 하고 싶으면 라벨을 `<span>`으로 감싼다.
- `include` 밖의 요소와 `exclude` 안의 요소.
- 서로 다른 원문 두 개에 걸리는 글(`Fermer`가 `닫기`이기도 `종료`이기도 할 때). 찍을 수는 없으니, 이런 것은 속성으로 표시한다.

## 옵션

뭉치는 모양은 조절할 수 있다.

| 옵션 | 기본값 | |
| --- | --- | --- |
| `base`, `text` | — | 번역 파일: 원문 언어와 지금 보여 주는 언어. |
| `pairs` | — | `{ "보이는 글": "원문" }`. 번역 파일보다 먼저다. |
| `include` | 버튼, 링크, 라벨, `th`, `legend`, `summary`, 제목, `role` button · tab · menuitem | 사전으로 찾을 자리. |
| `exclude` | — | 건드리지 않을 영역의 선택자. |
| `uppercase` | `true` | 대문자로 그린다. 높이가 고르고 아래로 내려가는 획이 없어서 더 빽빽하게 뭉친다. |
| `rows` | 자동 | 줄 수. 자동이면 글자가 가장 크게 나오는 줄 수를 고른다. |
| `maxRows` | `3` | 자동으로 고를 때의 한도. |
| `squeeze` | `0.5` | 가로로 좁히는 한도. 이보다 좁혀야 하면 줄을 하나 더 쌓아 본다. |
| `fill` | `true` | 원문의 높이를 꽉 채운다. 글자가 작아지는 대신 길쭉해진다. 끄면 `squeeze`까지만 좁히고 글자를 줄인다. |
| `cellGap` | `0` | 칸 사이 틈(그린 글자 크기 대비). |
| `lineGap` | `0.08` | 줄 사이 틈(글자 크기 대비). |
| `spread` | `0.08` | 짧은 조각은 자간을 이만큼까지 벌려 칸을 채운다. |
| `down` | `false` | 가로로 이어 읽지 않고, 한 칸을 아래로 다 읽은 뒤 다음 칸으로 간다. |
| `debug` | `false` | 칸 테두리를 그린다. 누가 어디 섰는지 보인다. |

`penguinLetters(element, options)`는 `base`와 `text`를 글로 받고, `uppercase`부터 아래의 배치 옵션을 같이 받는다.

## 진지한 부분

아이디어는 장난스럽다. 구현은 장난이 아니다.

- **변화를 따라간다.** 나중에 생긴 요소도 처리하고, 프레임워크가 글을 다시 쓰면 다시 배치하고, 요소 크기가 바뀌거나 웹 폰트가 다 읽히면 다시 계산한다.
- **서버 렌더링**: `document`가 없는 곳에서 부르면 아무것도 하지 않는다.
- **테스트**: Chromium, Firefox, WebKit에서 돌린다. `Intl.Segmenter`가 필요하다.
- **글자 수로 자른다.** 음절 자리가 아니다. `PERC / IVEN`은 사전의 하이픈 자리가 아니다. 펭귄은 하이픈을 안 쓴다.

## 자주 묻는 질문

**실서비스에 써도 되나요?**
제목이나 큰 버튼에서는 의외로 의도한 디자인처럼 보인다. 14px 본문이라면 디자이너에게 먼저 물어보자.

**14px에서도 읽히나요?**
글자가 아주 작아진다. 한 글자도 빠지지 않았다. 세어 봤다.

## 개발

```bash
npm run dev    # 놀이터
npm test       # 배치 테스트(node) + 브라우저 테스트(playwright, 세 엔진)
npm run build  # dist/esm + dist/cjs, 타입 선언 포함
npm run record # 리드미 움짤(docs/demo*.gif) 다시 만들기 — ffmpeg 필요
```

## 라이선스

MIT. 펭귄은 한 마리도 눌리지 않았다. 글자들은 자원했다.
