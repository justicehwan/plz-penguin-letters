# Changelog

Changes that affect people using the library. The newest version is at the top.

## 0.3.0 - 2026-12-04

### Added

- **Messages with values in them.** A message like `{count} items` never matched, because the screen says `3 items`. The library now reads the value off the screen and puts it into the original (`{count}개` → `3개`). Only plain `{name}` slots are handled: plural and select messages (`{count, plural, …}`) and rich-text tags (`<b>`) are still skipped, and can be marked with the `data-penguin-letters` attribute instead.

### Changed

- **It only looks at what changed.** Every change anywhere on the page used to trigger a search of the whole document on the next frame, so a page with text streaming in (a chat answer, a log) searched everything up to 60 times a second. It now checks only the elements that changed and what is inside them, and does nothing at all for changes inside an `exclude`d area.

## 0.2.0 - 2026-12-03

### Fixed

- **React apps could crash.** The library used to take the original text node out of the page. React keeps a reference to that node, so inserting something before it (`{loading && <Spinner />}{label}`) or removing it threw "not a child of this node". The text node now stays where it is and is only emptied.
- **Endless nesting when `include` contains `span`.** The library's own pieces are `span`s, so it huddled its own output again and again. It no longer looks inside a box it made.
- **Letters sticking out by about 1px in Firefox** when a line was narrowed a lot. The width is now checked again after the pieces are on the page.

### Changed

- **One line by default.** `maxRows` now defaults to `1` (it was `3`): a longer translation is narrowed on a single line. Set `maxRows: 2` or `3` to let it stack.
- **How the number of rows is chosen.** It takes the fewest rows that keep the letters at or above `squeeze`, instead of the row count with the largest letters. A line that would get very thin is stacked sooner.
- **Short translations stack as plain lines.** When the translation has four letters or fewer per letter of the original, it is no longer cut into cells (`CO N / FI RM`); it is stacked as lines (`CON / FIRM`).

### Added

- **Alignment.** Lines narrower than the original now follow the element's alignment instead of always sitting in the middle. See [How it decides](./README.md#how-it-decides).
- **`always` option.** Turn it off to huddle only when the longer text would push something or overflow.

## 0.1.0 - 2026-12-03

- First release: `installPenguinLetters()` and `penguinLetters()`.
