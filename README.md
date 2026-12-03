**English** · [한국어](./README.ko.md)

<h1 align="center">Huddle up plz, penguin letters.</h1>

<div align="center">

  <b>Fits a longer translation into the footprint of the original word.</b><br />
  The button was designed for <code>저장</code>. The French say <code>Enregistrer</code>. The button stays the same size.<br />
  <sub>No dependencies · no framework needed · works with your i18n JSON as it is</sub>

</div>

<p align="center">
  <a href="https://justicehwan.github.io/plz-penguin-letters/"><img src="./docs/demo-button.svg" width="270" alt="▶ Try the live demo" /></a>
</p>

&nbsp;

<div align="center">

  <img src="./docs/demo.gif" width="760" alt="Buttons designed in Korean, switched to English, French, German and Vietnamese. Before: the buttons grow and get cut off. With plz-penguin-letters: every button keeps its size." />

</div>

&nbsp;

```bash
npm install plz-penguin-letters
```

```js
import { installPenguinLetters } from "plz-penguin-letters";
import ko from "./locales/ko.json"; // the language the screens were designed in
import fr from "./locales/fr.json"; // the language on screen now

installPenguinLetters({ base: ko, text: fr });
```

Call it once at the top of your app. Your app code needs nothing else.

## The problem

A layout is drawn around one language. Then the translation arrives, three times as long, and the button grows, the tab bar wraps, the table header pushes its column wide.

Penguin letters don't spread out. Each letter of the original word is a cell, and the translation huddles inside those cells — stacked in rows, narrowed a little, shrunk only as far as needed. The box the word takes up does not change by a pixel.

```
눈치          →   PERC EPT
(2 letters)       IVEN ESS      perceptiveness, in the same box
```

## More examples

**Tabs**

<img src="./docs/demo-tabs.gif" width="760" alt="A tab bar. Before: longer translations push the last tabs off the edge. After: all five tabs stay where they were." />

**Table headers**

<img src="./docs/demo-table.gif" width="760" alt="A table. Before: longer headers widen the columns until the last one is cut off. After: the columns do not move." />

**One big word, with the cells outlined**

<img src="./docs/demo-word.gif" width="760" alt="The word 설정 at 120px. Each of its two letters is a cell, and Settings, Paramètres and Einstellungen are stacked inside them." />

## Usage

There are three ways to say what the original word was. Use whichever fits.

### 1. Translation files

```js
installPenguinLetters({ base: ko, text: fr });
```

The two files are matched by key (nested keys are fine). When a button shows `Enregistrer` and the same key in `ko.json` says `저장`, the button gets the footprint of `저장`.

When the language changes, call it again with the new file. The previous install is removed by itself.

### 2. Pairs

No translation files? Give the pairs yourself — shown text on the left, original on the right.

```js
installPenguinLetters({ pairs: { "Save changes": "저장", Settings: "설정" } });
```

### 3. An attribute

```html
<span data-penguin-letters="눈치">perceptiveness</span>
```

```js
installPenguinLetters();
```

An element with the attribute is always handled, wherever it is.

### One element, by hand

```js
import { penguinLetters } from "plz-penguin-letters";

const undo = penguinLetters(element, { base: "눈치", text: "perceptiveness" });
```

### React

There is no React package, because none is needed.

```tsx
useEffect(() => installPenguinLetters({ base: ko, text: messages }), [messages]);
```

Both functions return a function that puts everything back.

## What it leaves alone

- A translation that is not wider than the original (`확인` → `OK`).
- Elements with anything other than plain text inside (an icon next to the label, a link inside a sentence). Wrap the label in a `<span>` if you want it handled.
- Anything outside `include`, and anything inside `exclude`.
- A text that maps to two different originals (`Fermer` for both `닫기` and `종료`). Mark those with the attribute.

## Options

| Option | Default | |
| --- | --- | --- |
| `base`, `text` | — | Translation files: the original language, and the one on screen. |
| `pairs` | — | `{ "shown text": "original" }`. Wins over the files. |
| `include` | buttons, links, labels, `th`, `legend`, `summary`, headings, `role` button · tab · menuitem | Where to look when matching by dictionary. |
| `exclude` | — | Selector for areas to leave alone. |
| `uppercase` | `true` | Draws in capitals — even heights and no descenders, so stacked rows fill the box. |
| `rows` | auto | Number of rows. Auto picks the one that gives the largest letters. |
| `maxRows` | `3` | Limit for auto. |
| `squeeze` | `0.5` | How far letters may be narrowed. Past this, they get smaller instead. |
| `cellGap` | `0` | Gap between cells, in em of the drawn size. |
| `lineGap` | `0.08` | Gap between rows, in em. |
| `spread` | `0.08` | Short pieces get up to this much letter-spacing to fill their cell. |
| `down` | `false` | Read down each cell before moving to the next, instead of across. |
| `debug` | `false` | Outlines the cells. |

`penguinLetters(element, options)` takes `base` and `text` as strings, plus the layout options from `uppercase` down.

## Things to know

- **Screen readers** get the translation as one normal word. The stacked pieces are hidden from them.
- **Words are cut by letter count**, not by syllable. `PERC / IVEN` is not where a dictionary would hyphenate.
- **It follows changes.** Elements added later are picked up, text rewritten by your framework is laid out again, and the layout is recalculated when the element is resized or a web font finishes loading.
- **Server rendering**: calling it where there is no `document` does nothing.
- **Browsers**: tested on Chromium, Firefox and WebKit. Needs `Intl.Segmenter`.

## Development

```bash
npm run dev    # playground
npm test       # layout tests (node) + browser tests (playwright, three engines)
npm run build  # dist/esm + dist/cjs with type declarations
npm run record # re-record the README GIFs (docs/demo*.gif) — needs ffmpeg
```

## License

MIT
