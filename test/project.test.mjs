// Keeps the source, docs, examples and release files in step with each other.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { lint } from "../tools/lint-puml.mjs";
import { LIBRARY, ROOT, renderBodies, renderFiles } from "../tools/plantuml.mjs";
import { allText, parseGrid } from "./grid.mjs";

const read = (...path) => readFileSync(join(ROOT, ...path), "utf8");
const examples = readdirSync(join(ROOT, "examples")).filter((f) => f.endsWith(".puml"));

describe("project files", { concurrency: true }, () => {
  test("every example renders as a grid", async () => {
    const dir = mkdtempSync(join(tmpdir(), "flowgrid-examples-"));
    try {
      const paths = examples.map((f) => join(ROOT, "examples", f));
      await renderFiles(paths, dir);
      for (const file of examples) {
        const svg = readFileSync(join(dir, file.replace(/puml$/, "svg")), "utf8");
        assert.ok(parseGrid(svg).length > 2, file);
        assert.ok(!svg.includes("FlowGrid E0"), file);
        const image = (type) => join(ROOT, "examples", file.replace(/puml$/, type));
        const hint = `${file}: run "npm run render" and commit the images`;
        assert.ok(existsSync(image("svg")) && existsSync(image("png")), hint);
        assert.equal(allText(readFileSync(image("svg"), "utf8")), allText(svg), hint);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("every FRN block in the docs renders", async () => {
    const bodies = ["README.md", "docs/notation.md", "llms.txt"].flatMap((file) =>
      [...read(file).matchAll(/@startuml\n!include .*flowgrid.*\n([\s\S]*?)@enduml/g)].map(
        (m) => m[1],
      ),
    );
    assert.ok(bodies.length >= 3);
    const svgs = await renderBodies(bodies);
    for (const [i, svg] of svgs.entries()) assert.ok(parseGrid(svg).length > 1, bodies[i]);
  });

  test("every public macro is documented and used in an example", async () => {
    const macros = [...read("src", "flowgrid.puml").matchAll(/^!procedure (\$(?!fg_)\w+)/gm)];
    const names = macros.map((m) => m[1]);
    assert.deepEqual(names, [
      "$ingredient",
      "$input",
      "$step",
      "$prep",
      "$serves",
      "$source",
      "$flowgrid",
    ]);
    const sources = examples.map((f) => read("examples", f)).join("\n");
    for (const name of names) {
      assert.ok(read("docs", "notation.md").includes(`${name}(`), `${name} in docs/notation.md`);
      assert.ok(sources.includes(`${name}(`), `${name} in examples/`);
    }
  });

  test("the library and package versions match", async () => {
    const { version } = JSON.parse(read("package.json"));
    assert.ok(read("src", "flowgrid.puml").includes(`!$FG_VERSION = "${version}"`));
  });

  test("the stdlib folder is built from the library", async () => {
    execFileSync("node", [join(ROOT, "tools", "build-stdlib.mjs")]);
    assert.equal(
      read("build", "stdlib", "flowgrid", "flowgrid.puml"),
      readFileSync(LIBRARY, "utf8"),
    );
    assert.match(read("build", "stdlib", "flowgrid", "README.md"), /^---\nname: flowgrid\n/);
  });

  test("the linter catches leaks, missing docs and nested calls", async () => {
    assert.equal(lint("!procedure $x()\n!$leak = 1\n!endprocedure").length, 2);
    assert.equal(lint("!$other = 1").length, 1);
    assert.equal(lint("!$fg_a = $fg_b($fg_c($fg_d(1)))").length, 1);
    assert.deepEqual(lint(readFileSync(LIBRARY, "utf8")), []);
  });
});
