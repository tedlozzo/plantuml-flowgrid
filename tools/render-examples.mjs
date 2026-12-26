// Renders each examples/*.puml to an .svg and a .png next to it.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, renderFiles } from "./plantuml.mjs";

const dir = join(ROOT, "examples");
const names = readdirSync(dir).filter((name) => name.endsWith(".puml"));
const files = names.map((name) => join(dir, name));
await Promise.all(["svg", "png"].map((format) => renderFiles(files, dir, format)));
console.log(`Rendered ${files.length} examples as SVG and PNG`);
