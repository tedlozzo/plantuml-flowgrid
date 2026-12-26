// Reads the drawn grid back out of a PlantUML SVG.
import { renderBodies } from "../tools/plantuml.mjs";

const SCALE_TOLERANCE = 0.6;
const decodeEntities = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");
const attribute = (tag, name) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];

export const near = (a, b) => Math.abs(a - b) < SCALE_TOLERANCE;

/** Returns every cell with its box, fill and texts, in drawing order. */
export function parseGrid(svg) {
  const cells = [];
  for (const [tag] of svg.matchAll(/<path [^>]*>/g)) {
    const points = [...attribute(tag, "d").matchAll(/([\d.]+)[, ]([\d.]+)/g)];
    const xs = points.map((p) => Number(p[1]));
    const ys = points.map((p) => Number(p[2]));
    cells.push({
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys),
      fill: attribute(tag, "fill")?.toUpperCase(),
      texts: [],
    });
  }
  for (const [, tag, text] of svg.matchAll(/(<text [^>]*>)([^<]*)<\/text>/g)) {
    const x = Number(attribute(tag, "x"));
    const y = Number(attribute(tag, "y"));
    const cell = cells.find((c) => x > c.left && x < c.right && y > c.top && y < c.bottom);
    cell?.texts.push({
      text: decodeEntities(text).replaceAll("\u00a0", " "),
      // PlantUML omits textLength for single characters; no glyph is wider than 1 em here.
      right: x + Number(attribute(tag, "textLength") ?? attribute(tag, "font-size")),
      y,
    });
  }
  return cells;
}

export const cellWith = (cells, text) => {
  const cell = cells.find((c) => c.texts[0]?.text === text);
  if (!cell) throw new Error(`No cell "${text}" in ${JSON.stringify(cells.map((c) => c.texts))}`);
  return cell;
};

export const allText = (svg) =>
  [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)]
    .map((m) => decodeEntities(m[1]).replaceAll("\u00a0", " "))
    .join("\n");

export const renderGrid = async (body) => parseGrid((await renderBodies([body]))[0]);
