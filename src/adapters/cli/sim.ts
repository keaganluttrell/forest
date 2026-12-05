/**
 * Run a site through the design checks and the growth simulation.
 *
 *   npm run sim                                      # example site, 20 years
 *   npm run sim -- sites/example-backyard/site.ts    # pick a site
 *   npm run sim -- <site> --years 30 --map 5,10,20   # more years, maps at chosen years
 */
import type { Finding, Severity } from "../../domain/pattern.ts";
import { checkLivestock } from "../../domain/livestock-checks.ts";
import { checkSite } from "../../domain/site-checks.ts";
import { placeHerds, placePlantings } from "../../domain/site.ts";
import { renderLegend, renderLivestock, renderMap, renderPlantTable, renderSummary } from "../../sim/render.ts";
import { simulate } from "../../sim/simulate.ts";
import { loadSite } from "../sites/load-site.ts";
import { tsCatalogSource } from "../ts-catalog/index.ts";
import { usdaPlantsSource } from "../usda-plants/index.ts";

/** How each severity prints. */
const LABEL: Record<Severity, string> = { ok: "ok", warn: "warning", conflict: "error" };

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
  const site = await loadSite(args.sitePath);
  const catalog = usdaPlantsSource(tsCatalogSource).load();

  console.log(`\n${site.name}\n${site.description}\n`);

  // Unknown plants, animals, or paddocks stop the run, so the layout checks only run on a fully placed site.
  const placed = placePlantings(site, catalog);
  const { placements } = placed;
  const { herds, errors: herdErrors } = placeHerds(site, catalog);
  const errors = [...placed.errors, ...herdErrors];
  const findings: Finding[] = errors.length ? errors : [...checkSite(site, placements), ...checkLivestock(site, herds, args.years)];
  console.log(`Design checks (${findings.length} findings)`);
  for (const f of findings) console.log(`  [${LABEL[f.severity]}] ${f.message}`);
  if (errors.length) process.exit(1);
  if (!findings.length) console.log("  none");

  // Only for sites with herds, so a site without them prints exactly what it did before.
  if (herds.length) console.log("\n" + renderLivestock(herds, args.years));

  const snapshots = simulate(site, placements, { years: args.years, herds });

  console.log("\nLegend\n" + renderLegend(placements));
  for (const y of args.mapYears) {
    const snap = snapshots[y];
    if (snap) console.log("\n" + renderMap(site, placements, snap));
  }

  const summaryYears = [...new Set([0, 1, 2, 3, 5, 7, 10, 15, 20, 25, 30, 40, 50, args.years])]
    .filter((y) => y <= args.years)
    .sort((a, b) => a - b);
  console.log("\nSummary (shaded = plants getting less light than they need)\n" + renderSummary(site, placements, snapshots, summaryYears));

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
