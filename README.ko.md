[English](./README.md) · **한국어**

<div align="center">

  <img src="./docs/penguin-pair.png" width="560" alt="거친 낙서 네 장이 두 줄로 놓였다. 왼쪽은 글자: SAVE 때문에 늘어난 버튼이 옆 버튼을 화면 밖으로 밀어 테두리가 찢어졌고, 아래는 같은 화면이 멀쩡하며 SAVE 가 두 줄로 쌓여 원래 크기의 버튼 안에 들어가 있다. 오른쪽은 같은 두 장면인데 글자 대신 펭귄 네 마리다: 한 줄로 서면 화면이 찢어지고, 머리를 맞대고 뭉치면 들어간다." />

</div>

<p align="center"><sub>뭉치기 전, 그리고 후. 왼쪽은 글자들, 오른쪽은 글자들의 속마음.</sub></p>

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

**목차**

- [문제](#문제)
- [펭귄식 해결책](#펭귄식-해결책)
- [뭉친 모습 더 보기](#뭉친-모습-더-보기)
- [쓰는 법](#쓰는-법)
- [어떻게 정하나](#어떻게-정하나)
- [옵션](#옵션)
  - [몇 줄까지 (`maxRows`)](#몇-줄까지-maxrows)
  - [얼마나 가늘게 (`squeeze`, `fill`)](#얼마나-가늘게-squeeze-fill)
  - [어디를 볼지 (`include`, `exclude`, `always`)](#어디를-볼지-include-exclude-always)
- [안 뭉쳐도 되는 것들](#안-뭉쳐도-되는-것들)
- [한 일을 확인하기](#한-일을-확인하기)
- [진지한 부분](#진지한-부분)
- [자주 묻는 질문](#자주-묻는-질문)
- [변경 기록](#변경-기록)
- [개발](#개발)
- [라이선스](#라이선스)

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

&nbsp;

## 문제

화면을 한 언어로 디자인한다. 전부 딱 맞는다. 그리고 독일어 번역이 도착한다.

`설정`은 두 글자였다. `Einstellungen`은 열세 글자다. 버튼이 커지고, 탭이 화면 밖으로 떨어지고, 표 머리글이 옆 열을 옆 동네까지 민다.

보통은 유연한 레이아웃이나 짧은 문구, 아니면 긴 회의로 이걸 푼다. 우리는 펭귄에게 물어봤다.

&nbsp;

## 펭귄식 해결책

황제펭귄은 남극의 겨울을 뭉쳐서 버틴다. 수천 마리가 어깨를 맞대고, 수천 마리가 들어갈 리 없는 자리에 들어간다.

글자도 그렇게 할 수 있다.

번역은 원문이 차지하던 바로 그 상자 안에 그려진다. 들어갈 때까지 가로로 좁아지고, 높이는 원문과 똑같이 유지한다. 그래서 글자가 작아지는 대신 길쭉해진다. 허락하면 줄로도 쌓인다. 그때는 원문의 글자 하나가 한 칸이 된다.

```
눈치          →   PERCEPTIVENESS            한 줄, 아주 가늘게   (기본)

눈치          →   PERC EPT
(두 글자)         IVEN ESS                  maxRows: 2
```

글자는 하나도 안 빠지고, 픽셀은 하나도 안 움직인다.

&nbsp;

## 뭉친 모습 더 보기

**탭** — 전에도 다섯 개, 후에도 다섯 개. `Benachrichtigungen` 18글자도 그 안에 다 들어 있다.

<img src="./docs/demo-tabs.ko.gif" width="760" alt="탭 바. 전: 긴 번역이 뒤쪽 탭을 화면 밖으로 민다. 후: 탭 다섯 개가 제자리에 있고 글자는 더 가늘다." />

**표 머리글** — 열이 움직이지 않는다. 이렇게 평온했던 적이 없다.

<img src="./docs/demo-table.ko.gif" width="760" alt="표. 전: 머리글이 길어져 열이 넓어지다 마지막 열이 잘린다. 후: 열이 움직이지 않는다." />

**큰 낱말 하나를 쌓은 모습 (`maxRows: 3`, 칸 테두리 표시)** — 뭉친 속을 들여다본 모습.

<img src="./docs/demo-word.ko.gif" width="760" alt="120px 의 「설정」. 두 글자가 각각 한 칸이고, Settings · Paramètres · Einstellungen 이 그 안에 쌓인다." />

**운 좋게 잘린 낱말들 (`maxRows: 2`)** — 글자를 읽지 않고 세어서 자른다. 그런데 가끔 딱 음절 자리에 떨어진다. `암호`는 `PASS / WORD`, `MOT DE / PASSE`, `PASS / WORT`, `MẬT / KHẨU`가 된다.

<img src="./docs/demo-lucky.ko.gif" width="760" alt="120px 의 「암호」를 영어, 프랑스어, 독일어, 베트남어로 바꾼다. 두 줄까지 허락하니 Password 는 PASS 위에 WORD, Mot de passe 는 MOT DE 위에 PASSE, Passwort 는 PASS 위에 WORT, Mật khẩu 는 MẬT 위에 KHẨU 로 쌓인다." />

&nbsp;

## 쓰는 법

원문이 무엇이었는지 알려 주는 방법이 세 가지다.

### 1. 번역 파일

```js
installPenguinLetters({ base: ko, text: fr });
```

두 파일을 키로 짝짓는다(중첩된 키도 된다). 버튼에 `Enregistrer`가 보이고 `ko.json`의 같은 키가 `저장`이면, 그 버튼은 `저장`의 자리를 갖는다.

언어가 바뀌면 새 파일로 다시 부른다. 앞의 설치는 제 손으로 치우고 나간다.

값이 끼어드는 문구도 된다. 화면에 `12 éléments sélectionnés`가 보이고 번역 파일에 `{count} éléments sélectionnés`와 `{count}개 선택`이 있으면, 화면에서 `12`를 읽어 `12개 선택`을 자리로 쓴다.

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

const undo = penguinLetters(element, { base: "눈치", text: "perceptiveness", maxRows: 2 });
```

### React

React용 패키지는 없다. 펭귄은 짐을 가볍게 다닌다.

```tsx
useEffect(() => installPenguinLetters({ base: ko, text: messages }), [messages]);
```

next-intl이라면 `messages`는 `useMessages()`이고, `base`는 서버 컴포넌트에서 원문 언어 파일을 내려 주면 된다.

두 함수 모두 원래대로 되돌리는 함수를 돌려준다. 부르면 글자들이 다시 흩어진다.

&nbsp;

## 어떻게 정하나

맡은 요소마다 이 순서로 정한다.

1. **상자.** 원문을 그 요소의 글꼴로, 보이지 않게 놓는다. 그 상자가 자리다. 자리를 차지하는 것은 이것뿐이다.
2. **높이.** 글자 크기는 번역의 획 높이가 원문의 획 높이와 똑같아지게 잡는다. 가장 높은 획의 위 끝부터 가장 낮은 획의 아래 끝까지다.
3. **줄 수.** 먼저 한 줄로 해 본다. 글자를 `squeeze`보다 더 좁혀야 하고 `maxRows`가 허락하면 두 줄, 그다음 세 줄을 해 본다. 글자가 `squeeze` 밑으로 안 내려가는 가장 적은 줄 수를 고른다.
4. **칸이냐 줄이냐.** 번역이 원문 한 글자당 네 글자를 넘으면, 원문 글자 하나가 한 칸이 되고 조각이 그 안에 쌓인다(`PERC EPT / IVEN ESS`). 그보다 적으면 칸마다 한두 글자뿐이라, 칸 없이 줄로만 쌓는다(`ENREG / ISTRER`).
5. **폭.** 좁히는 비율은 낱말 전체가 하나를 쓴다. 가장 넓은 조각이 들어가는 값이다. 짧은 조각은 늘이지 않고 자간을 조금 벌린다(`spread`).
6. **어느 쪽에 붙일지.** 칸에 든 조각은 칸 가운데에 둔다. 칸 없이 쌓인 줄이 원문보다 좁으면 요소를 따른다. 제목, 여백 있는 버튼, 문장 속 링크는 글 정렬(`text-align`)을 따르고, 버튼 안의 꾸밈 없는 라벨은 이웃이 있는 쪽을 따른다(아이콘 옆이면 아이콘 쪽, 혼자면 가운데).

&nbsp;

## 옵션

옵션 없이도 돈다. 모든 옵션은 화면 전체에 적용된다.

| 옵션 | 값 | 기본값 | 뜻 |
| --- | --- | --- | --- |
| `base`, `text` | 객체 | 없음 | 번역 파일: 원문 언어와 지금 보여 주는 언어 |
| `pairs` | 객체 | 없음 | `{ "보이는 글": "원문" }`. 번역 파일보다 먼저다 |
| `include` | CSS 선택자 | 버튼, 링크, 라벨, `th`, `legend`, `summary`, 제목, `role` button · tab · menuitem | 사전으로 찾아볼 요소 |
| `exclude` | CSS 선택자 | 없음 | 이 선택자에 맞는 요소와 그 안쪽은 건드리지 않는다 |
| `always` | boolean | `true` | 자리가 넉넉해도 뭉친다 |
| `maxRows` | 숫자 | `1` | 쌓을 수 있는 줄 수 |
| `rows` | 숫자 | 자동 | 줄 수를 못박는다 |
| `squeeze` | 0 – 1 | `0.5` | 이보다 좁혀야 하면 줄을 하나 더 쌓아 본다 |
| `fill` | boolean | `true` | 높이를 꽉 채운다. 글자가 작아지는 대신 가늘어진다 |
| `uppercase` | boolean | `true` | 대문자로 그린다 |
| `spread` | 숫자 (em) | `0.08` | 짧은 조각이 칸을 채우려고 벌릴 수 있는 자간 |
| `lineGap` | 숫자 (em) | `0.08` | 줄 사이 틈 |
| `cellGap` | 숫자 (em) | `0` | 칸 사이 틈 |
| `down` | boolean | `false` | 한 칸을 아래로 다 읽고 다음 칸으로 간다 |
| `debug` | boolean | `false` | 칸 테두리를 그린다 |

```js
installPenguinLetters({ base: ko, text: fr, maxRows: 2, exclude: ".editor, [contenteditable]" });
```

`penguinLetters(element, options)`는 `base`와 `text`를 글로 받고, `maxRows`부터 아래의 옵션을 같이 받는다.

### 몇 줄까지 (`maxRows`)

같은 낱말을 `maxRows`만 바꿔 세 번 그렸다. `약관`은 두 글자고, 독일어로는 `Allgemeine Geschäftsbedingungen` 서른한 글자다.

<img src="./docs/demo-rows.ko.gif" width="760" alt="「약관」을 나란히 세 번 그리고 영어, 프랑스어, 독일어, 베트남어로 바꾼다. maxRows 1 은 아주 가는 한 줄, maxRows 2 는 두 줄, maxRows 3 은 독일어에서 세 줄이 되고 글자 폭이 거의 원래대로다." />

| | `약관` → `Allgemeine Geschäftsbedingungen` | 좁힌 비율 |
| --- | --- | --- |
| `maxRows: 1` (기본) | `ALLGEMEINE GESCHÄFTSBEDINGUNGEN` 한 줄. 바코드처럼 보이지만 한 낱말이 한 줄에 있다 | 0.09 |
| `maxRows: 2` | `ALLGEMEI NE GESC / HÄFTSBED INGUNGEN` | 0.35 |
| `maxRows: 3` | `ALLGE MEINE /  GESCH ÄFTSB / EDING UNGEN` | 0.76 |

줄은 글자가 아직 `squeeze`보다 가늘 때만 하나 더 쌓는다. 프랑스어 `Conditions générales`는 `maxRows: 3`을 줘도 두 줄에서 멈춘다. 두 줄에서 이미 0.59가 되기 때문이다.

한 줄이 기본인 까닭은 가장 덜 놀라워서다. 줄로 쌓는 것이 이 라이브러리 이름의 유래다. 보고 싶을 때 켠다.

`rows`는 고르지 않고 줄 수를 못박는다.

### 얼마나 가늘게 (`squeeze`, `fill`)

`squeeze`는 줄을 하나 더 쌓게 만드는 한도다. `0.5`는 "한 줄로 넣으면 원래 폭의 절반보다 가늘어질 때 두 줄을 해 본다"는 뜻이다. `maxRows: 1`이면 해 볼 다른 줄이 없으니, 그 줄이 필요한 만큼 가늘어진다.

`fill`은 글자를 원문의 높이 그대로 둔다. 끄면 한도가 진짜 한도가 된다. 글자는 `squeeze`에서 좁아지기를 멈추고 대신 작아진다. 그러면 낱말이 옆의 글보다 낮아 보인다.

`uppercase`가 켜져 있는 까닭은 대문자가 높이가 고르고 아래로 내려가는 획이 없어서 상자를 채우기 때문이다. 소문자면 `g`나 `y` 하나가 나머지 글자의 높이를 깎는다.

### 어디를 볼지 (`include`, `exclude`, `always`)

`include`는 사전으로 찾아볼 요소의 선택자다. 글을 직접 품은 요소만 맡으니, 버튼이 라벨을 한 번 더 감싸고 있으면(`<button><span>저장</span></button>`) 감싼 요소를 넣는다.

```js
installPenguinLetters({ base: ko, text: fr, include: "button, a, h1, h2, h3, span" });
```

선택자가 넓을수록 더 많이 뭉친다. `p`와 `div`를 넣으면 문장까지 잡힌다.

`always: false`는 길어진 글이 이웃을 밀거나, 보이는 상자를 키우거나, 넘칠 때만 뭉친다. 오른쪽이 비어 있는 제목은 그대로 둔다.

&nbsp;

## 안 뭉쳐도 되는 것들

- 원문보다 넓지 않은 번역(`확인` → `OK`). 짧은 펭귄은 자유롭게 다닌다.
- 글 말고 다른 것이 같이 든 요소(라벨 옆의 아이콘, 문장 속 링크). 얘도 뭉치게 하고 싶으면 라벨을 `<span>`으로 감싸고 `include`에 `span`을 넣는다.
- 복수형·선택·서식이 든 문구(`{count, plural, …}`, `<b>{name}</b>`). 어느 갈래가 화면에 나왔는지 알 수 없으니, 이런 것은 속성으로 표시한다.
- `include` 밖의 요소와 `exclude` 안의 요소.
- 서로 다른 원문 두 개에 걸리는 글(`Fermer`가 `닫기`이기도 `종료`이기도 할 때). 찍을 수는 없으니, 이런 것은 속성으로 표시한다.

&nbsp;

## 한 일을 확인하기

`debug: true`는 칸마다 테두리를 그린다. 누가 어디 섰는지 보인다.

맡은 요소에는 개발자 도구에서 읽을 수 있는 표시도 붙는다.

```html
<span data-penguin-plan="2x2 69.5px 0.59">
```

칸 수 × 줄 수, 글자 크기, 좁힌 비율이다.

&nbsp;

## 진지한 부분

아이디어는 장난스럽다. 구현은 장난이 아니다.

- **프레임워크와 싸우지 않는다.** 원래 글 노드를 화면에서 떼지 않는다. 그래서 React가 그 글을 고치고, 그 옆에 끼우고, 지워도 터지지 않는다. 글이 바뀌면 다시 뭉친다.
- **변화를 따라가되, 바뀐 자리만 본다.** 나중에 생긴 요소도 처리하고, 요소 크기가 바뀌거나 웹 폰트가 다 읽히면 다시 계산한다. 무언가 바뀌면 그 자리만 다시 보니, 채팅에 글이 흘러나와도 문서 전체를 훑지 않는다. 그런 영역을 `exclude`에 넣으면 거기서는 아예 일하지 않는다.
- **낭독기**는 번역을 평범한 낱말 하나로 읽는다. 조각은 낭독기에 숨긴다.
- **서버 렌더링**: `document`가 없는 곳에서 부르면 아무것도 하지 않는다.
- **테스트**: Chromium, Firefox, WebKit에서 돌린다. `Intl.Segmenter`가 필요하다.
- **글자 수로 자른다.** 음절 자리가 아니다. `PERC / IVEN`은 사전의 하이픈 자리가 아니다. 펭귄은 하이픈을 안 쓴다.

&nbsp;

## 자주 묻는 질문

**실서비스에 써도 되나요?**
제목이나 큰 버튼에서는 의외로 의도한 디자인처럼 보인다. 14px 본문이라면 디자이너에게 먼저 물어보자.

**14px에서도 읽히나요?**
글자가 아주 가늘어진다. 한 글자도 빠지지 않았다. 세어 봤다.

&nbsp;

## 변경 기록

버전마다 바뀐 것은 [CHANGELOG.md](./CHANGELOG.md)에 있다(영어). 최신 버전이 맨 위다.

&nbsp;

## 개발

```bash
npm run dev    # 놀이터
npm test       # 배치 테스트(node) + 브라우저 테스트(playwright, 세 엔진)
npm run build  # dist/esm + dist/cjs, 타입 선언 포함
npm run record # 리드미 움짤(docs/demo*.gif) 다시 만들기 — ffmpeg 필요
```

&nbsp;

## 라이선스

MIT. 펭귄은 한 마리도 눌리지 않았다. 글자들은 자원했다.
