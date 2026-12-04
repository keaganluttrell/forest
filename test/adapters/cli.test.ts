/** The CLI adapters and scripts/verify-sites.ts, run as child processes (plan 005, A3 and A5). */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const BAD_SITES = join(ROOT, "test/fixtures/bad-sites");

/** Run a TypeScript entry point under tsx. Returns the exit code and stdout + stderr. */
function run(script: string, args: string[], cwd = ROOT): { status: number | null; output: string } {
  const r = spawnSync(process.execPath, ["--import", "tsx", script, ...args], { cwd, encoding: "utf8" });
  return { status: r.status, output: r.stdout + r.stderr };
}

test("npm run sim exits 1 on an unknown plant id", () => {
  const r = run("src/adapters/cli/sim.ts", ["test/fixtures/bad-sites/sites/unknown-id/site.ts"]);
  assert.equal(r.status, 1, r.output);
  assert.ok(r.output.includes('unknown plant id "not-a-plant"'), r.output);
});

test("verify-sites fails on a conflict, and reports only the id errors when a site has any", () => {
  const r = run(join(ROOT, "scripts/verify-sites.ts"), [], BAD_SITES);
  assert.equal(r.status, 1, r.output);
  const lines = r.output.split("\n");

  // Each FAIL line is followed by its indented error lines.
  const block = (name: string): string[] => {
    const start = lines.indexOf(`FAIL ${name}`);
    assert.ok(start >= 0, r.output);
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((l) => !l.startsWith("     "));
    return end < 0 ? rest : rest.slice(0, end);
  };

  const outOfBounds = block("out-of-bounds/site.ts");
  assert.ok(outOfBounds.some((l) => l.includes("outside the site")), r.output);

  const unknownId = block("unknown-id/site.ts");
  assert.ok(unknownId.some((l) => l.includes('unknown plant id "not-a-plant"')), r.output);
  assert.ok(!unknownId.some((l) => l.includes("outside the site")), r.output);
});

test("catalog list: every name under Units and Patterns starts in the same column", () => {
  const r = run("src/adapters/cli/catalog.ts", ["list"]);
  assert.equal(r.status, 0, r.output);
  const rows = r.output.split("\n").filter((l) => l.startsWith("  "));
  assert.ok(rows.length > 20, r.output);
  // A row is "  <id><spaces><name>". The name starts after the first run of 2+ spaces past the id.
  const columns = new Set(rows.map((l) => l.search(/(?<=^ {2}\S+ +)\S/)));
  assert.equal(columns.size, 1, r.output);
  assert.ok(!columns.has(-1), r.output);
});

test("catalog show chicken prints its controls-pests-of edge", () => {
  const r = run("src/adapters/cli/catalog.ts", ["show", "chicken"]);
  assert.equal(r.status, 0, r.output);
  assert.ok(r.output.includes("animal, bird, livestock"), r.output);
  assert.ok(r.output.includes("Chicken controls-pests-of Apple"), r.output);
});

test("catalog show cattle prints its toxic-to edges", () => {
  const r = run("src/adapters/cli/catalog.ts", ["show", "cattle"]);
  assert.equal(r.status, 0, r.output);
  assert.ok(r.output.includes("animal, mammal, livestock"), r.output);
  assert.ok(r.output.includes("White oak toxic-to Cattle"), r.output);
  assert.ok(r.output.includes("toxic-to"), r.output);
});

test("catalog show shiitake prints its method, mushroom months, and white oak edge", () => {
  const r = run("src/adapters/cli/catalog.ts", ["show", "shiitake"]);
  assert.equal(r.status, 0, r.output);
  assert.ok(r.output.includes("fungus, log, non-native"), r.output);
  assert.ok(r.output.includes("produces: mushroom (Mar, Apr, May, Jun, Jul, Aug, Sep, Oct)"), r.output);
  assert.ok(r.output.includes("Shiitake acquires-nutrients-from White oak"), r.output);
});

test("npm run view writes the page and says where", () => {
  const dir = mkdtempSync(join(tmpdir(), "forest-view-"));
  const out = join(dir, "page.html");
  const r = run("src/adapters/cli/view.ts", ["--years", "5", "--out", out]);
  assert.equal(r.status, 0, r.output);
  assert.ok(r.output.includes(`Wrote ${out}`), r.output);
  const html = readFileSync(out, "utf8");
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(html.includes("Example backyard"));
  rmSync(dir, { recursive: true });
});

test("npm run view exits 1 on an unknown plant id and writes nothing", () => {
  const dir = mkdtempSync(join(tmpdir(), "forest-view-"));
  const out = join(dir, "page.html");
  const r = run("src/adapters/cli/view.ts", ["test/fixtures/bad-sites/sites/unknown-id/site.ts", "--out", out]);
  assert.equal(r.status, 1, r.output);
  assert.ok(r.output.includes('unknown plant id "not-a-plant"'), r.output);
  assert.ok(!existsSync(out));
  rmSync(dir, { recursive: true });
});
