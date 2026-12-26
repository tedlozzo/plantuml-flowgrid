# Distribution

Goal: `!include <flowgrid/flowgrid>` works in the tools that PlantUML users already have.

## Why the standard library comes first

PlantUML editors, plugins and servers bundle PlantUML, and PlantUML bundles its
[standard library](https://github.com/plantuml/plantuml-stdlib). One accepted pull request reaches them
as they update. The alternative, a remote `!include`, is blocked in some places:

| Where | Remote `!include` | Standard library |
| --- | --- | --- |
| Local PlantUML and editor plugins | Works with PlantUML's default security profile | Works |
| Kroki | Blocked in its default `SECURE` mode ([docs](https://docs.kroki.io/kroki/setup/configuration/)) | Works (checked with C4 on kroki.io, December 2026) |
| Company servers | Depends on the server's [security profile](https://plantuml.com/security) | Works |

## PlantUML standard library

Follow its [contribution guide](https://github.com/plantuml/plantuml-stdlib/blob/master/CONTRIBUTING.md):

1. Release FlowGrid and run `npm run stdlib`.
2. Fork `plantuml/plantuml-stdlib` and copy `build/stdlib/flowgrid` to `stdlib/flowgrid`.
3. Add a FlowGrid section with an example to its root `README.md`.
4. Run its `./gradlew runSpm`, and test with a locally built PlantUML jar.
5. Open the pull request from the owner's account. Show the Bolognese and the pipeline examples: general
   process diagrams matter more to PlantUML users than recipes.

Before that, ask on the [PlantUML forum](https://forum.plantuml.net) whether a grid library is welcome.
The maintainers decide, and may say no.

## Other places

| Place | What to do | When |
| --- | --- | --- |
| [PlantUML forum](https://forum.plantuml.net) | Show the library and ask for feedback | After 0.1 |
| [plantuml.com external links](https://plantuml.com/external-links) | Ask the maintainers. The page describes no submission process | After the stdlib decision |
| GitHub topics `plantuml`, `diagrams-as-code`, `recipes` | Set on this repository | Done |
| [awesome-plantuml](https://github.com/Voronenko/awesome-plantuml) | Open a pull request. Low priority: last updated in 2019 | After 0.1 |
| Kroki | Nothing extra. It gets the library through PlantUML | After the stdlib release |

## Similar tools

[Recipe Grid](https://mossblaser.github.io/recipe_grid) (Python),
[Recipe Flow](https://community.obsidian.md/plugins/recipe-flow) (Obsidian),
[RecipeTables](https://recipetables.com) and [GridRecipe](https://gridrecipe.com) (web) also draw recipe
tables. FlowGrid is for people who keep diagrams as text next to their code and docs.
