/**
 * Load a site config file (sites/<name>/site.ts). Site files use plain
 * strings for plant ids, so they stay friendly to write. This adapter checks
 * the shape at runtime and turns the ids into domain UnitIds.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unitId } from "../../domain/ids.ts";
import type { Herd, Planting, Site } from "../../domain/site.ts";

/** A planting as written in a site file: `plantId` is a plain string. */
export type PlantingInput = Omit<Planting, "plantId"> & { plantId: string };

/** A herd as written in a site file: `animalId` is a plain string. */
export type HerdInput = Omit<Herd, "animalId"> & { animalId: string };

/** A site as written in sites/<name>/site.ts. */
export type SiteInput = Omit<Site, "plantings" | "herds"> & { plantings: PlantingInput[]; herds?: HerdInput[] };

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

const optional = (v: unknown, type: "number" | "boolean" | "string"): boolean => v === undefined || typeof v === type;

function isPaddock(p: unknown): boolean {
  return (
    isRecord(p) &&
    typeof p.id === "string" &&
    typeof p.x === "number" &&
    typeof p.y === "number" &&
    typeof p.widthFt === "number" &&
    typeof p.lengthFt === "number" &&
    optional(p.label, "string")
  );
}

function isHerdInput(h: unknown): boolean {
  return (
    isRecord(h) &&
    typeof h.animalId === "string" &&
    Array.isArray(h.paddocks) &&
    h.paddocks.every((id: unknown) => typeof id === "string") &&
    typeof h.daysPerPaddock === "number" &&
    optional(h.fromYear, "number") &&
    optional(h.toYear, "number") &&
    optional(h.label, "string")
  );
}

/**
 * Checks the fields the sim relies on. Plant and animal ids are checked later
 * by placePlantings and placeHerds, and paddock ids by placeHerds.
 */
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
        isRecord(p) && typeof p.plantId === "string" && typeof p.x === "number" && typeof p.y === "number" && optional(p.fenced, "boolean") && optional(p.label, "string"),
    ) &&
    (x.paddocks === undefined || (Array.isArray(x.paddocks) && x.paddocks.every(isPaddock))) &&
    (x.herds === undefined || (Array.isArray(x.herds) && x.herds.every(isHerdInput)))
  );
}

/** A domain Site. Throws if a plant or animal id isn't kebab-case. */
export function toSite(input: SiteInput): Site {
  const { herds, ...rest } = input;
  return {
    ...rest,
    plantings: input.plantings.map((p) => ({ ...p, plantId: unitId(p.plantId) })),
    ...(herds ? { herds: herds.map((h) => ({ ...h, animalId: unitId(h.animalId) })) } : {}),
  };
}

export async function loadSite(path: string): Promise<Site> {
  const mod: unknown = await import(pathToFileURL(resolve(path)).href);
  const site = isRecord(mod) ? mod.default : undefined;
  if (!isSiteInput(site)) {
    throw new Error(`${path} must have a default export shaped like a Site (name, zone, widthFt, lengthFt, plantings, and optional paddocks and herds).`);
  }
  try {
    return toSite(site);
  } catch (err) {
    throw new Error(`${path}: ${err instanceof Error ? err.message : String(err)}`);
  }
}
