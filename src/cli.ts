/**
 * Run a site through the design checks and the growth simulation.
 *
 *   npm run sim                                      # example site, 20 years
 *   npm run sim -- sites/example-backyard/site.ts    # pick a site
 *   npm run sim -- <site> --years 30 --map 5,10,20   # more years, maps at chosen years
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { checkSite } from "./sim/checks.ts";
import { renderLegend, renderMap, renderPlantTable, renderSummary } from "./sim/render.ts";
import { simulate } from "./sim/simulate.ts";
import type { Site } from "./types.ts";

interface Args {
  sitePath: string;
  years: number;
  mapYears: number[];
}

function parseArgs(argv: string[]): Args {
  const args: Args = { sitePath: "sites/example-backyard/site.ts", years: 20, mapYears: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--years") args.years = Number(argv[++i]);
    else if (a === "--map") args.mapYears = (argv[++i] ?? "").split(",").map(Number);
    else if (a === "--help" || a === "-h") {
      console.log("usage: npm run sim -- [site.ts] [--years N] [--map y1,y2,...]");
      process.exit(0);
    } else args.sitePath = a;
  }
  if (!Number.isInteger(args.years) || args.years < 1) throw new Error("--years must be a positive integer");
  if (args.mapYears.length === 0) args.mapYears = [0, Math.min(5, args.years), args.years];
  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const mod = (await import(pathToFileURL(resolve(args.sitePath)).href)) as { default: Site };
  const site = mod.default;

  console.log(`\n${site.name}\n${site.description}\n`);

  const findings = checkSite(site);
  console.log(`Design checks (${findings.length} findings)`);
  for (const f of findings) console.log(`  [${f.severity}] ${f.message}`);
  if (findings.some((f) => f.severity === "error" && f.message.includes("unknown plant"))) process.exit(1);
  if (!findings.length) console.log("  none");

  const snapshots = simulate(site, { years: args.years });

  console.log("\nLegend\n" + renderLegend(site));
  for (const y of args.mapYears) {
    const snap = snapshots[y];
    if (snap) console.log("\n" + renderMap(site, snap));
  }

  const summaryYears = [...new Set([0, 1, 2, 3, 5, 7, 10, 15, 20, 25, 30, 40, 50, args.years])]
    .filter((y) => y <= args.years)
    .sort((a, b) => a - b);
  console.log("\nSummary (yield = sum of each plant's 0–1 yield index)\n" + renderSummary(site, snapshots, summaryYears));

  const last = snapshots[args.years]!;
  console.log(`\nPlants at year ${args.years}\n` + renderPlantTable(last));

  console.log("\nEvents");
  for (const snap of snapshots) {
    for (const e of snap.events) if (!e.startsWith("Planted")) console.log(`  year ${snap.year}: ${e}`);
  }
  console.log();
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
