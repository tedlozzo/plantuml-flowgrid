# Contributing

Thank you for helping. Bug reports, example recipes, docs and code are all useful.

## Report a bug or suggest an idea

[Open an issue](https://github.com/tedlozzo/plantuml-flowgrid/issues/new/choose). For a bug, include
the diagram source, what you expected and your PlantUML version.

## Change something

1. Pick an issue, or open one first if the change is more than a small fix. Comment that you are
   working on it.
2. Fork the repository and create a branch.
3. Install [Node.js](https://nodejs.org) 22 and a JDK (17 or newer), then run `npm ci`.
4. Make the change, with a test. [docs/testing.md](docs/testing.md) shows how.
5. Run `npm run check`.
6. Open a pull request that says `Closes #N`.

[AGENTS.md](AGENTS.md) has the definition of done and the coding rules. They apply to people and AI
agents alike. You may use AI tools, but you are responsible for understanding what you submit.

## Review and merging

- CI must pass on every pull request.
- [@tedlozzo](https://github.com/tedlozzo), the code owner, reviews and approves every contribution.
- The owner's own pull requests merge when CI is green.
- Pull requests are squash-merged, so write a clear pull request title.

## Recipes

Example recipes must be safe to publish under Apache 2.0:

- Write the steps in your own words. Do not copy instructions, captions, stories or photos.
- If a specific recipe inspired yours, name it and link to it in the pull request.
- Give metric amounts. Add oven temperatures in °C and °F.
- Run `npm run render` and commit the SVG and PNG it creates next to your `.puml` file.
- Cook it if you can, and say whether you did.

## Versions

FlowGrid uses [Semantic Versioning](https://semver.org). The public API is the macros, color variables
and error codes in [docs/notation.md](docs/notation.md). Before 1.0, a minor version may break them.

## License

By contributing, you agree that your work is licensed under the [Apache License 2.0](LICENSE).
Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).
