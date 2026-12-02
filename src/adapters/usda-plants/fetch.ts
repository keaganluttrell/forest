/**
 * Refresh the USDA PLANTS snapshot. Needs network access.
 *
 *   npm run usda:fetch
 *
 * 1. Downloads the Complete PLANTS Checklist once, into data/usda-plants/cache/
 *    (gitignored).
 * 2. For each plant in the hand-written catalog: matches its scientific name
 *    to a symbol, then fetches `PlantProfile?symbol=` and, if it has any,
 *    `PlantCharacteristics/{Id}` from the plants.usda.gov data service.
 *    Plants with no single match (a genus-level name, no row, several
 *    symbols) are skipped and listed in a report at the end.
 * 3. Writes data/usda-plants/snapshot.json (pretty, sorted).
 *
 * It aborts on a non-200 response, an unexpected JSON shape, or a symbol the
 * profile doesn't echo back. The data service is undocumented, so a shape
 * change must fail loudly, not slip through.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tsCatalogSource } from "../ts-catalog/index.ts";
import { isPlant } from "../../domain/unit.ts";
import { binomialRows, parseChecklist, resolvePlants } from "./checklist.ts";
import { SNAPSHOT_FILE } from "./index.ts";
import { enrich } from "./map.ts";
import { isUsdaCharacteristics, isUsdaProfile, isUsdaSnapshot, type UsdaCharacteristic, type UsdaProfile, type UsdaSnapshot, type UsdaSnapshotPlant } from "./snapshot.ts";

const CHECKLIST_URL = "https://plants.usda.gov/DocumentLibrary/Txt/plantlst.txt";
/** From https://plants.usda.gov/assets/config.json. */
const API_BASE = "https://plantsservices.sc.egov.usda.gov/api/";

const DATA_DIR = dirname(SNAPSHOT_FILE);
const CACHE_FILE = join(DATA_DIR, "cache/plantlst.txt");
const CACHE_META = join(DATA_DIR, "cache/plantlst.last-modified.txt");

const HEADERS = { "User-Agent": "forest-catalog-importer" };

async function get(url: string): Promise<Response> {
  const res = await fetch(url, { headers: HEADERS });
  if (res.status !== 200) throw new Error(`GET ${url} returned ${res.status} ${res.statusText}. Aborting; snapshot not written.`);
  return res;
}

async function getJson(url: string): Promise<unknown> {
  const res = await get(url);
  const body: unknown = await res.json();
  return body;
}

async function checklist(): Promise<{ text: string; lastModified: string }> {
  if (existsSync(CACHE_FILE) && existsSync(CACHE_META)) {
    console.log(`Using cached checklist ${CACHE_FILE}`);
    return { text: readFileSync(CACHE_FILE, "utf8"), lastModified: readFileSync(CACHE_META, "utf8").trim() };
  }
  console.log(`Downloading ${CHECKLIST_URL}`);
  const res = await get(CHECKLIST_URL);
  const text = await res.text();
  const lastModified = res.headers.get("last-modified") ?? "unknown";
  mkdirSync(dirname(CACHE_FILE), { recursive: true });
  writeFileSync(CACHE_FILE, text);
  writeFileSync(CACHE_META, `${lastModified}\n`);
  return { text, lastModified };
}

function profileSubset(p: UsdaProfile): UsdaProfile {
  return { Id: p.Id, Symbol: p.Symbol, AcceptedId: p.AcceptedId, HasCharacteristics: p.HasCharacteristics };
}

function characteristicSubset(c: UsdaCharacteristic): UsdaCharacteristic {
  return {
    PlantCharacteristicName: c.PlantCharacteristicName,
    PlantCharacteristicValue: c.PlantCharacteristicValue,
    PlantCharacteristicCategory: c.PlantCharacteristicCategory,
    CultivarName: c.CultivarName,
  };
}

function byKey<T>(key: (x: T) => string): (a: T, b: T) => number {
  return (a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}

async function main(): Promise<void> {
  const catalog = tsCatalogSource.load();
  const { text, lastModified } = await checklist();
  const rows = parseChecklist(text);
  console.log(`Checklist: ${rows.length} rows, Last-Modified ${lastModified}`);

  const { resolved, skipped } = resolvePlants(catalog.units.filter(isPlant), rows);
  for (const s of skipped) console.log(`  ${s.unit.padEnd(22)} skipped: ${s.reason}`);
  const plants: UsdaSnapshotPlant[] = [];
  for (const { plant: u, ...match } of resolved) {
    const profileUrl = `${API_BASE}PlantProfile?symbol=${encodeURIComponent(match.symbol)}`;
    const profile = await getJson(profileUrl);
    if (!isUsdaProfile(profile)) throw new Error(`${profileUrl}: unexpected JSON shape (need Id, Symbol, AcceptedId, HasCharacteristics). Aborting.`);
    if (profile.Symbol !== match.symbol) throw new Error(`${profileUrl}: profile Symbol ${profile.Symbol} doesn't match checklist symbol ${match.symbol}. Aborting.`);
    if (profile.AcceptedId !== profile.Id) throw new Error(`${profileUrl}: profile Id ${profile.Id} is not the accepted id ${profile.AcceptedId}. Aborting.`);

    let characteristics: UsdaCharacteristic[] = [];
    if (profile.HasCharacteristics) {
      const charUrl = `${API_BASE}PlantCharacteristics/${profile.Id}`;
      const body = await getJson(charUrl);
      if (!isUsdaCharacteristics(body)) throw new Error(`${charUrl}: unexpected JSON shape (need an array of PlantCharacteristic rows). Aborting.`);
      characteristics = body
        .map(characteristicSubset)
        .sort(byKey((c) => `${c.CultivarName ?? ""}|${c.PlantCharacteristicCategory}|${c.PlantCharacteristicName}|${c.PlantCharacteristicValue}`));
    }

    console.log(`  ${u.id.padEnd(22)} ${match.symbol.padEnd(8)} ${match.status.padEnd(11)} ${characteristics.length} characteristic rows`);
    plants.push({
      unit: u.id,
      query: u.scientificName,
      checklistRows: binomialRows(rows, u.scientificName).sort(byKey((r) => `${r.scientificNameWithAuthor}|${r.symbol}|${r.synonymSymbol}`)),
      profile: profileSubset(profile),
      characteristics,
    });
  }

  const snapshot: UsdaSnapshot = {
    retrieved: new Date().toISOString().slice(0, 10),
    checklistUrl: CHECKLIST_URL,
    checklistLastModified: lastModified,
    apiBase: API_BASE,
    plants: plants.sort(byKey((p) => p.unit)),
  };
  if (!isUsdaSnapshot(snapshot)) throw new Error("Built snapshot fails its own type guard. Aborting.");

  const { units, errors } = enrich(catalog.units, snapshot);
  if (errors.length) throw new Error(`The new snapshot doesn't merge cleanly:\n  ${errors.join("\n  ")}\nAborting; snapshot not written.`);

  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(SNAPSHOT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`\nWrote ${SNAPSHOT_FILE}. Review the diff before committing.\n`);
  for (const u of units.filter(isPlant)) {
    console.log(`  ${u.id.padEnd(22)} ${u.externalIds.usdaSymbol ?? "-"}  shade ${u.shadeTolerance ?? "-"}, N-fixation ${u.nitrogenFixation ?? "-"}, bloom ${u.bloomMonths?.join(",") ?? "-"}`);
  }
  if (skipped.length) {
    console.log(`\nSkipped ${skipped.length} plant${skipped.length === 1 ? "" : "s"} (no USDA data):`);
    for (const s of skipped) console.log(`  ${s.unit.padEnd(22)} ${s.reason}`);
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
