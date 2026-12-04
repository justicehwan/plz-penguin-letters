**English** · [한국어](./README.ko.md)

<div align="center">

  <img src="./docs/penguin-pair.png" width="560" alt="Four rough sketches in two columns. Left, with letters: a button stretched by the word SAVE shoves its neighbour through the edge of the screen, tearing it; below, the same screen intact with SAVE stacked in two rows inside a button of the original size. Right, the same two scenes with four penguins instead of letters: standing in a row they tear the screen, huddled head to head they fit." />

</div>

<p align="center"><sub>Before the huddle, and after. Left: the letters. Right: what they are thinking.</sub></p>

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

**Contents**

- [The problem](#the-problem)
- [The penguin solution](#the-penguin-solution)
- [More huddles](#more-huddles)
- [Usage](#usage)
- [How it decides](#how-it-decides)
- [Options](#options)
  - [How many rows (`maxRows`)](#how-many-rows-maxrows)
  - [How thin (`squeeze`, `fill`)](#how-thin-squeeze-fill)
  - [Where to look (`include`, `exclude`, `always`)](#where-to-look-include-exclude-always)
- [Who gets to roam free](#who-gets-to-roam-free)
- [Seeing what it did](#seeing-what-it-did)
- [The serious part](#the-serious-part)
- [FAQ](#faq)
- [Changelog](#changelog)
- [Development](#development)
- [License](#license)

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

&nbsp;

## The problem

You design a screen in one language. Everything fits. Then the German translation arrives.

`Settings` was eight letters. `Einstellungen` is thirteen. `FAQ` was three, and the French for it is `Foire aux questions`. The button grows, the tab bar falls off the screen, the table header shoves its column into the next postcode.

Most people fix this with flexible layouts, shorter copy, or a long meeting. We asked the penguins.

&nbsp;

## The penguin solution

Emperor penguins survive the Antarctic winter by huddling: thousands of them, shoulder to shoulder, in a space that should not hold thousands of penguins.

Letters can do that too.

The translation is drawn in the exact box the original word took. It is narrowed until it fits, and it keeps the full height of the original, so the letters get tall and thin rather than small. If you let it, it also stacks into rows, with each letter of the original word as one cell.

```
FAQ           →   FOIRE AUX QUESTIONS          one line, very thin   (default)

FAQ           →   FOI RE  AUX
(3 letters)        QUE STI ONS                 maxRows: 2
```

Not one letter is dropped, and not one pixel moves.

&nbsp;

## More huddles

**Tabs** — five tabs before, five tabs after. `Benachrichtigungen` is in there too, all 18 letters.

<img src="./docs/demo-tabs.gif" width="760" alt="A tab bar. Before: longer translations push the last tabs off the edge. After: all five tabs stay where they were, in thinner letters." />

**Table headers** — the columns have not moved. They have never been so calm.

<img src="./docs/demo-table.gif" width="760" alt="A table. Before: longer headers widen the columns until the last one is cut off. After: the columns do not move." />

**One big word, stacked (`maxRows: 3`, cells outlined)** — a look inside the huddle.

<img src="./docs/demo-word.gif" width="760" alt="The word FAQ at 120px. Each of its three letters is a cell, and Foire aux questions, Häufig gestellte Fragen and Câu hỏi thường gặp are stacked inside them." />

**Lucky cuts (`maxRows: 2`)** — words are cut by counting letters, not by reading them. Sometimes the count lands exactly on a syllable: `Hi` becomes `BON / JOUR`, `SER / VUS` and `XIN / CHÀO`.

<img src="./docs/demo-lucky.gif" width="760" alt="The word Hi at 120px, switched to French, German and Vietnamese. With two rows allowed, Bonjour is stacked as BON over JOUR, Servus as SER over VUS, and Xin chào as XIN over CHÀO." />

&nbsp;

## Usage

There are three ways to tell it what the original word was.

### 1. Translation files

```js
installPenguinLetters({ base: en, text: fr });
```

The two files are matched by key (nested keys are fine). When a button shows `Enregistrer` and the same key in `en.json` says `Save`, the button gets the footprint of `Save`.

When the language changes, call it again with the new file. The previous install cleans up after itself.

Messages with values in them work too. If the screen says `12 éléments sélectionnés`, the files say `{count} éléments sélectionnés` and `{count} selected`, it reads the `12` off the screen and uses `12 selected` as the footprint.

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

const undo = penguinLetters(element, { base: "FAQ", text: "Foire aux questions", maxRows: 2 });
```

### React

There is no React package. Penguins travel light.

```tsx
useEffect(() => installPenguinLetters({ base: en, text: messages }), [messages]);
```

With next-intl, `messages` is `useMessages()`, and `base` is the original language's file passed down from a server component.

Both functions return a function that puts everything back and lets the letters spread out again.

&nbsp;

## How it decides

For every element it handles, in this order:

1. **The box.** The original word is laid out invisibly, in the element's own font. That box is the footprint, and it is the only thing that takes up space.
2. **The height.** The font size is chosen so the letters are exactly as tall as the original's ink, from the top of the tallest stroke to the bottom of the lowest.
3. **The rows.** One row is tried first. If the letters would have to be narrower than `squeeze`, and `maxRows` allows it, a second row is tried, then a third. The fewest rows that keep the letters at or above `squeeze` win.
4. **Cells or lines.** With more than four letters of translation per letter of the original, each original letter becomes a cell and the pieces are stacked inside it (`FOI RE AUX / QUE STI ONS`). With fewer, cells would hold one or two letters each, so it stacks plain lines instead (`ENREG / ISTRER`).
5. **The width.** One narrowing ratio is used for the whole word: the one that makes the widest piece fit. Shorter pieces get a little letter-spacing (`spread`) instead of being stretched.
6. **The side.** Pieces in cells sit in the middle of their cell. Plain lines narrower than the original follow the element: `text-align` for headings, padded buttons and links inside a sentence; for a bare label inside a button, the side its neighbours are on (next to the icon, or centred if it is alone).

&nbsp;

## Options

It works with no options at all. Every option applies to the whole page.

| Option | Value | Default | Meaning |
| --- | --- | --- | --- |
| `base`, `text` | object | none | Translation files: the original language, and the one on screen |
| `pairs` | object | none | `{ "shown text": "original" }`. Wins over the files |
| `include` | CSS selector | buttons, links, labels, `th`, `legend`, `summary`, headings, `role` button · tab · menuitem | Which elements are looked up in the dictionary |
| `exclude` | CSS selector | none | Elements matching this, and everything inside them, are left alone |
| `always` | boolean | `true` | Huddle even when there is room to grow |
| `maxRows` | number | `1` | How many rows it may stack |
| `rows` | number | auto | Force an exact number of rows |
| `squeeze` | 0 – 1 | `0.5` | How narrow letters may get before another row is tried |
| `fill` | boolean | `true` | Keep the full height; letters get thin instead of small |
| `uppercase` | boolean | `true` | Draw in capitals |
| `spread` | number (em) | `0.08` | Letter-spacing short pieces may get to fill their cell |
| `lineGap` | number (em) | `0.08` | Gap between rows |
| `cellGap` | number (em) | `0` | Gap between cells |
| `down` | boolean | `false` | Read down each cell, then move to the next |
| `debug` | boolean | `false` | Outline the cells |

```js
installPenguinLetters({ base: en, text: fr, maxRows: 2, exclude: ".editor, [contenteditable]" });
```

`penguinLetters(element, options)` takes `base` and `text` as strings, plus everything from `maxRows` down.

### How many rows (`maxRows`)

The same word three times, with only `maxRows` changed. `T&C` is three letters; the German for it is `Allgemeine Geschäftsbedingungen`, thirty-one.

<img src="./docs/demo-rows.gif" width="760" alt="The label T&C drawn three times side by side, switched between French, German and Vietnamese. With maxRows 1 the translation is one very thin line. With maxRows 2 it is two rows. With maxRows 3 the German one takes three rows and the letters are almost their natural width." />

| | `T&C` → `Allgemeine Geschäftsbedingungen` | Narrowed to |
| --- | --- | --- |
| `maxRows: 1` (default) | `ALLGEMEINE GESCHÄFTSBEDINGUNGEN` on one line. Reads like a barcode, but it is one word on one line | 0.13 |
| `maxRows: 2` | `ALLGE MEINE  GESC / HÄFTSB EDING UNGEN` | 0.44 |
| `maxRows: 3` | `ALLG EME INE /  GES CHÄF TSB / EDIN GUN GEN` | 0.96 |

A row is added only while the letters are still narrower than `squeeze`. The French `Conditions générales` stops at two rows even with `maxRows: 3`, because two rows already bring it to 0.61.

One line is the default because it is the least surprising. Stacking is where the library gets its name; turn it on when you want to see it.

`rows` skips the choice and forces a number.

### How thin (`squeeze`, `fill`)

`squeeze` is the limit that triggers another row: `0.5` means "if one line would be narrower than half its natural width, try two". With `maxRows: 1` there is no other row to try, so the line simply gets as thin as it must.

`fill` keeps the letters at the full height of the original. Turn it off and the limit becomes a hard one: letters stop narrowing at `squeeze` and get smaller instead, which leaves the word shorter than its neighbours.

`uppercase` is on because capitals have even heights and no descenders, so they fill the box. With lowercase, a `g` or `y` takes height away from every other letter.

### Where to look (`include`, `exclude`, `always`)

`include` is a selector for the elements that are looked up in the dictionary. Only elements that hold plain text directly are handled, so if your buttons wrap their label (`<button><span>Save</span></button>`), add the wrapper:

```js
installPenguinLetters({ base: en, text: fr, include: "button, a, h1, h2, h3, span" });
```

The wider the selector, the more gets huddled. `p` and `div` will catch whole sentences.

`always: false` huddles only when the longer text would actually push a neighbour, grow a visible box, or overflow. A heading with empty space to its right is then left alone.

&nbsp;

## Who gets to roam free

- A translation that is not wider than the original (`Cancel` → `Hủy`). Short penguins roam free.
- Elements with anything other than plain text inside (an icon next to the label, a link inside a sentence). Wrap the label in a `<span>` and add `span` to `include` if you want it huddled too.
- Plural, select and rich-text messages (`{count, plural, …}`, `<b>{name}</b>`). It can't work out which branch is on screen; mark those with the attribute.
- Anything outside `include`, and anything inside `exclude`.
- A text that maps to two different originals (`Fermer` for both `Close` and `Quit`). It can't guess; mark those with the attribute.

&nbsp;

## Seeing what it did

`debug: true` outlines every cell, so you can see who stands where.

Each handled element also gets a marker you can read in the inspector:

```html
<span data-penguin-plan="3x2 57.1px 0.60">
```

That is cells × rows, the font size, and the narrowing ratio.

&nbsp;

## The serious part

The idea is playful. The implementation is not kidding.

- **It does not fight your framework.** The original text node stays in the page, so React can keep updating it, inserting next to it and removing it. When the text changes, the huddle is redone.
- **It follows changes, and only the changes.** Elements added later are picked up, and a huddle is recalculated when its element is resized or a web font finishes loading. When something changes it looks at that spot only, so text streaming into a chat does not make it search the whole page. Put such areas in `exclude` and it does nothing for them at all.
- **Screen readers** get the translation as one normal word. The pieces are hidden from them.
- **Server rendering**: calling it where there is no `document` does nothing.
- **Tested** on Chromium, Firefox and WebKit. Needs `Intl.Segmenter`.
- **Words are cut by letter count**, not by syllable. `FOI / RE` is not where a dictionary would hyphenate. Penguins do not hyphenate.

&nbsp;

## FAQ

**Should I use this in production?**
On a headline or a big button, it looks surprisingly intentional. On 14px body text, ask your designer first.

**Is it readable at 14px?**
The letters get very thin. They are all there. We counted.

&nbsp;

## Changelog

What changed in each version is in [CHANGELOG.md](./CHANGELOG.md). The newest version is at the top.

&nbsp;

## Development

```bash
npm run dev    # playground
npm test       # layout tests (node) + browser tests (playwright, three engines)
npm run build  # dist/esm + dist/cjs with type declarations
npm run record # re-record the README GIFs (docs/demo*.gif) — needs ffmpeg
```

&nbsp;

## License

MIT. No penguins were squeezed. The letters volunteered.
