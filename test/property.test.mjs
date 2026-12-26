// Random process trees must always give a gapless grid of rectangles with readable text.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { renderBodies } from "../tools/plantuml.mjs";
import { near, parseGrid } from "./grid.mjs";

const SEED = Number(process.env.FLOWGRID_SEED ?? 20261226);
const DIAGRAMS = 40;
const WORDS = [
  "Wm",
  "illicit",
  "MIX",
  "flour",
  "WWWW",
  "350°F",
  "whisk",
  "a",
  "crème brûlée",
  "塩",
];

function randomSource(seed) {
  let state = seed >>> 0;
  return (n) => {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

function randomDiagram(random) {
  const lines = [];
  // Two of three diagrams have times, from seconds of work to a night in the fridge.
  const timed = random(3) > 0;
  const open = [];
  const label = () => Array.from({ length: 1 + random(4) }, () => WORDS[random(10)]).join(" ");
  const inputs = 1 + random(9);
  for (let i = 0; i < inputs; i++) {
    lines.push(`$ingredient(n${i}, "${label()}")`);
    open.push(`n${i}`);
  }
  let steps = 0;
  while (steps === 0 || open.length > 1) {
    const used = Array.from({ length: 1 + random(Math.min(3, open.length)) }, () => {
      return open.splice(random(open.length), 1)[0];
    });
    const note = random(2) ? `, $note="${label()}"` : "";
    const minutes = timed && random(3) ? `, $minutes=${[1, 8, 45, 720][random(4)]}` : "";
    lines.push(`$step(s${steps}, "${label()}", "${used.join(", ")}"${note}${minutes})`);
    open.push(`s${steps++}`);
  }
  return { body: `${lines.join("\n")}\n$flowgrid()`, nodes: inputs + steps };
}

const area = (c) => (c.right - c.left) * (c.bottom - c.top);

describe("random diagrams", { concurrency: true }, () => {
  test(`${DIAGRAMS} random diagrams tile their rectangle (seed ${SEED})`, async () => {
    const random = randomSource(SEED);
    const diagrams = Array.from({ length: DIAGRAMS }, () => randomDiagram(random));
    (await renderBodies(diagrams.map((d) => d.body))).forEach((svg, i) => {
      const { body, nodes } = diagrams[i];
      const cells = parseGrid(svg);
      assert.equal(cells.length, nodes, body);

      const frame = {
        left: Math.min(...cells.map((c) => c.left)),
        right: Math.max(...cells.map((c) => c.right)),
        top: Math.min(...cells.map((c) => c.top)),
        bottom: Math.max(...cells.map((c) => c.bottom)),
      };
      const covered = cells.reduce((sum, c) => sum + area(c), 0);
      assert.ok(Math.abs(covered / area(frame) - 1) < 0.001, `gap or overlap in:\n${body}`);

      cells.forEach((a, j) => {
        for (const b of cells.slice(j + 1)) {
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          assert.ok(x <= 0 || y <= 0 || near(x, 0) || near(y, 0), `overlap in:\n${body}`);
        }
        assert.ok(a.texts.length > 0, `cell without text in:\n${body}`);
        for (const t of a.texts) {
          assert.ok(t.right <= a.right, `"${t.text}" overflows its cell in:\n${body}`);
        }
      });
    });
  });
});
