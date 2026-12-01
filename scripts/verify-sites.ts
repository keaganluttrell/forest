/**
 * Load every sites/<name>/site.ts, run the design checks, and simulate it.
 * Fails if a site doesn't load, has an error-level finding, or the sim throws.
 * A site folder without a site.ts also fails, since it's probably a misnamed file.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { loadSite } from "../src/load-site.ts";
import { checkSite } from "../src/sim/checks.ts";
import { simulate } from "../src/sim/simulate.ts";

const YEARS = 30;
const sitesDir = "sites";
const folders = readdirSync(sitesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

let failed = false;
const fail = (msg: string): void => {
  failed = true;
  console.log(msg);
};

for (const folder of folders) {
  const file = join(sitesDir, folder, "site.ts");
  if (!existsSync(file)) {
    fail(`FAIL ${folder}/: no site.ts`);
    continue;
  }
  try {
    const site = await loadSite(file);
    const errors = checkSite(site).filter((f) => f.severity === "error");
    if (errors.length) {
      // Report every error. Skip the sim, which can't run with bad data.
      fail(`FAIL ${folder}/site.ts`);
      for (const e of errors) console.log(`     ${e.message}`);
      continue;
    }
    simulate(site, { years: YEARS });
    console.log(`ok   ${folder}/site.ts (${site.plantings.length} plantings, ${YEARS} years)`);
  } catch (err) {
    fail(`FAIL ${folder}/site.ts: ${err instanceof Error ? err.message : String(err)}`);
  }
}

if (folders.length === 0) fail("FAIL no sites found in sites/");
process.exit(failed ? 1 : 0);
