# FlowGrid for PlantUML

[![CI](https://github.com/tedlozzo/plantuml-flowgrid/actions/workflows/ci.yml/badge.svg)](https://github.com/tedlozzo/plantuml-flowgrid/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

Draw a whole recipe, or any process that turns many inputs into one result, as a single compact grid.

![Spaghetti Bolognese as a grid: 11 ingredients on the left, 6 steps to the right](examples/bolognese.svg)

Rows are ingredients. Each cell to the right is a step that uses everything directly to its left. The
notation is called **FlowGrid Recipe Notation (FRN)**.

## Use it

You need PlantUML 1.2025.1 or newer. There is nothing to install:

```plantuml
@startuml
!include https://raw.githubusercontent.com/tedlozzo/plantuml-flowgrid/main/src/flowgrid.puml
title Spaghetti Bolognese

$serves(4)
$ingredient(oil, "{1} tbsp olive oil")
$ingredient(onion, "{1} onion", $note="diced")
$ingredient(carrot, "{1} carrot", $note="diced")
$ingredient(celery, "{1} celery stalk", $note="diced")
$ingredient(garlic, "{2} garlic cloves", $note="chopped")
$ingredient(beef, "{500} g minced beef")
$ingredient(paste, "{2} tbsp tomato paste")
$ingredient(tomatoes, "{400} g canned tomatoes")
$ingredient(stock, "{150} ml beef stock")
$ingredient(pasta, "{400} g spaghetti")
$ingredient(cheese, "{50} g Parmesan", $note="grated")

$step(soft, "soften", "oil, onion, carrot, celery", $note="8 min")
$step(browned, "brown", "soft, garlic, beef", $note="8 min")
$step(sauce, "simmer", "browned, paste, tomatoes, stock", $note="45 min, low heat")
$step(cooked, "boil in salted water", "pasta", $note="until al dente")
$step(tossed, "toss", "sauce, cooked")
$step(served, "top", "tossed, cheese")

$flowgrid()
@enduml
```

If your editor blocks remote includes, download [`src/flowgrid.puml`](src/flowgrid.puml) and include
the local file.

### Two more to cook tonight

| Baked feta pasta | Banana oat pancakes |
| --- | --- |
| ![Baked feta pasta as a grid](examples/baked-feta-pasta.svg) | ![Banana oat pancakes as a grid](examples/banana-pancakes.svg) |
| [Source](examples/baked-feta-pasta.puml) | [Source](examples/banana-pancakes.puml) |

### Cook for more people

Write amounts in braces, and change one number. `$serves(4, $for=6)` turns `{500} g minced beef` into
`750 g minced beef`. See [Scale a recipe](docs/notation.md#scale-a-recipe).

### Share it

`$source` adds your address to the grid, and a QR code that opens the recipe. Both stay with the image
when it is reposted. See [Share a grid as an image](docs/notation.md#share-a-grid-as-an-image).

```plantuml
$source("example.com/bolognese", $qr="https://example.com/bolognese")
```

It works for more than food. See the [release pipeline example](examples/ci-pipeline.puml).

## Recipes

**[FlowGrid Recipes](https://tedlozzo.github.io/flowgrid-recipes/)** is a collection of recipes drawn with this library.
Suggest a dish or add your own in the [recipe repository](https://github.com/tedlozzo/flowgrid-recipes).

## Learn more

- [Notation and macro reference](docs/notation.md)
- [Examples](examples)
- [llms.txt](llms.txt): a short description of FRN for AI assistants
- [Planned work](https://github.com/tedlozzo/plantuml-flowgrid/milestones)

## Contribute

Bug reports, recipes and code are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) or a
[good first issue](https://github.com/tedlozzo/plantuml-flowgrid/labels/good%20first%20issue).

## Credit and license

FRN is inspired by Michael Chu's recipe tables at
[Cooking For Engineers](https://www.cookingforengineers.com/). This is an independent project, not
affiliated with or endorsed by them.

Created by Ted Lozzo. Copyright 2026 Fedir Lozovyi. [Apache License 2.0](LICENSE).
