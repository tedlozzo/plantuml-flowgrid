// Lints src/flowgrid.puml. Each rule prevents a bug that PlantUML reports badly or not at all.
import { readFileSync } from "node:fs";
import { LIBRARY } from "./plantuml.mjs";

/** Returns a list of "line: message" problems. */
export function lint(source) {
  const problems = [];
  const lines = source.split("\n");
  let locals = null;
  let globals = new Set();
  lines.forEach((line, i) => {
    const report = (message) => problems.push(`${i + 1}: ${message}`);
    if (line !== line.trimEnd()) report("trailing whitespace");
    if (line.length > 120) report("line is longer than 120 characters");
    if (/[^\x20-\x7e]/.test(line)) report("use ASCII only");

    const definition = line.match(/^!(function|procedure) (\$\w+)\((.*)\)$/);
    if (definition) {
      const [, , name, params] = definition;
      if (!name.startsWith("$fg_") && !lines[i - 1]?.startsWith("'")) {
        report(`public macro ${name} needs a comment above it`);
      }
      locals = new Set([...params.matchAll(/(\$\w+)/g)].map((m) => m[1]));
    } else if (/^!end(function|procedure)$/.test(line)) {
      locals = null;
    }

    const assignment = line.match(/^!(local )?(\$\w+) \??= (.*)$/);
    if (assignment) {
      const [, isLocal, name, value] = assignment;
      if (!locals) globals.add(name);
      else if (isLocal) locals.add(name);
      else if (!locals.has(name) && !globals.has(name)) {
        report(`${name} is not declared with !local, so it would leak into the user's diagram`);
      }
      // PlantUML miscounts arguments when several nested calls meet an operator.
      const calls = value.match(/\$fg_\w+\(/g) ?? [];
      if (calls.length > 2) report("too many nested calls; use !local variables");
    }
  });
  globals = new Set([...globals].filter((name) => !/^\$(FG_|fg_)/.test(name)));
  for (const name of globals) problems.push(`0: global ${name} must start with $fg_ or $FG_`);
  return problems;
}

if (import.meta.filename === process.argv[1]) {
  const problems = lint(readFileSync(LIBRARY, "utf8"));
  for (const problem of problems) console.error(`src/flowgrid.puml:${problem}`);
  process.exitCode = problems.length ? 1 : 0;
}
