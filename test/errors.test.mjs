import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { LIBRARY, renderBodies } from "../tools/plantuml.mjs";
import { allText } from "./grid.mjs";

const CASES = {
  E01: ['$ingredient("", "flour")', "empty id for 'flour'"],
  E02: ['$ingredient(a, "x")\n$ingredient(a, "y")', "id 'a' is defined twice"],
  E03: ['$ingredient(a, "x")\n$step(s, "mix", "a,")', "step 's' has an empty input"],
  E04: ['$step(s, "mix", "ghost")', "step 's' uses 'ghost', which is not defined above it"],
  E05: [
    '$ingredient(a, "x")\n$step(s, "mix", "a")\n$step(t, "bake", "a")',
    "'a' is used by both 's' and 't'",
  ],
  E06: ["", "nothing to draw"],
  E07: ['$ingredient(a, "x")\n$source(" ")', "$source needs a text"],
  E08: ['$ingredient(a, "{some} salt")', "'some' is not an amount"],
  E09: ['$ingredient(a, "x")\n$serves(0)', "servings must be whole numbers above 0"],
  E10: [
    '$ingredient(a, "x")\n$step(s, "mix", "a", $minutes="1.5")',
    "step 's' has minutes '1.5'; write a whole number above 0",
  ],
};

describe("errors", { concurrency: true }, () => {
  test("every error code explains itself in the diagram", async () => {
    const svgs = await renderBodies(Object.values(CASES).map(([body]) => `${body}\n$flowgrid()`));
    Object.entries(CASES).forEach(([code, [, message]], i) => {
      assert.ok(allText(svgs[i]).includes(`FlowGrid ${code}: `), `${code}: ${allText(svgs[i])}`);
      assert.ok(allText(svgs[i]).includes(message), `${code}: ${allText(svgs[i])}`);
      assert.ok(!svgs[i].includes("<path"), `${code} must not draw a partial grid`);
    });
  });

  test("a step cannot use itself", async () => {
    const [svg] = await renderBodies(['$ingredient(a, "x")\n$step(s, "mix", "a, s")\n$flowgrid()']);
    assert.match(allText(svg), /E04/);
  });

  test("all problems are listed at once", async () => {
    const [svg] = await renderBodies([
      '$ingredient("", "x")\n$step(s, "mix", "ghost")\n$flowgrid()',
    ]);
    assert.match(allText(svg), /E01[\s\S]*E04/);
  });

  test("every error code in the source has a test here", async () => {
    const codes = new Set(readFileSync(LIBRARY, "utf8").match(/\bE\d\d\b/g));
    assert.deepEqual([...codes].sort(), Object.keys(CASES));
  });
});
