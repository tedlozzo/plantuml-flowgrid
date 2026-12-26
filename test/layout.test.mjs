import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { renderBodies } from "../tools/plantuml.mjs";
import { allText, cellWith, near, parseGrid, renderGrid } from "./grid.mjs";

const TWO_STEPS = `
$ingredient(a, "alpha")
$ingredient(b, "beta")
$ingredient(c, "gamma")
$step(ab, "join", "a, b")
$step(all, "finish", "ab, c")
$flowgrid()`;

describe("layout", { concurrency: true }, () => {
  test("a step covers exactly the rows of its inputs", async () => {
    const cells = await renderGrid(TWO_STEPS);
    const [a, b, c] = ["alpha", "beta", "gamma"].map((t) => cellWith(cells, t));
    const [join, finish] = ["join", "finish"].map((t) => cellWith(cells, t));
    assert.equal(cells.length, 5);
    assert.ok(near(join.top, a.top) && near(join.bottom, b.bottom));
    assert.ok(near(finish.top, a.top) && near(finish.bottom, c.bottom));
  });

  test("a cell stretches right until it touches the step that uses it", async () => {
    const cells = await renderGrid(TWO_STEPS);
    assert.ok(near(cellWith(cells, "alpha").right, cellWith(cells, "join").left));
    assert.ok(near(cellWith(cells, "gamma").right, cellWith(cells, "finish").left));
  });

  test("rows follow the order of use, not the order of declaration", async () => {
    const cells = await renderGrid(`
$ingredient(a, "alpha")
$ingredient(b, "beta")
$ingredient(c, "gamma")
$step(ac, "join", "c, a")
$step(all, "finish", "ac, b")
$flowgrid()`);
    const tops = ["gamma", "alpha", "beta"].map((t) => cellWith(cells, t).top);
    assert.deepEqual(
      tops,
      [...tops].sort((x, y) => x - y),
    );
  });

  test("preps are full-width rows above the grid", async () => {
    const cells = await renderGrid(`$prep("Heat oven")\n$prep("Line pan")\n${TWO_STEPS}`);
    const [heat, line, a, finish] = ["Heat oven", "Line pan", "alpha", "finish"].map((t) =>
      cellWith(cells, t),
    );
    assert.ok(near(heat.bottom, line.top) && near(line.bottom, a.top));
    assert.ok(near(heat.left, a.left) && near(heat.right, finish.right));
  });

  test("a prep wider than the grid widens the last column", async () => {
    const cells = await renderGrid(`$prep("${"long preparation ".repeat(6)}")\n${TWO_STEPS}`);
    assert.ok(near(cells[0].right, cellWith(cells, "finish").right));
    assert.ok(cells[0].texts[0].right <= cells[0].right);
  });

  test("notes and line breaks stay inside their cell", async () => {
    const cells = await renderGrid(`
$ingredient(a, "alpha\\nsecond line", $note="chopped")
$step(s, "one\\ntwo\\nthree", "a", $note="5 min\\ncovered")
$flowgrid()`);
    assert.deepEqual(
      cellWith(cells, "alpha").texts.map((t) => t.text),
      ["alpha", "second line", "chopped"],
    );
    assert.deepEqual(
      cellWith(cells, "one").texts.map((t) => t.text),
      ["one", "two", "three", "5 min", "covered"],
    );
  });

  test("$input is the same as $ingredient, and ids may have spaces around them", async () => {
    const cells = await renderGrid(`
$input(" src ", "sources")
$step(build, "compile", "  src  ")
$flowgrid()`);
    assert.ok(near(cellWith(cells, "sources").right, cellWith(cells, "compile").left));
  });

  test("unjoined steps are drawn below each other", async () => {
    const cells = await renderGrid(`
$ingredient(a, "alpha")
$ingredient(b, "beta")
$step(x, "first", "a")
$step(y, "second", "b")
$flowgrid()`);
    assert.ok(near(cellWith(cells, "first").bottom, cellWith(cells, "second").top));
  });

  test("special characters are drawn as written", async () => {
    const label = `salt & pepper, 1/2 tsp (350°F) ½ é 塩 #1 50% it's`;
    const cells = await renderGrid(`$ingredient(a, "${label}")\n$step(s, "mix", "a")\n$flowgrid()`);
    assert.equal(cells[0].texts[0].text, label);
    assert.ok(cells[0].texts[0].right <= cells[0].right);
  });

  test("theme variables set before the include win", async () => {
    const body = `$ingredient(a, "alpha")\n$step(s, "mix", "a")\n$flowgrid()`;
    const fills = async (before) =>
      parseGrid((await renderBodies([body], before))[0]).map((c) => c.fill);
    assert.deepEqual(await fills(""), ["#FFF8E7", "#E3F0FB"]);
    assert.deepEqual(await fills('!$FG_STEP_FILL = "#C0FFEE"'), ["#FFF8E7", "#C0FFEE"]);
  });

  test("a user's own variables are not overwritten", async () => {
    const names = ["i", "w", "id", "rest", "label", "p", "s", "text", "count", "line"];
    const [svg] = await renderBodies([
      `${names.map((n) => `!$${n} = "mine_${n}"`).join("\n")}
$ingredient(a, "alpha")
$step(s, "mix", "a")
$flowgrid()
label "${names.map((n) => `$${n}`).join(" ")}" as check`,
    ]);
    assert.ok(allText(svg).includes(names.map((n) => `mine_${n}`).join(" ")));
  });
});
