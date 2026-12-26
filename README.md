# FlowGrid for PlantUML

[![CI](https://github.com/tedlozzo/plantuml-flowgrid/actions/workflows/ci.yml/badge.svg)](https://github.com/tedlozzo/plantuml-flowgrid/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

Draw a whole recipe, or any process that turns many inputs into one result, as a single compact grid.

![Brownie recipe as a grid: ingredients on the left, steps to the right](docs/images/brownies.svg)

Rows are ingredients. Each cell to the right is a step that uses everything directly to its left. The
notation is called **FlowGrid Recipe Notation (FRN)**.

## Use it

You need PlantUML 1.2025.1 or newer. There is nothing to install:

```plantuml
@startuml
!include https://raw.githubusercontent.com/tedlozzo/plantuml-flowgrid/main/src/flowgrid.puml
title Pizza dough

$ingredient(flour, "500 g flour")
$ingredient(yeast, "3 g dry yeast")
$ingredient(water, "325 g water")
$ingredient(salt, "10 g salt")

$step(dough, "mix", "flour, yeast, water")
$step(kneaded, "knead", "dough, salt", $note="10 min")
$step(risen, "rest", "kneaded", $note="2 h")

$flowgrid()
@enduml
```

If your editor blocks remote includes, download [`src/flowgrid.puml`](src/flowgrid.puml) and include
the local file.

It works for more than food. See the [release pipeline example](examples/ci-pipeline.puml).

## Learn more

- [Notation and macro reference](docs/notation.md)
- [Examples](examples)
- [llms.txt](llms.txt): a short description of FRN for AI assistants
- [Roadmap](docs/roadmap.md)

## Contribute

Bug reports, recipes and code are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) or a
[good first issue](https://github.com/tedlozzo/plantuml-flowgrid/labels/good%20first%20issue).

## Credit and license

FRN is inspired by Michael Chu's recipe tables at
[Cooking For Engineers](https://www.cookingforengineers.com/). This is an independent project, not
affiliated with or endorsed by them.

Created by Ted Lozzo. [Apache License 2.0](LICENSE).
