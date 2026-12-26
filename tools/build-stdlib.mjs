// Builds the folder that goes into a plantuml/plantuml-stdlib pull request.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LIBRARY, ROOT } from "./plantuml.mjs";

const { version, description } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const repo = "https://github.com/tedlozzo/plantuml-flowgrid";
const out = join(ROOT, "build", "stdlib", "flowgrid");
mkdirSync(out, { recursive: true });
copyFileSync(LIBRARY, join(out, "flowgrid.puml"));
writeFileSync(
  join(out, "README.md"),
  `---
name: flowgrid
display_name: FlowGrid
description: ${description}
author: Ted Lozzo
version: ${version}
release: ${version}
license: Apache-2.0
source: ${repo}
origin: ${repo}
---

FlowGrid draws FlowGrid Recipe Notation (FRN) diagrams.

\`\`\`plantuml
@startuml
!include <flowgrid/flowgrid>
$ingredient(flour, "500 g flour")
$ingredient(water, "350 g water")
$step(dough, "knead", "flour, water", $note="10 min")
$flowgrid()
@enduml
\`\`\`
`,
);
console.log(`Built ${out}`);
