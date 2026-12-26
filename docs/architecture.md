# Architecture

`src/flowgrid.puml` is written in PlantUML's preprocessor language, so it runs wherever PlantUML runs
and needs no custom build.

## How a grid is drawn

1. **Collect.** `$ingredient` and `$step` store each node: label, note, depth and the ingredient rows
   it covers. A step's depth is one more than its deepest input. Its rows are its inputs' rows, joined.
2. **Scale.** `$fg_scale_all` replaces amounts in braces. The preprocessor only has integers, so amounts
   are stored in thousandths.
3. **Check.** Mistakes are collected as `E..` errors. If there are any, only the errors are drawn.
4. **Lay out.** `$fg_layout` numbers the rows and sizes the columns. Rows are numbered in order of use,
   so the rows of one step are always adjacent.
5. **Draw.** `$fg_draw_grid` writes an SVG sprite and shows it in a `label`. A QR code from `$source` uses
   PlantUML's `<qrcode:...>` and sits in the same label.

Because each node is used at most once, the nodes form trees. That is why each step is one rectangle
and the grid has no gaps.

## Decisions

| Decision | Reason |
| --- | --- |
| Macros, not a Java diagram type | We found no plugin API for diagram types in PlantUML. Macros work in unmodified PlantUML and can join its standard library. |
| SVG sprite, not a Creole or Salt table | Those tables cannot merge cells downward. |
| Rectangles drawn as `path` | PlantUML's default sprite parser ignores `rect`. |
| Text aligned left | The default sprite parser ignores `text-anchor`. |
| Estimated text width | The preprocessor cannot measure text. Estimates assume DejaVu Sans, a wide font. |
| Each id used once | A shared input would need a cell that is not a rectangle. |
| Oldest version 1.2025.1 | Version 1.2025.0 fails to draw the example. |

Data is stored in global variables named `$fgv_<field>_<id>`, because older PlantUML versions have few
ways to change structured data.
