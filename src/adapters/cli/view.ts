/**
 * Write the 3D growth view of a site as one HTML page (plan 008).
 *
 *   npm run view                                       # example site, 30 years
 *   npm run view -- sites/my-yard/site.ts --years 40   # pick a site and length
 *   npm run view -- <site> --out path/to/page.html     # pick where it goes
 *
 * By default the page goes to out/<site-folder>-view.html (gitignored).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { Finding, Severity } from "../../domain/pattern.ts";
import { checkLivestock } from "../../domain/livestock-checks.ts";
import { checkSite } from "../../domain/site-checks.ts";
import { placeHerds, placePlantings } from "../../domain/site.ts";
import { buildScene } from "../../sim/scene.ts";
import { simulate } from "../../sim/simulate.ts";
import { loadSite } from "../sites/load-site.ts";
import { tsCatalogSource } from "../ts-catalog/index.ts";
import { usdaPlantsSource } from "../usda-plants/index.ts";
import { renderViewHtml } from "../view/html.ts";

const LABEL: Record<Severity, string> = { ok: "ok", warn: "warning", conflict: "error" };

interface Args {
  sitePath: string;
  years: number;
  out: string | null;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { sitePath: "sites/example-backyard/site.ts", years: 30, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--years") args.years = Number(argv[++i]);
    else if (a === "--out") args.out = argv[++i] ?? null;
    else if (a === "--help" || a === "-h") {
      console.log("usage: npm run view -- [site.ts] [--years N] [--out page.html]");
      process.exit(0);
    } else args.sitePath = a;
  }
  if (!Number.isInteger(args.years) || args.years < 1) throw new Error("--years must be a positive integer");
  if (args.out === "") throw new Error("--out needs a path");
  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const site = await loadSite(args.sitePath);
  const catalog = usdaPlantsSource(tsCatalogSource).load();

  // Same gate as `npm run sim`: unknown plants, animals, or paddocks stop the run before anything is written.
  const placed = placePlantings(site, catalog);
  const { placements } = placed;
  const { herds, errors: herdErrors } = placeHerds(site, catalog);
  const errors = [...placed.errors, ...herdErrors];
  const findings: Finding[] = errors.length ? errors : [...checkSite(site, placements), ...checkLivestock(site, herds, args.years)];
  for (const f of findings) console.log(`[${LABEL[f.severity]}] ${f.message}`);
  if (errors.length) process.exit(1);

  const snapshots = simulate(site, placements, { years: args.years, herds });
  const html = renderViewHtml(buildScene(site, placements, snapshots, herds));

  const out = resolve(args.out ?? join("out", `${basename(dirname(resolve(args.sitePath)))}-view.html`));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`Wrote ${out}`);
  console.log("Open it in a browser. It needs internet to load three.js.");
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
