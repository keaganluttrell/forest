/**
 * The dependency rule for ports and adapters:
 *   domain   imports only from domain
 *   ports    import from domain or ports
 *   sim      imports only from domain or sim (pure and deterministic, like domain)
 *   adapters may import anything in src
 * and src/ holds nothing but those four directories.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";

const SRC = resolve("src");

function tsFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    return d.isDirectory() ? tsFiles(p) : d.name.endsWith(".ts") ? [p] : [];
  });
}

/** Every module specifier in a file: `import ... from`, `export ... from`, `import "x"`, and `import("x")`. */
export function importsIn(text: string): string[] {
  const patterns = [
    /(?:import|export)\s[^'"]*?from\s+["']([^"']+)["']/g,
    /import\s+["']([^"']+)["']/g,
    /import\(\s*["']([^"']+)["']\s*\)/g,
  ];
  return patterns.flatMap((re) => [...text.matchAll(re)].map((m) => m[1] ?? ""));
}

function importsOf(file: string): string[] {
  return importsIn(readFileSync(file, "utf8"));
}

function checkLayer(layer: string, allowed: string[]): void {
  for (const file of tsFiles(join(SRC, layer))) {
    for (const spec of importsOf(file)) {
      if (!spec.startsWith(".")) {
        assert.fail(`${relative(SRC, file)} imports "${spec}". ${layer}/ must not import packages or node built-ins.`);
      }
      const target = relative(SRC, resolve(dirname(file), spec));
      const top = target.split(/[\\/]/)[0] ?? "";
      assert.ok(allowed.includes(top), `${relative(SRC, file)} imports ${target}, but ${layer}/ may only import from ${allowed.join(", ")}/`);
    }
  }
}

test("the import parser finds every import form", () => {
  const text = [
    'import { a } from "./a.ts";',
    'import type { B } from "../ports/b.ts";',
    'export { c } from "./c.ts";',
    'import "../adapters/side-effect.ts";',
    'const m = await import("../adapters/dynamic.ts");',
  ].join("\n");
  assert.deepEqual(importsIn(text).sort(), ["../adapters/dynamic.ts", "../adapters/side-effect.ts", "../ports/b.ts", "./a.ts", "./c.ts"]);
});

test("domain imports nothing outside domain/", () => checkLayer("domain", ["domain"]));
test("ports import only domain/ and ports/", () => checkLayer("ports", ["domain", "ports"]));
test("sim imports only domain/ and sim/", () => checkLayer("sim", ["domain", "sim"]));

test("src/ holds only the domain, ports, adapters, and sim directories, and no files", () => {
  const entries = readdirSync(SRC, { withFileTypes: true });
  assert.deepEqual(entries.filter((d) => !d.isDirectory()).map((d) => d.name), [], "no files at the src/ root");
  assert.deepEqual(entries.filter((d) => d.isDirectory()).map((d) => d.name).sort(), ["adapters", "domain", "ports", "sim"]);
});
