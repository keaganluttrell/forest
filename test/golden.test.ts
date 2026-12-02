/**
 * Golden snapshot: the sim's full output for the example site. Plan 004
 * recorded it; plan 005 regenerated it for the yield → shaded / first harvest
 * change, and plan 006 for maypop's height (15 → 8 ft). Compared against
 * golden.test.ts.snapshot.
 *
 * To regenerate (only when a change to the sim's output is intended):
 *   node --import tsx --test --test-update-snapshots test/golden.test.ts
 */
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { toSite } from "../src/adapters/sites/load-site.ts";
import { tsCatalogSource } from "../src/adapters/ts-catalog/index.ts";
import { placePlantings } from "../src/domain/site.ts";
import { simulate } from "../src/sim/simulate.ts";
import exampleInput from "../sites/example-backyard/site.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CLI = "src/adapters/cli/sim.ts";

/** Strings are stored as they are, so the snapshot reads like the terminal. */
const asText = { serializers: [(v: unknown): string => String(v)] };

function runCli(args: string[]): string {
  return execFileSync(process.execPath, ["--import", "tsx", CLI, ...args], { cwd: ROOT, encoding: "utf8" });
}

test("npm run sim (default args) prints the same output", (t) => {
  t.assert.snapshot(runCli([]), asText);
});

test("the example site over 50 years with maps prints the same output", (t) => {
  t.assert.snapshot(runCli(["sites/example-backyard/site.ts", "--years", "50", "--map", "0,5,10,20,30,50"]), asText);
});

test("simulate(example, 50 years) produces the same state every year", (t) => {
  const example = toSite(exampleInput);
  const { placements } = placePlantings(example, tsCatalogSource.load());
  const snapshots = simulate(example, placements, { years: 50 });
  // One JSON line per year's events and per plant, so a diff points at the year and plant that changed.
  const lines = snapshots.flatMap((s) => [JSON.stringify({ year: s.year, events: s.events }), ...s.plants.map((p) => JSON.stringify(p))]);
  t.assert.snapshot(lines.join("\n"), asText);
});
