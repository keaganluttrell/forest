/**
 * The raw USDA PLANTS snapshot: what `npm run usda:fetch` saved, kept as close
 * to USDA's own data as possible. Symbols and plant properties are computed
 * from it on every load (see map.ts), never stored in the catalog data.
 *
 * Type guards check every shape that comes from outside (the API's JSON and
 * the snapshot file), so a change on USDA's side fails loudly.
 */

/** One row of the Complete PLANTS Checklist (plantlst.txt). */
export interface ChecklistRow {
  /** "Symbol": the accepted symbol. */
  symbol: string;
  /** "Synonym Symbol": empty on the accepted name's own row. */
  synonymSymbol: string;
  /** "Scientific Name with Author". */
  scientificNameWithAuthor: string;
  /** "Common Name". */
  commonName: string;
  /** "Family". */
  family: string;
}

/** The fields we keep from `PlantProfile?symbol=`. */
export interface UsdaProfile {
  Id: number;
  Symbol: string;
  AcceptedId: number;
  HasCharacteristics: boolean;
}

/** One row from `PlantCharacteristics/{Id}`, values verbatim. */
export interface UsdaCharacteristic {
  PlantCharacteristicName: string;
  PlantCharacteristicValue: string;
  PlantCharacteristicCategory: string;
  /** null on species rows; set on cultivar rows, which we ignore. */
  CultivarName: string | null;
}

export interface UsdaSnapshotPlant {
  /** Our unit id. */
  unit: string;
  /** The scientific name we searched for. */
  query: string;
  /** Checklist rows whose canonical genus and epithet equal the query's (see `binomialRows`). */
  checklistRows: ChecklistRow[];
  profile: UsdaProfile;
  /** Empty when the profile has no Characteristics. */
  characteristics: UsdaCharacteristic[];
}

export interface UsdaSnapshot {
  /** ISO date the data was fetched. */
  retrieved: string;
  checklistUrl: string;
  /** The checklist's Last-Modified header. */
  checklistLastModified: string;
  apiBase: string;
  plants: UsdaSnapshotPlant[];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function isArrayOf<T>(v: unknown, guard: (x: unknown) => x is T): v is T[] {
  return Array.isArray(v) && v.every(guard);
}

export function isChecklistRow(v: unknown): v is ChecklistRow {
  return (
    isRecord(v) &&
    isString(v.symbol) &&
    isString(v.synonymSymbol) &&
    isString(v.scientificNameWithAuthor) &&
    isString(v.commonName) &&
    isString(v.family)
  );
}

/** True for the API's full profile too: extra fields are allowed and ignored. */
export function isUsdaProfile(v: unknown): v is UsdaProfile {
  return (
    isRecord(v) &&
    typeof v.Id === "number" &&
    isString(v.Symbol) &&
    typeof v.AcceptedId === "number" &&
    typeof v.HasCharacteristics === "boolean"
  );
}

/** True for the API's full row too: extra fields are allowed and ignored. */
export function isUsdaCharacteristic(v: unknown): v is UsdaCharacteristic {
  return (
    isRecord(v) &&
    isString(v.PlantCharacteristicName) &&
    isString(v.PlantCharacteristicValue) &&
    isString(v.PlantCharacteristicCategory) &&
    (v.CultivarName === null || isString(v.CultivarName))
  );
}

export function isUsdaCharacteristics(v: unknown): v is UsdaCharacteristic[] {
  return isArrayOf(v, isUsdaCharacteristic);
}

function isSnapshotPlant(v: unknown): v is UsdaSnapshotPlant {
  return (
    isRecord(v) &&
    isString(v.unit) &&
    isString(v.query) &&
    isArrayOf(v.checklistRows, isChecklistRow) &&
    isUsdaProfile(v.profile) &&
    isUsdaCharacteristics(v.characteristics)
  );
}

export function isUsdaSnapshot(v: unknown): v is UsdaSnapshot {
  return (
    isRecord(v) &&
    isString(v.retrieved) &&
    isString(v.checklistUrl) &&
    isString(v.checklistLastModified) &&
    isString(v.apiBase) &&
    isArrayOf(v.plants, isSnapshotPlant)
  );
}
