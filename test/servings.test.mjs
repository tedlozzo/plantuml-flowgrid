import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { renderBodies } from "../tools/plantuml.mjs";
import { allText, renderGrid } from "./grid.mjs";

/** Scales amounts from `base` to `target` servings, all in one diagram. */
async function scale(amounts, base, target) {
  const rows = amounts.map((a, i) => `$ingredient(n${i}, "x{${a}}x")`).join("\n");
  const cells = await renderGrid(`$serves(${base}, $for=${target})\n${rows}\n$flowgrid()`);
  return cells.slice(1).map((c) => c.texts[0].text.slice(1, -1));
}

describe("servings", { concurrency: true }, () => {
  test("amounts of every form are doubled", async () => {
    const amounts = ["500", "1", "1/2", "1 1/2", "1.5", "0.25", "1/3", "2/3", "75"];
    const doubled = ["1000", "2", "1", "3", "3", "1/2", "2/3", "1 1/3", "150"];
    assert.deepEqual(await scale(amounts, 2, 4), doubled);
  });

  test("scaled amounts are rounded to what a cook can measure", async () => {
    const amounts = ["500", "125", "50", "7", "2", "1", "1/4", "1/8"];
    const third = ["165", "42", "17", "2 1/3", "2/3", "1/3", "1/8", "1/8"];
    assert.deepEqual(await scale(amounts, 3, 1), third);
  });

  test("amounts stay as written when the servings do not change", async () => {
    const amounts = ["113", "0.3", "1 3/8"];
    assert.deepEqual(await scale(amounts, 4, 4), amounts);
    const [svg] = await renderBodies([`$ingredient(a, "{113} g butter")\n$flowgrid()`]);
    assert.match(allText(svg), /^113 g butter$/m);
  });

  test("notes and preps scale, times without braces do not", async () => {
    const [svg] = await renderBodies([
      `$prep("Boil {2} l water")
$ingredient(a, "{100} g sugar", $note="of {150} g")
$step(s, "cook", "a", $note="8 min")
$serves(2, $for=6)
$flowgrid()`,
    ]);
    const lines = allText(svg).split("\n");
    for (const line of ["Boil 6 l water", "300 g sugar", "of 450 g", "8 min"]) {
      assert.ok(lines.includes(line), `${line} in ${lines}`);
    }
  });

  test("the servings are shown, with the original when scaled", async () => {
    const svgs = await renderBodies([
      `$serves(4)\n$ingredient(a, "x")\n$flowgrid()`,
      `$serves(4, $for=6)\n$ingredient(a, "x")\n$flowgrid()`,
    ]);
    assert.match(allText(svgs[0]), /^Serves 4$/m);
    assert.match(allText(svgs[1]), /^Serves 6 \(original recipe serves 4\)$/m);
  });

  test("the words can be translated", async () => {
    const before = `!$FG_SERVES_WORDS = "Para # personas"
!$FG_ORIGINAL_WORDS = "(receta original: #)"`;
    const [svg] = await renderBodies(
      [`$serves(4, $for=6)\n$ingredient(a, "arroz")\n$flowgrid()`],
      before,
    );
    assert.match(allText(svg), /^Para 6 personas \(receta original: 4\)$/m);
  });

  test("broken amounts and servings are reported", async () => {
    const bad = ['"{1/0} g"', '"{5"', '"{}"', '"{1 2}"', '"{-1}"'];
    const bodies = bad.map((label) => `$ingredient(a, ${label})\n$flowgrid()`);
    const servings = ["0", '"many"', "4, $for=0"].map(
      (s) => `$ingredient(a, "x")\n$serves(${s})\n$flowgrid()`,
    );
    const svgs = await renderBodies([...bodies, ...servings]);
    svgs.forEach((svg, i) => {
      assert.match(allText(svg), i < bad.length ? /E08/ : /E09/, [...bodies, ...servings][i]);
    });
  });
});
