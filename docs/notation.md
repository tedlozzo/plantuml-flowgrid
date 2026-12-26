# FlowGrid Recipe Notation (FRN)

FRN writes a process that starts with many inputs and ends with one result, such as a recipe, as a
grid. This page defines how to read a grid and how to write one.

## Read a grid

1. Each **row** starts with one ingredient, on the left.
2. Each **cell to the right** is a step. It uses everything directly to its left.
3. **Time runs left to right.** A step can start when all cells to its left are done.
4. Full-width rows at the top are **preparation**, such as heating the oven.
5. Small text in a cell is a **note**, such as a time or a temperature.

| Shape in the grid | Meaning |
| --- | --- |
| Height of a step | Which ingredients it involves |
| Shared vertical edge | "Is used by" |
| Cells above each other with no shared step yet | Can be done in parallel |
| Last cell on the right | The finished result |

Column width only fits the text. It does not show duration.

## Write a grid

```plantuml
@startuml
!include https://raw.githubusercontent.com/tedlozzo/plantuml-flowgrid/main/src/flowgrid.puml
$prep("Heat oven to 220°C")
$ingredient(flour, "500 g flour")
$ingredient(water, "350 g water")
$ingredient(oil, "2 tbsp olive oil")
$step(dough, "knead", "flour, water", $note="10 min")
$step(bread, "bake", "dough, oil", $note="20 min")
$flowgrid()
@enduml
```

| Macro | What it does |
| --- | --- |
| `$ingredient(id, "label", $note="...")` | Adds a row. |
| `$input(id, "label", $note="...")` | The same, for processes that are not recipes. |
| `$step(id, "label", "id, id", $note="...")` | Adds a step that uses earlier ingredients or steps. |
| `$prep("label")` | Adds a full-width row at the top. |
| `$serves(4, $for=6)` | Shows the servings and scales the amounts in braces. `$for` is optional. |
| `$source("label", $qr="https://...")` | Adds a full-width row at the bottom, and optionally a QR code. |
| `$flowgrid()` | Draws the grid. Call it once, last. |

`$note` is optional. `\n` in a label or note starts a new line.

### Rules

- Ids are unique. Use letters, digits and `_`.
- A step can only use ids defined above it.
- Each id is used by at most one step. This keeps every step a single rectangle.
- Rows are ordered by use, so you can declare ingredients in any order.

### When one ingredient goes into two steps

Give each part its own row and say how much it is:

```plantuml
@startuml
!include https://raw.githubusercontent.com/tedlozzo/plantuml-flowgrid/main/src/flowgrid.puml
$ingredient(sugar1, "100 g sugar", $note="of 150 g")
$ingredient(yolks, "3 egg yolks")
$ingredient(sugar2, "50 g sugar", $note="the rest")
$ingredient(whites, "3 egg whites")
$step(cream, "beat until pale", "sugar1, yolks")
$step(meringue, "whip to peaks", "sugar2, whites")
$step(batter, "fold", "cream, meringue")
$flowgrid()
@enduml
```

FRN cannot show loops, conditions, or a prepared mixture that is split between two later steps. For a
split mixture, draw two grids.

## Scale a recipe

Write each amount in braces, and say how many people the recipe serves:

```plantuml
@startuml
!include https://raw.githubusercontent.com/tedlozzo/plantuml-flowgrid/main/src/flowgrid.puml
$serves(4, $for=6)
$ingredient(beef, "{500} g minced beef")
$ingredient(oil, "{1 1/2} tbsp olive oil")
$step(browned, "brown", "beef, oil", $note="8 min")
$flowgrid()
@enduml
```

- This draws `750 g minced beef` and `2 1/4 tbsp olive oil`. Without `$for`, amounts stay as written.
- Amounts can be `500`, `1.5`, `1/2` or `1 1/2`, in ingredients, steps, notes and preparation rows.
- Scaled amounts are rounded: to 5 from 100 up, to 1 from 10 up, and to a common fraction below 10.
  The smallest is `1/8`.
- **Text without braces does not change.** Leave times, temperatures and pan sizes without braces.
  They do not grow in step with the servings, so check them yourself when you cook a much larger batch.

## Share a grid as an image

Say where the recipe comes from, so people who see the image can find it:

```plantuml
scale 1080 width
$source("example.com/bolognese", $qr="https://example.com/bolognese")
```

- The source row is part of the grid, so it stays when the image is copied. The QR code is below the
  grid. `$qr` is optional.
- Export a PNG. `scale 1080 width` makes it 1080 pixels wide, which suits most social networks.
- Scan the code from the final post before you publish. Short addresses give codes that are easier to
  scan.

## Colors

Set these variables above the `!include`:

| Variable | Default | Colors |
| --- | --- | --- |
| `$FG_INPUT_FILL` | `#FFF8E7` | Ingredient cells |
| `$FG_STEP_FILL` | `#E3F0FB` | Step cells |
| `$FG_PREP_FILL` | `#EEEEEE` | Preparation rows |
| `$FG_SOURCE_FILL` | `#FFFFFF` | Source row |
| `$FG_BORDER` | `#444444` | Lines |
| `$FG_TEXT` | `#111111` | Labels |
| `$FG_NOTE_TEXT` | `#555555` | Notes |

## Other languages

Labels can be in any language. `$serves` writes two English phrases, which you can replace above the
`!include`. `#` stands for the number:

| Variable | Default |
| --- | --- |
| `$FG_SERVES_WORDS` | `Serves #` |
| `$FG_ORIGINAL_WORDS` | `(original recipe serves #)` |

Grids always run from left to right.

## Errors

When the input is wrong, the diagram is replaced by a red box that lists every problem.

| Code | Problem | Fix |
| --- | --- | --- |
| E01 | Empty id | Give the ingredient or step an id. |
| E02 | Id defined twice | Rename one of them. |
| E03 | Empty input in a step | Remove the extra comma. |
| E04 | Unknown input | Define the id above the step, or fix the spelling. |
| E05 | Input used by two steps | Split it into two rows, as shown above. |
| E06 | Nothing to draw | Add an ingredient and a step above `$flowgrid()`. |
| E07 | Empty source | Give `$source` a text. |
| E08 | Text in braces is not an amount | Write a number, such as `{500}`, `{1.5}` or `{1 1/2}`. |
| E09 | Invalid servings | Use whole numbers above 0. |

## Credit

FRN is inspired by the recipe summary tables, or Tabular Recipe Notation, that Michael Chu has
published at [Cooking For Engineers](https://www.cookingforengineers.com/) since 2004. FlowGrid is an
independent project. It is not affiliated with or endorsed by Michael Chu or Cooking For Engineers.
