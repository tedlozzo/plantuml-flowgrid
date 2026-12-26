// Renders examples/*.puml to docs/images/*.svg.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, renderFiles } from "./plantuml.mjs";

const dir = join(ROOT, "examples");
const files = readdirSync(dir).filter((name) => name.endsWith(".puml"));
await renderFiles(
  files.map((name) => join(dir, name)),
  join(ROOT, "docs", "images"),
);
console.log(`Rendered ${files.length} examples to docs/images`);
