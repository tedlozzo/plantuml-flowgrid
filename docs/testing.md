# Testing

Tests render real diagrams with PlantUML, read the cells back from the SVG and check the geometry. They
do not compare images, because fonts differ between computers.

| File | Checks |
| --- | --- |
| `test/layout.test.mjs` | Each layout rule, text, colors and variable leaks |
| `test/source.test.mjs` | The source row, and that the QR code gives the exact URL |
| `test/servings.test.mjs` | Scaling, rounding and invalid amounts |
| `test/errors.test.mjs` | Every error code. Fails if the source has a code without a test |
| `test/property.test.mjs` | 40 random diagrams: no gaps, no overlaps, no text outside its cell |
| `test/project.test.mjs` | Examples and doc snippets render, and each example has a current SVG and a PNG; docs, versions and the stdlib folder match the source |

There is no line coverage tool for PlantUML macros. The checks above cover every public macro and every
error code instead.

## Run them

```sh
npm test                                  # latest supported PlantUML
PLANTUML_VERSION=1.2025.1 npm test        # oldest supported PlantUML
node --test test/errors.test.mjs          # one file
FLOWGRID_SEED=42 node --test test/property.test.mjs
```

A failing random diagram is printed in full. Copy it into `test/layout.test.mjs` as a permanent test.

Tests run at the same time, in and across files. Keep it that way:

- Do not share files or state between tests. `renderBodies` gives each call its own folder.
- Render several diagrams with one `renderBodies` call. Starting Java is the slowest part.
- In CI, put independent work in separate jobs. The `ci` job collects the results.

## Add a test

```js
test("a step covers its input", async () => {
  const cells = await renderGrid(`
$ingredient(a, "flour")
$step(s, "sift", "a")
$flowgrid()`);
  assert.ok(near(cellWith(cells, "sift").top, cellWith(cells, "flour").top));
});
```

## Support a new PlantUML version

Add its jar's SHA-256 to `tools/plantuml-versions.json`, set `latest`, and run `npm run check`. CI tests
the versions listed in `.github/workflows/ci.yml`. macOS is tested after each merge to `main`, not on pull
requests, because GitHub's macOS runners can queue for a long time.
