/**
 * Load a site config file (sites/<name>/site.ts). Site files use plain
 * strings for plant ids, so they stay friendly to write. This adapter checks
 * the shape at runtime and turns the ids into domain UnitIds.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unitId } from "../../domain/ids.ts";
import type { Planting, Site } from "../../domain/site.ts";

/** A planting as written in a site file: `plantId` is a plain string. */
export type PlantingInput = Omit<Planting, "plantId"> & { plantId: string };

/** A site as written in sites/<name>/site.ts. */
export type SiteInput = Omit<Site, "plantings"> & { plantings: PlantingInput[] };

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

/** Checks the fields the sim relies on. Plant ids are checked later by placePlantings. */
export function isSiteInput(x: unknown): x is SiteInput {
  return (
    isRecord(x) &&
    typeof x.name === "string" &&
    typeof x.zone === "number" &&
    typeof x.widthFt === "number" &&
    typeof x.lengthFt === "number" &&
    Array.isArray(x.plantings) &&
    x.plantings.every(
      (p: unknown) =>
        isRecord(p) && typeof p.plantId === "string" && typeof p.x === "number" && typeof p.y === "number",
    )
  );
}

/** A domain Site. Throws if a plant id isn't kebab-case. */
export function toSite(input: SiteInput): Site {
  return { ...input, plantings: input.plantings.map((p) => ({ ...p, plantId: unitId(p.plantId) })) };
}

export async function loadSite(path: string): Promise<Site> {
  const mod: unknown = await import(pathToFileURL(resolve(path)).href);
  const site = isRecord(mod) ? mod.default : undefined;
  if (!isSiteInput(site)) {
    throw new Error(`${path} must have a default export shaped like a Site (name, zone, widthFt, lengthFt, plantings).`);
  }
  try {
    return toSite(site);
  } catch (err) {
    throw new Error(`${path}: ${err instanceof Error ? err.message : String(err)}`);
  }
}
