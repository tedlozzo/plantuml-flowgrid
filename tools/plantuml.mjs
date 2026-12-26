// Runs a pinned, checksum-verified PlantUML jar.
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const LIBRARY = join(ROOT, "src", "flowgrid.puml");

const { latest, versions } = JSON.parse(
  readFileSync(join(ROOT, "tools", "plantuml-versions.json"), "utf8"),
);
export const PLANTUML_VERSION = process.env.PLANTUML_VERSION || latest;

function findJava() {
  const candidates = [
    process.env.JAVA_HOME && join(process.env.JAVA_HOME, "bin", "java"),
    "java",
    "/opt/homebrew/opt/openjdk/bin/java",
    "/usr/local/opt/openjdk/bin/java",
  ].filter(Boolean);
  for (const java of candidates) {
    if (spawnSync(java, ["-version"]).status === 0) return java;
  }
  throw new Error("Java not found. Install a JDK (17 or newer) or set JAVA_HOME.");
}

function verify(file, sha256) {
  const actual = createHash("sha256").update(readFileSync(file)).digest("hex");
  if (actual !== sha256) {
    throw new Error(`Checksum mismatch for ${file}: ${actual}. Delete it if it is in .cache.`);
  }
}

function fetchJar() {
  const sha256 = versions[PLANTUML_VERSION];
  if (!sha256) throw new Error(`No checksum for PlantUML ${PLANTUML_VERSION}`);
  const jar = join(ROOT, ".cache", `plantuml-${PLANTUML_VERSION}.jar`);
  if (!existsSync(jar)) {
    mkdirSync(dirname(jar), { recursive: true });
    const url = `https://github.com/plantuml/plantuml/releases/download/v${PLANTUML_VERSION}/plantuml-${PLANTUML_VERSION}.jar`;
    // Several test processes may get here at once, so only a complete, verified jar gets the name.
    const download = `${jar}.${process.pid}`;
    try {
      execFileSync("curl", ["-sSfL", "--retry", "3", "-o", download, url]);
      verify(download, sha256);
      renameSync(download, jar);
    } finally {
      rmSync(download, { force: true });
    }
  }
  verify(jar, sha256);
  return jar;
}

// Resolved once per process, not once per render.
let command;

/** Renders PlantUML files into outDir. Rejects if PlantUML reports an error. */
export async function renderFiles(files, outDir, format = "svg") {
  command ??= { java: findJava(), jar: fetchJar() };
  const args = ["-Djava.awt.headless=true", "-jar", command.jar, "-charset", "UTF-8"];
  await new Promise((resolve, reject) => {
    execFile(
      command.java,
      [...args, `-t${format}`, "-o", outDir, ...files],
      { maxBuffer: 1 << 26 },
      (error, stdout, stderr) => {
        if (!error) return resolve();
        const log = `${stdout}${stderr}`.replaceAll(/^\tat .*\n/gm, "");
        reject(new Error(`PlantUML failed:\n${log || error.message}`));
      },
    );
  });
}

/**
 * Renders many diagram bodies in one JVM start. Returns one SVG string per body.
 * `before` is inserted above the !include.
 */
export async function renderBodies(bodies, before = "") {
  const dir = mkdtempSync(join(tmpdir(), "flowgrid-"));
  try {
    const files = bodies.map((body, i) => {
      const file = join(dir, `d${i}.puml`);
      writeFileSync(file, `@startuml\n${before}\n!include ${LIBRARY}\n${body}\n@enduml\n`);
      return file;
    });
    await renderFiles(files, dir);
    return files.map((file) => readFileSync(file.replace(/puml$/, "svg"), "utf8"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
