/**
 * Adapter: USDA PLANTS on top of another catalog source. Reads the committed
 * raw snapshot (data/usda-plants/snapshot.json) and fills each plant's USDA
 * symbol, shade tolerance, nitrogen fixation, and bloom months from it. Works
 * offline; `npm run usda:fetch` refreshes the snapshot.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { validateCatalog, type Catalog, type Source } from "../../domain/catalog.ts";
import { sourceId } from "../../domain/ids.ts";
import type { CatalogSource } from "../../ports/catalog-source.ts";
import { enrich } from "./map.ts";
import { isUsdaSnapshot, type UsdaSnapshot } from "./snapshot.ts";

export const SNAPSHOT_FILE = fileURLToPath(new URL("../../../data/usda-plants/snapshot.json", import.meta.url));

export function usdaSource(retrieved: string): Source {
  return {
    id: sourceId("usda-plants"),
    title: "USDA NRCS PLANTS Database",
    url: "https://plants.usda.gov",
    license: `Public domain (not copyrighted, free for any use; CC0 1.0 per data.gov). Cite: Natural Resources Conservation Service. PLANTS Database. https://plants.usda.gov. Accessed ${retrieved}.`,
  };
}

export function loadSnapshot(file: string = SNAPSHOT_FILE): UsdaSnapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    throw new Error(`Can't read the USDA PLANTS snapshot ${file}: ${err instanceof Error ? err.message : String(err)}. Run npm run usda:fetch (needs network).`);
  }
  if (!isUsdaSnapshot(raw)) throw new Error(`${file} is not a valid USDA PLANTS snapshot. Re-run npm run usda:fetch.`);
  return raw;
}

export function usdaPlantsSource(base: CatalogSource, file: string = SNAPSHOT_FILE): CatalogSource {
  return {
    name: `${base.name} + USDA PLANTS`,
    load: (): Catalog => {
      const catalog = base.load();
      const snapshot = loadSnapshot(file);
      const { units, errors } = enrich(catalog.units, snapshot);
      const enriched: Catalog = { ...catalog, units, sources: [...catalog.sources, usdaSource(snapshot.retrieved)] };
      const problems = [...errors, ...validateCatalog(enriched)];
      if (problems.length) throw new Error(`Catalog with USDA PLANTS data is invalid:\n  ${problems.join("\n  ")}`);
      return enriched;
    },
  };
}
