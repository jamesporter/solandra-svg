// Smoke test for the built, publishable package in `package/`.
//
// Guards the npm artifact (not the source): it checks that both the ESM and
// CJS builds resolve, expose the public API, and can actually render an SVG.
// Run after `pnpm build:package`. Exits non-zero on any failure so CI catches
// a broken publish before it ships.

import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { createRequire } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import { dirname, join } from "node:path"

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, "..")
const require = createRequire(join(root, "package/package.json"))

// The named exports every consumer relies on; if any go missing the build,
// the entry points, or the `exports` map are broken.
const expectedExports = [
  "SolandraSvg",
  "Path",
  "Text",
  "Group",
  "Attributes",
  "Transform",
  "LinearGradient",
  "RadialGradient",
  "v",
  "c",
]

const failures = []

function check(label, condition) {
  if (condition) {
    console.log(`  ✓ ${label}`)
  } else {
    console.log(`  ✗ ${label}`)
    failures.push(label)
  }
}

function assertModule(label, mod) {
  console.log(`\n${label}`)
  for (const name of expectedExports) {
    check(`exports ${name}`, typeof mod[name] !== "undefined")
  }

  if (typeof mod.SolandraSvg === "function") {
    try {
      const s = new mod.SolandraSvg(100, 100, 1)
      s.strokedPath().moveTo([0, 0]).lineTo([1, 1])
      const svg = s.image
      check(
        "renders an <svg> containing a <path>",
        svg.includes("<svg") && svg.includes("<path"),
      )
    } catch (e) {
      check(`renders without throwing (${e.message})`, false)
    }
  }
}

const esm = await import(pathToFileURL(join(root, "package/esm/index.js")).href)
assertModule("ESM build (package/esm/index.js)", esm)

const cjs = require("solandra-svg")
assertModule("CJS build (package/cjs/index.js)", cjs)

// The two builds must present the same public surface.
console.log("\nParity")
const esmKeys = new Set(Object.keys(esm))
const cjsKeys = new Set(Object.keys(cjs))
const missingInCjs = [...esmKeys].filter((k) => !cjsKeys.has(k))
const missingInEsm = [...cjsKeys].filter((k) => !esmKeys.has(k))
check(
  `ESM and CJS expose the same exports${
    missingInCjs.length || missingInEsm.length
      ? ` (esm-only: ${missingInCjs.join(", ")}, cjs-only: ${missingInEsm.join(
          ", ",
        )})`
      : ""
  }`,
  missingInCjs.length === 0 && missingInEsm.length === 0,
)

// These scripts live inside the built package, so importing "solandra-svg"
// exercises the public exports map. Keep their output away from the originals.
console.log("\nQuick start")
const examples = join(root, "package/examples")
const readme = readFileSync(join(root, "package/README.md"), "utf8")
const agentGuide = readFileSync(join(root, "package/llm.md"), "utf8")
check(
  "README contains the tested sketch",
  readme.includes(readFileSync(join(examples, "ribbon.mjs"), "utf8").trim()),
)
check("npm README links resolve outside GitHub", !readme.includes("](./"))
check(
  "AI agent guide contains the tested rosette sketch",
  agentGuide.includes(readFileSync(join(examples, "rosette.mjs"), "utf8").trim()),
)
const output = mkdtempSync(join(tmpdir(), "solandra-sketches-"))
try {
  for (const name of ["ribbon", "rosette", "tiles", "plot"]) {
    execFileSync(process.execPath, [join(examples, name + ".mjs")], {
      cwd: output,
    })
    const drawing = readFileSync(join(output, name + ".svg"), "utf8")
    const preview = readFileSync(join(examples, name + ".svg"), "utf8")
    check(name + " matches the gallery preview", drawing === preview)
  }
} finally {
  rmSync(output, { recursive: true, force: true })
}

if (failures.length > 0) {
  console.error(`\n✗ Package verification failed: ${failures.length} check(s).`)
  process.exit(1)
}
console.log("\n✓ Package verification passed.")
