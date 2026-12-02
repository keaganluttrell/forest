/**
 * Units: the living things of the farm. Plants, animals (including insects),
 * and fungi share one base shape and differ by `kind`.
 *
 * Names follow established vocabularies (see vocabulary.ts):
 * layers and functions from Edible Forest Gardens, plant properties from
 * USDA PLANTS Characteristics.
 */
import type { UnitId } from "./ids.ts";

export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export const LAYERS = ["canopy", "sub-canopy", "shrub", "herbaceous", "groundcover", "root", "vine"] as const;
export type Layer = (typeof LAYERS)[number];

/**
 * A closed list: adding a trait is a code change, and vocabulary.ts must say
 * what it means and which source it comes from (the compiler enforces that).
 */
export const TRAITS = [
  // Functions (Edible Forest Gardens)
  "nitrogen-fixer",
  "insectary",
  "groundcover",
  "mulch-maker",
  // Interactions with other plants
  "makes-juglone",
  "juglone-sensitive",
  "juglone-tolerant",
  // Growing needs and behavior
  "needs-partner",
  "deer-resistant",
  "spreads",
] as const;
export type Trait = (typeof TRAITS)[number];

export type ProductKind = "fruit" | "nut" | "berry" | "leaf" | "flower" | "tuber" | "spice" | "mulch";

export interface Product {
  what: ProductKind;
  months: Month[];
  note?: string;
}

/** USDA-style relative scale. */
export type Level = "none" | "low" | "medium" | "high";

/** Ids in outside databases. Filled by importers or checked lookups, never guessed. */
export interface ExternalIds {
  usdaSymbol?: string;
  gbifTaxonKey?: number;
}

interface UnitBase {
  id: UnitId;
  commonName: string;
  scientificName: string;
  /** Native to Middle Tennessee. */
  native: boolean;
  traits: Trait[];
  /** Hazards: toxicity to people, pets, or livestock; invasiveness; anything that can hurt. */
  cautions: string[];
  notes: string[];
  externalIds: ExternalIds;
}

export interface Plant extends UnitBase {
  kind: "plant";
  layer: Layer;
  produces: Product[];
  /** Typical mature height. USDA: "Height, Mature". */
  heightFt: number;
  /** USDA hardiness zones, 7 = 7a, 7.5 = 7b. */
  zones: { min: number; max: number };
  /** USDA: "Shade Tolerance". */
  shadeTolerance?: "intolerant" | "intermediate" | "tolerant";
  /** USDA: "Nitrogen Fixation". If set above "none", the plant must have the nitrogen-fixer trait. */
  nitrogenFixation?: Level;
  /** USDA: "Bloom Period". */
  bloomMonths?: Month[];
}

export interface Animal extends UnitBase {
  kind: "animal";
  group: "insect" | "bird" | "mammal" | "other";
}

export interface Fungus extends UnitBase {
  kind: "fungus";
}

export type Unit = Plant | Animal | Fungus;

export function isPlant(u: Unit): u is Plant {
  return u.kind === "plant";
}

export function hasTrait(u: Unit, t: Trait): boolean {
  return u.traits.includes(t);
}

/** A product people eat or use. Mulch doesn't count. */
export function isFood(p: Product): boolean {
  return p.what !== "mulch";
}

/** Produces something people eat or use (mulch doesn't count). */
export function producesFood(p: Plant): boolean {
  return p.produces.some(isFood);
}

const WOODY: ReadonlySet<Layer> = new Set<Layer>(["canopy", "sub-canopy", "shrub", "vine"]);

export function isWoody(p: Plant): boolean {
  return WOODY.has(p.layer);
}
