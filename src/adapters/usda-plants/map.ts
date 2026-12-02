/**
 * Map raw USDA PLANTS rows onto our plant fields. Pure functions: they re-run
 * on every load, so USDA values are computed from the snapshot, never stored.
 */
import { isPlant, type Level, type Month, type Plant, type Unit } from "../../domain/unit.ts";
import { matchSymbol } from "./checklist.ts";
import type { UsdaCharacteristic, UsdaSnapshot } from "./snapshot.ts";

export type UsdaProperties = Pick<Plant, "shadeTolerance" | "nitrogenFixation" | "bloomMonths">;
type Shade = NonNullable<Plant["shadeTolerance"]>;

/**
 * Both label sets USDA uses. The Help Document and Characteristics Search say
 * Intolerant/Intermediate/Tolerant. `PlantCharacteristics/{id}` says
 * Low/Medium/High, inverted: High = Intolerant, Low = Tolerant (checked
 * against the search buckets on 2026-12-01).
 */
export const SHADE: Readonly<Record<string, Shade>> = {
  Intolerant: "intolerant",
  Intermediate: "intermediate",
  Tolerant: "tolerant",
  High: "intolerant",
  Medium: "intermediate",
  Low: "tolerant",
};

export const NITROGEN: Readonly<Record<string, Level>> = { None: "none", Low: "low", Medium: "medium", High: "high" };

/**
 * USDA Bloom Period (a season) → months, by meteorological season (NOAA:
 * spring = Mar–May). "Indeterminate" maps to nothing, so the field stays unset.
 */
export const BLOOM: Readonly<Record<string, Month[]>> = {
  "Late Winter": [2],
  Winter: [12, 1, 2],
  "Early Spring": [3],
  "Mid Spring": [4],
  "Late Spring": [5],
  Spring: [3, 4, 5],
  "Early Summer": [6],
  "Mid Summer": [7],
  "Late Summer": [8],
  Summer: [6, 7, 8],
  Fall: [9, 10, 11],
  Indeterminate: [],
};

/** The single species-level value of a characteristic, or an error if USDA gives several. */
function speciesValue(rows: readonly UsdaCharacteristic[], name: string, errors: string[]): string | undefined {
  const values = [...new Set(rows.filter((r) => r.CultivarName === null && r.PlantCharacteristicName === name).map((r) => r.PlantCharacteristicValue))];
  if (values.length > 1) errors.push(`USDA "${name}" has several species values: ${values.join(", ")}.`);
  return values.length === 1 ? values[0] : undefined;
}

/** Shade, nitrogen fixation, and bloom months from species rows (cultivar rows are ignored). Unknown labels are errors. */
export function usdaProperties(rows: readonly UsdaCharacteristic[]): { properties: UsdaProperties; errors: string[] } {
  const errors: string[] = [];
  const properties: UsdaProperties = {};

  const shade = speciesValue(rows, "Shade Tolerance", errors);
  if (shade !== undefined) {
    const v = SHADE[shade];
    if (v) properties.shadeTolerance = v;
    else errors.push(`Unknown USDA "Shade Tolerance" value "${shade}".`);
  }

  const nitrogen = speciesValue(rows, "Nitrogen Fixation", errors);
  if (nitrogen !== undefined) {
    const v = NITROGEN[nitrogen];
    if (v) properties.nitrogenFixation = v;
    else errors.push(`Unknown USDA "Nitrogen Fixation" value "${nitrogen}".`);
  }

  const bloom = speciesValue(rows, "Bloom Period", errors);
  if (bloom !== undefined) {
    const v = BLOOM[bloom];
    if (!v) errors.push(`Unknown USDA "Bloom Period" value "${bloom}".`);
    else if (v.length) properties.bloomMonths = [...v];
  }

  return { properties, errors };
}

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Fill each plant's USDA symbol and properties from the snapshot. A plant
 * missing from the snapshot is left as it is. A hand-entered value that
 * differs from USDA's is an error, never silently overridden.
 */
export function enrich(units: readonly Unit[], snapshot: UsdaSnapshot): { units: Unit[]; errors: string[] } {
  const errors: string[] = [];
  const out = units.map((u): Unit => {
    if (!isPlant(u)) return u;
    const entry = snapshot.plants.find((p) => p.unit === u.id);
    if (!entry) return u;

    const match = matchSymbol(entry.checklistRows, u.scientificName);
    if (!match.ok) {
      errors.push(`${u.id}: ${match.error}`);
      return u;
    }
    if (match.symbol !== entry.profile.Symbol) {
      errors.push(`${u.id}: checklist symbol ${match.symbol} disagrees with the stored profile symbol ${entry.profile.Symbol}.`);
      return u;
    }

    const { properties, errors: propErrors } = usdaProperties(entry.characteristics);
    errors.push(...propErrors.map((e) => `${u.id}: ${e}`));

    const conflicts: string[] = [];
    if (u.externalIds.usdaSymbol !== undefined && u.externalIds.usdaSymbol !== match.symbol) {
      conflicts.push(`usdaSymbol is "${u.externalIds.usdaSymbol}" by hand but USDA gives "${match.symbol}"`);
    }
    for (const key of ["shadeTolerance", "nitrogenFixation", "bloomMonths"] as const) {
      const hand = u[key];
      const usda = properties[key];
      if (hand !== undefined && usda !== undefined && !same(hand, usda)) {
        conflicts.push(`${key} is ${JSON.stringify(hand)} by hand but USDA gives ${JSON.stringify(usda)}`);
      }
    }
    if (conflicts.length) {
      errors.push(...conflicts.map((c) => `${u.id}: ${c}. Remove the hand value from units.ts.`));
      return u;
    }

    return { ...u, ...properties, externalIds: { ...u.externalIds, usdaSymbol: match.symbol } };
  });
  return { units: out, errors };
}
