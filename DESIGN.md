# Cally design

Cally helps friends find a date. Most people meet it once, on a phone, from a group chat, and want to
be done in under a minute. The design starts from `docs/cal-design-reference.md`: black, white and
greys, Cal Sans headings, Inter text, 12px cards, 8px controls, soft shadows. This file says what Cally
keeps, what it changes and what it adds. Where the two differ, this file wins.

Tokens are CSS custom properties in `src/styles/tokens.css`. Components are in `src/ui/`.

## Principles

1. **The calendar is the picture.** It is the only strong shape on a page. No illustrations, gradients
   or decorative icons compete with it.
2. **Darker means more people can come.** This holds for one person's answer, for a whole group and for
   the chosen date. Nothing else uses a large black area, except the one primary button.
3. **Never shade alone.** Every state also has a glyph, a pattern, a border style or a word.
4. **Unanswered is not busy.** Silence looks empty. Busy looks like an answer.
5. **Say it once.** One calendar on a page, one list of dates, one way to each link. Before adding
   something, look for where the page already says it. Fold away what most people will not need.

## Colour

Text needs 4.5:1. Input edges, icons and other parts needed to understand a control need 3:1 (WCAG 2.2
AA). Ratios are calculated with the WCAG formula and rounded to two decimals.

| Token                          | Value                | Use                                  | Contrast                       |
| ------------------------------ | -------------------- | ------------------------------------ | ------------------------------ |
| `--ink`                        | `#000000`            | Headings, primary button, focus ring | 21 on white, 19.09 on muted    |
| `--ink-hover`                  | `#292929`            | Primary button, hovered              | 14.55 with white text          |
| `--text`                       | `#292929`            | Body text                            | 14.55 on white, 13.23 on muted |
| `--text-secondary`             | `#595959`            | Hints, captions, legend              | 7.00 on white, 6.37 on muted   |
| `--text-faint`                 | `#6b6b6b`            | Placeholders, days not on offer      | 5.33 on white, 4.85 on muted   |
| `--line-control`               | `#858585`            | Input borders, unanswered border     | 3.69 on white, 3.35 on muted   |
| `--line`                       | `#e5e5e5`            | Card edges, dividers                 | 1.26 on white: decoration only |
| `--surface`, `--surface-muted` | `#ffffff`, `#f4f4f4` | Cards, page background               |                                |
| Segmented control track        | `#e5e5e5`            | Behind the options                   | 11.55 with `--text`            |

The selected segment has a 1px black border (16.67 against the track), because white on the track is
too faint to show a choice. Disabled controls are exempt from WCAG contrast but still use
`--text-faint`.

Light theme only. In forced colours mode the glyphs, dashed borders and words carry every state.

## Type

- **Headings:** Cal Sans 400, only at 24px or larger. Display 40 to 64px, h1 32 to 48px, h2 24px.
- **Everything else:** Inter. h3 20px/500, body 16px/400, labels and buttons 14px/500, captions 12px.
- Weights are 400 and 500. Line height is 1.5 for text, 1.1 for large headings.
- Inputs are 16px, so iOS does not zoom the page when one is focused.
- Dates and counts in tiles use tabular figures.
- Both fonts are served by Cally itself. Nothing is requested from a font service.

## Space, shape and depth

- Space: 4, 8, 12, 16, 20, 24, 32, 48, 96px (`--space-1` to `--space-24`).
- Radius: 6px tiles, 8px controls, 12px cards, 100px badges.
- Cards sit on the muted page with `--shadow-card`. Dialogs use `--shadow-raised`. Nothing else has a
  shadow, apart from the selected segment.
- One column up to 768px. Forms are at most 680px wide, pages 1200px.
- On phones the page gutter is 8px and card padding 16px. That is what lets seven 44px days fit across
  a 360px screen. Dialogs use the same two figures, because the edit form has a calendar in it.
- Every control is at least 44px by 44px. Calendar cells touch, and the gap is drawn inside them, so a
  drag never falls between two days.

## Motion

- 120ms for colour and press, 200ms for a dialog opening, with `--ease-out`. Nothing loops except the
  spinner in a busy button.
- Buttons shrink to 97% and day tiles to 94% while pressed. This replaces the grey tap flash.
- Painting, keyboard moves and changing month are instant.
- Hover styles apply only to devices that can hover. Reduced motion turns all movement off.

## Focus

A 2px black ring with a 2px gap. Inside the black final card `--focus` becomes white. A focused tile
also gets a white inner ring and sits above its neighbours. Never remove the ring without a replacement.

## Answers

Use `<AnswerMark>` next to a word, or a `.tile` with `data-look`. They look the same in the painting
grid and the results.

| State            | Fill             | Edge             | Glyph | Why it cannot be mistaken   | Contrast                         |
| ---------------- | ---------------- | ---------------- | ----- | --------------------------- | -------------------------------- |
| **Free**         | Solid `#1a1a1a`  | Solid, same      | Tick  | The only dark tile          | White on fill 17.40              |
| **Maybe**        | Diagonal stripes | Solid `#595959`  | Tilde | The only patterned tile     | Black on the darker stripe 13.62 |
| **Busy**         | Flat `#ececec`   | Solid `#a3a3a3`  | Cross | A filled tile with a cross  | `#595959` on fill 5.93           |
| **Not answered** | White            | Dashed `#858585` | None  | The only dashed, empty tile | Text 14.55, edge 3.69            |

- The busy edge (2.52 on white) and fill do not reach 3:1. The cross is what identifies it.
- A picked date in the setup calendar is solid black without a glyph. It means "on offer", not "free",
  and the two never share a screen. A day not picked has a light solid edge.
- Days that cannot be used are plain faint numbers with no tile. Today is underlined.
- In words, always "free", "maybe", "busy" and "not answered". Never "available", "no" or "pending".

### Painting

There is no mode to choose first. A tap moves a day on: free, maybe, busy, not answered. A drag gives
the first day its next answer and carries that to the rest. The row of buttons above, with the marks in
them, sets every date at once and doubles as the key. On touch a sideways drag paints and an up or down
drag scrolls the page. Once a sideways drag has begun it can move in any direction. Arrow keys move,
Space or Enter does what a tap does, Shift with an arrow paints along the way, and the calendar is one
Tab stop.

Three 44px targets do not fit in a 45px day. Day parts therefore use a table with a row for each date
and columns for the day, morning, afternoon and evening.

## Results

Each date in the ranking starts with a tile such as "4/5": how many can come, out of everyone.
`heatLevel(canCome, total)` gives its shade for `data-heat`. "Can come" is free plus maybe.

| Step | Who can come      | Fill      | Text      | Contrast |
| ---- | ----------------- | --------- | --------- | -------- |
| 0    | Nobody            | `#ffffff` | `#595959` | 7.00     |
| 1    | Under a quarter   | `#ececec` | `#000000` | 17.78    |
| 2    | A quarter or more | `#d0d0d0` | `#000000` | 13.62    |
| 3    | Half or more      | `#a3a3a3` | `#000000` | 8.33     |
| 4    | Three quarters    | `#595959` | `#ffffff` | 7.00     |
| 5    | Everyone          | `#000000` | `#ffffff` | 21       |

Steps 0 and 5 are exact: one missing person is never rounded up to everyone. Always print the count in
the tile, because neighbouring steps are hard to tell apart on their own.

Name people rather than only counting them, and name the exceptions first: "Ben busy, Tom not
answered" beside 3/5 says who to talk to. Opening the row names everyone.

## The final date

When the host decides, the date moves to the top in the inverted card (`<Card tone="final">`): black,
white text, the date in Cal Sans at h1 size. It is the only black card in Cally and appears only once
there is a decision.

## Group link and private link

Sending the wrong one gives away someone's place, so they differ in more than their label
(`<CopyField>`).

|         | Group link                | Private link                         |
| ------- | ------------------------- | ------------------------------------ |
| Surface | White card with a shadow  | Flat grey card                       |
| Icon    | People                    | Key                                  |
| Action  | Share or copy, primary    | Copy only, secondary                 |
| Says    | Send this to your friends | Only for you, and what it gives away |

The group link is one press in the header. The private link is folded under "Use another device", so
nobody meets it while looking for the other. Never offer the share sheet for the private link.

## Components

| Component                        | Notes                                                                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`, `ButtonLink`           | One primary per view. `busy` keeps focus and ignores presses.                                                                                           |
| Destructive button               | White with a black edge, black when hovered. The verb and a confirming dialog carry the warning, since there is no red. Never next to a primary button. |
| `Field`, `TextInput`, `TextArea` | Visible label. Mark what is optional, not what is required. Errors sit under the control.                                                               |
| `Segmented`                      | Two to four short choices. Native radio buttons.                                                                                                        |
| `Card`, `Badge`, `Page`          |                                                                                                                                                         |
| `Notice`                         | `polite` for news, `alert` for failures. Keep it mounted so it is announced.                                                                            |
| `Disclosure`                     | Native `<details>`. One line that says what is inside, with the answer in it if it is short.                                                            |
| `Dialog`                         | Native `<dialog>`. Put the way out first. It does not close on an outside tap, which could lose edits.                                                  |
| `MonthGrid`, `useDragPaint`      | Weeks start on Monday. Several months make one calendar, cut to the weeks in use. The caller decides what a day looks like and says.                    |

## Words

- UK English, short sentences, the words a friend would use. No exclamation marks, emoji or jargon.
- Buttons say what happens: "Create event", "Copy private link", not "Submit" or "OK".
- Errors say what to do next, and say whether the work is safe: "Your event was not created. Nothing
  you typed is lost."
- Dates are "Sat 9 Jan" where space is short and "Saturday 9 January 2027" elsewhere. Ranges use "to".
- Never blame or rush people who have not answered.

## Where Cally departs from the reference

| Reference                               | Cally                                | Why                                                                 |
| --------------------------------------- | ------------------------------------ | ------------------------------------------------------------------- |
| `#898989` secondary text                | `#595959`                            | 3.50:1 on white fails AA. 7.00 passes AAA.                          |
| `#898989` placeholders                  | `#6b6b6b`                            | The same failure.                                                   |
| `#e0e0e0` input borders                 | `#858585`                            | 1.32:1 hides where an input is. Controls need 3:1.                  |
| Soft grey focus shadow, outline removed | Solid 2px ring on everything         | The shadow is too faint for keyboard users.                         |
| `#e5e7eb` borders                       | `#e5e5e5`                            | The original has a blue tint. Cally is strictly neutral.            |
| White pages with grey sections          | Grey page with white cards           | Cally is nearly all working surface, as on Cal.com's booking pages. |
| 14px inputs                             | 16px                                 | iOS zooms into anything smaller.                                    |
| Selected dates in `#e0e0e0`             | Solid black                          | 1.32:1 does not show a choice.                                      |
| Links with a bottom border              | Native underline                     | It copes with wrapped lines and forced colours.                     |
| 24px phone gutter, 20px card padding    | 8px and 16px                         | Seven 44px days have to fit across 360px.                           |
| 96px sections                           | 48px, and 96px only on the home page | Event pages are tools, read on phones.                              |
| Gaps of 8px between targets             | Calendar cells touch                 | Gaps would break a drag. Each cell is still 44px.                   |
| Breakpoints at 810px and 1200px         | 768px and 1024px                     | Cally has one or two columns and no menu to collapse.               |
| Hamburger menu, testimonial cards       | None                                 | There is nothing to put in them.                                    |
