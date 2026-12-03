**English** · [한국어](./README.ko.md)

<div align="center">

  <img src="./docs/penguin-letters.png" width="340" alt="Two rough sketches. Top: a button stretched by the word SAVE shoves its neighbour through the edge of the screen, tearing it. Bottom: the same screen intact, with SAVE stacked in two rows inside a button the same size as the others." />

</div>

<p align="center"><sub>Before the huddle, and after.</sub></p>

<h1 align="center">Huddle up plz, penguin letters.</h1>

<div align="center">

  <b>A library that keeps your layout intact, however long the translation gets.</b><br />
  Penguins huddle against the cold. Letters huddle against a broken layout, inside the space the original word took.<br />
  <sub>No dependencies · no framework · no letter left behind</sub>

</div>

<p align="center">
  <a href="https://justicehwan.github.io/plz-penguin-letters/"><img src="./docs/demo-button.svg" width="270" alt="▶ Try the live demo" /></a>
</p>

&nbsp;

<div align="center">

  <img src="./docs/demo.gif" width="760" alt="Buttons designed in English, switched to French, German and Vietnamese. Before: the buttons grow and get cut off. With plz-penguin-letters: every button keeps its size, and the letters huddle." />

</div>

&nbsp;

```bash
npm install plz-penguin-letters
```

```js
import { installPenguinLetters } from "plz-penguin-letters";
import en from "./locales/en.json"; // the language the screens were designed in
import fr from "./locales/fr.json"; // the long one

installPenguinLetters({ base: en, text: fr });
```

One line at the top of your app. Your layout will never break again.

## The problem

You design a screen in one language. Everything fits. Then the German translation arrives.

`Settings` was eight letters. `Einstellungen` is thirteen. `FAQ` was three, and the French for it is `Foire aux questions`. The button grows, the tab bar falls off the screen, the table header shoves its column into the next postcode.

Most people fix this with flexible layouts, shorter copy, or a long meeting. We asked the penguins.

## The penguin solution

Emperor penguins survive the Antarctic winter by huddling: thousands of them, shoulder to shoulder, in a space that should not hold thousands of penguins.

Letters can do that too.

Each letter of the original word becomes a cell. The translation is chopped up by letter count, stacked in rows, and narrowed until it fits. The box the word takes up does not change by a single pixel.

```
FAQ           →   FOI RE  AUX
(3 letters)        QUE STI ONS     "Foire aux questions", all of it
```

Not one letter is dropped, and not one pixel moves.

## More huddles

**Tabs** — five tabs before, five tabs after. `Benachrichtigungen` is in there too, all 18 letters.

<img src="./docs/demo-tabs.gif" width="760" alt="A tab bar. Before: longer translations push the last tabs off the edge. After: all five tabs stay where they were, in much smaller letters." />

**Table headers** — the columns have not moved. They have never been so calm.

<img src="./docs/demo-table.gif" width="760" alt="A table. Before: longer headers widen the columns until the last one is cut off. After: the columns do not move." />

**One big word, with the cells outlined** — a look inside the huddle.

<img src="./docs/demo-word.gif" width="760" alt="The word FAQ at 120px. Each of its three letters is a cell, and Foire aux questions, Häufig gestellte Fragen and Câu hỏi thường gặp are stacked inside them." />

## Usage

There are three ways to tell it what the original word was.

### 1. Translation files

```js
installPenguinLetters({ base: en, text: fr });
```

The two files are matched by key (nested keys are fine). When a button shows `Enregistrer` and the same key in `en.json` says `Save`, the button gets the footprint of `Save`.

When the language changes, call it again with the new file. The previous install cleans up after itself.

### 2. Pairs

No translation files? Hand over the pairs yourself — shown text on the left, original on the right.

```js
installPenguinLetters({ pairs: { Enregistrer: "Save", Paramètres: "Settings" } });
```

### 3. An attribute

```html
<span data-penguin-letters="FAQ">Foire aux questions</span>
```

```js
installPenguinLetters();
```

An element with the attribute is always handled, wherever it is.

### One element, by hand

```js
import { penguinLetters } from "plz-penguin-letters";

const undo = penguinLetters(element, { base: "FAQ", text: "Foire aux questions" });
```

### React

There is no React package. Penguins travel light.

```tsx
useEffect(() => installPenguinLetters({ base: en, text: messages }), [messages]);
```

Both functions return a function that puts everything back and lets the letters spread out again.

## Who gets to roam free

- A translation that is not wider than the original (`Cancel` → `Hủy`). Short penguins roam free.
- Elements with anything other than plain text inside (an icon next to the label, a link inside a sentence). Wrap the label in a `<span>` if you want it huddled too.
- Anything outside `include`, and anything inside `exclude`.
- A text that maps to two different originals (`Fermer` for both `Close` and `Quit`). It can't guess; mark those with the attribute.

## Options

Every huddle can be tuned.

| Option | Default | |
| --- | --- | --- |
| `base`, `text` | — | Translation files: the original language, and the one on screen. |
| `pairs` | — | `{ "shown text": "original" }`. Wins over the files. |
| `include` | buttons, links, labels, `th`, `legend`, `summary`, headings, `role` button · tab · menuitem | Where to look when matching by dictionary. |
| `exclude` | — | Selector for areas to leave alone. |
| `uppercase` | `true` | Draws in capitals — even heights and no descenders, so the huddle is tighter. |
| `rows` | auto | Number of rows. Auto picks the one that gives the largest letters. |
| `maxRows` | `3` | Limit for auto. |
| `squeeze` | `0.5` | How narrow letters may get before another row is tried. |
| `fill` | `true` | Fills the full height of the original: letters get tall and thin instead of small. Turn it off to stop narrowing at `squeeze` and shrink instead. |
| `cellGap` | `0` | Gap between cells, in em of the drawn size. |
| `lineGap` | `0.08` | Gap between rows, in em. |
| `spread` | `0.08` | Short pieces get up to this much letter-spacing to fill their cell. |
| `down` | `false` | Read down each cell before moving to the next, instead of across. |
| `debug` | `false` | Outlines the cells, so you can see who stands where. |

`penguinLetters(element, options)` takes `base` and `text` as strings, plus the layout options from `uppercase` down.

## The serious part

The idea is playful. The implementation is not kidding.

- **It follows changes.** Elements added later are picked up, text rewritten by your framework is laid out again, and everything is recalculated when the element is resized or a web font finishes loading.
- **Server rendering**: calling it where there is no `document` does nothing.
- **Tested** on Chromium, Firefox and WebKit, Needs `Intl.Segmenter`.
- **Words are cut by letter count**, not by syllable. `FOI / RE` is not where a dictionary would hyphenate. Penguins do not hyphenate.

## FAQ

**Should I use this in production?**
On a headline or a big button, it looks surprisingly intentional. On 14px body text, ask your designer first.

**Is it readable at 14px?**
The letters get very small. They are all there. We counted.

## Development

```bash
npm run dev    # playground
npm test       # layout tests (node) + browser tests (playwright, three engines)
npm run build  # dist/esm + dist/cjs with type declarations
npm run record # re-record the README GIFs (docs/demo*.gif) — needs ffmpeg
```

## License

MIT. No penguins were squeezed. The letters volunteered.
