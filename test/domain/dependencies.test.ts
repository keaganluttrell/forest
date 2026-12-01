/**
 * The dependency rule for ports and adapters:
 *   domain   imports only from domain
 *   ports    import from domain or ports
 *   adapters may import anything in src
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

function importsOf(file: string): string[] {
  const text = readFileSync(file, "utf8");
  const specs = [...text.matchAll(/(?:import|export)[^'"]*?from\s+["']([^"']+)["']/g)].map((m) => m[1] ?? "");
  return specs;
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

test("domain imports nothing outside domain/", () => checkLayer("domain", ["domain"]));
test("ports import only domain/ and ports/", () => checkLayer("ports", ["domain", "ports"]));
