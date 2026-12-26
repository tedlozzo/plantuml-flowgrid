import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { renderBodies } from "../tools/plantuml.mjs";
import { allText, cellWith, near, renderGrid } from "./grid.mjs";

const width = (cell) => cell.right - cell.left;
const DINNER = `
$ingredient(meat, "beef")
$ingredient(pasta, "pasta")
$step(browned, "brown", "meat", $minutes=8)
$step(sauce, "simmer", "browned", $minutes=45)
$step(cooked, "boil", "pasta", $minutes=10)
$step(all, "toss", "sauce, cooked")
$flowgrid()`;

describe("time", { concurrency: true }, () => {
  test("the width of a step is in proportion to its minutes", async () => {
    const cells = await renderGrid(DINNER);
    const perMinute = Object.entries({ brown: 8, simmer: 45, boil: 10 }).map(
      ([label, minutes]) => width(cellWith(cells, label)) / minutes,
    );
    for (const value of perMinute) {
      assert.ok(Math.abs(value / perMinute[0] - 1) < 0.02, `${perMinute}`);
    }
  });

  test("parallel steps end together, and ingredients wait on the left", async () => {
    const cells = await renderGrid(DINNER);
    const [simmer, boil, toss, pasta, beef] = ["simmer", "boil", "toss", "pasta", "beef"].map((t) =>
      cellWith(cells, t),
    );
    assert.ok(near(simmer.right, boil.right) && near(boil.right, toss.left));
    assert.ok(near(pasta.right, boil.left) && near(pasta.left, beef.left));
    assert.ok(boil.left > simmer.left, "the shorter step starts later");
  });

  test("a night in the fridge does not make the grid endless, and texts still fit", async () => {
    const cells = await renderGrid(`
$ingredient(a, "chicken")
$step(b, "marinate", "a", $minutes=720)
$step(c, "fry until golden", "b", $minutes=8)
$flowgrid()`);
    const [long, short] = ["marinate", "fry until golden"].map((t) => cellWith(cells, t));
    // In proportion it would be 90 times as wide.
    assert.ok(width(long) > width(short) && width(long) < 6 * width(short));
    assert.ok(short.texts.every((t) => t.right <= short.right));
  });

  test("whole hours are written as hours", async () => {
    const times = { 60: "60 min", 90: "90 min", 120: "2 h", 360: "6 h" };
    const svgs = await renderBodies(
      Object.keys(times).map(
        (m) => `$ingredient(a, "x")\n$step(s, "chill", "a", $minutes=${m})\n$flowgrid()`,
      ),
    );
    assert.deepEqual(
      svgs.map((svg) => allText(svg).split("\n").at(-1)),
      Object.values(times),
    );
  });

  test("the minutes are written before the note, in any language", async () => {
    const body = `$ingredient(a, "x")\n$step(s, "simmer", "a", $note="low heat", $minutes=45)\n$flowgrid()`;
    const [english] = await renderBodies([body]);
    const [spanish] = await renderBodies([body], '!$FG_MINUTES_WORDS = "# minutos"');
    assert.match(allText(english), /^45 min, low heat$/m);
    assert.match(allText(spanish), /^45 minutos, low heat$/m);
  });
});
