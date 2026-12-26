import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { LIBRARY, renderBodies, renderFiles } from "../tools/plantuml.mjs";
import { cellWith, near, renderGrid } from "./grid.mjs";

const GRID = `$ingredient(a, "alpha")\n$ingredient(b, "beta")\n$step(s, "mix", "a, b")`;
const URL = "https://example.com/recipes/brownies?from=instagram&size=2";

function readQr(png) {
  const { data, width, height } = PNG.sync.read(png);
  return jsQR(new Uint8ClampedArray(data), width, height)?.data;
}

describe("source", { concurrency: true }, () => {
  test("the source is a full-width row attached to the bottom of the grid", async () => {
    const cells = await renderGrid(`${GRID}\n$source("example.com/brownies")\n$flowgrid()`);
    const source = cellWith(cells, "example.com/brownies");
    const [beta, mix] = ["beta", "mix"].map((t) => cellWith(cells, t));
    assert.ok(near(source.top, beta.bottom) && near(source.top, mix.bottom));
    assert.ok(near(source.left, beta.left) && near(source.right, mix.right));
  });

  test("a long source widens the grid", async () => {
    const text = `example.com/${"long-name-".repeat(8)}`;
    const cells = await renderGrid(`${GRID}\n$source("${text}")\n$flowgrid()`);
    const source = cellWith(cells, text);
    assert.ok(source.texts[0].right <= source.right);
    assert.ok(near(source.right, cellWith(cells, "mix").right));
  });

  test("no QR code is drawn unless asked for", async () => {
    const [svg] = await renderBodies([`${GRID}\n$source("example.com")\n$flowgrid()`]);
    assert.ok(!svg.includes("<image"));
  });

  test("the QR code in an Instagram-sized PNG gives the exact URL", async () => {
    const dir = mkdtempSync(join(tmpdir(), "flowgrid-qr-"));
    try {
      const body = `${GRID}\n$source("example.com/brownies", $qr="${URL}")\n$flowgrid()`;
      const sizes = { plain: "", instagram: "scale 1080 width\n" };
      const files = Object.entries(sizes).map(([name, scale]) => {
        const file = join(dir, `${name}.puml`);
        writeFileSync(file, `@startuml\n!include ${LIBRARY}\n${scale}${body}\n@enduml\n`);
        return file;
      });
      await renderFiles(files, dir, "png");
      for (const name of Object.keys(sizes)) {
        assert.equal(readQr(readFileSync(join(dir, `${name}.png`))), URL, name);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
