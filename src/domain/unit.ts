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
  "deer-resistant",
  "spreads",
] as const;
export type Trait = (typeof TRAITS)[number];

export type ProductKind = "fruit" | "nut" | "berry" | "leaf" | "flower" | "tuber" | "spice" | "mulch" | "mushroom";

export interface Product {
  what: ProductKind;
  months: Month[];
  note?: string;
}

/** How a plant sets fruit. Anything but "self" needs a partner planted nearby. */
export type Pollination =
  /** One plant is enough. */
  | { kind: "self" }
  /** Needs a genetically different plant of the same group nearby. */
  | { kind: "needs-partner"; partnerGroup: string; maxDistanceFt: number }
  /** Separate male and female plants; females fruit and need a male nearby. */
  | { kind: "dioecious"; partnerGroup: string; maxDistanceFt: number };

/** The growth simulation's numbers. Typical values; see learn/08-modeling.md. */
export interface Growth {
  /** Years after planting a typical nursery plant until it reaches near-mature size. */
  yearsToMature: number;
  /** Years after planting until the first meaningful harvest. null = not grown for food. */
  yearsToFirstYield: number | null;
  /** Minimum fraction of full sun (0–1) for healthy growth. ~0.2 = shade-tolerant, ~0.7 = full sun. */
  minLight: number;
  /** How much light the crown blocks (0–1). Dense maple ~0.9, open locust ~0.5. */
  canopyDensity: number;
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
  /** Typical mature crown width. */
  spreadFt: number;
  pollination: Pollination;
  growth: Growth;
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
  /** Raised on the farm (USDA NAC's "livestock", which counts chickens). false = wildlife. */
  livestock: boolean;
}

/**
 * How a fungus is grown outdoors. Cornell Small Farms' "Preferred Methods"
 * (bolts, stumps, beds) and NC State Extension's logs, totems, and beds.
 * A bolt is a cut log.
 */
export const CULTIVATION_METHODS = ["log", "stump", "totem", "bed"] as const;
export type CultivationMethod = (typeof CULTIVATION_METHODS)[number];

/** A cultivated mushroom. Not a layer: fungi aren't placed or simulated (see learn/09). */
export interface Fungus extends UnitBase {
  kind: "fungus";
  methods: CultivationMethod[];
  produces: Product[];
}

export type Unit = Plant | Animal | Fungus;

export function isPlant(u: Unit): u is Plant {
  return u.kind === "plant";
}

export function isLivestock(u: Unit): u is Animal {
  return u.kind === "animal" && u.livestock;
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

/** Vines are left out: maypop dies back each winter, so "vine" isn't reliably woody. */
const WOODY: ReadonlySet<Layer> = new Set<Layer>(["canopy", "sub-canopy", "shrub"]);

export function isWoody(p: Plant): boolean {
  return WOODY.has(p.layer);
}
