/**
 * Core types for describing plants, guilds, and sites.
 *
 * Units: feet and years. Coordinates: x grows to the east, y grows to the
 * south, so "north" means a smaller y. (Shadows in the northern hemisphere
 * fall to the north, i.e. toward smaller y.)
 */

/** The layers of a food forest, from tallest to lowest. See learn/02-layers.md. */
export type Layer =
  | "canopy"
  | "sub-canopy"
  | "shrub"
  | "herbaceous"
  | "groundcover"
  | "root"
  | "vine";

/** Ecological jobs a plant does, beyond (or instead of) feeding people. */
export type PlantFunction =
  | "food"
  | "nitrogen-fixer"
  | "dynamic-accumulator"
  | "mulch"
  | "pollinator"
  | "pest-confuser"
  | "wildlife"
  | "groundcover"
  | "medicinal";

/** USDA hardiness zone, e.g. 7.0 = 7a, 7.5 = 7b. Middle Tennessee is 7a–7b. */
export type Zone = number;

export type Pollination =
  /** One plant is enough. */
  | { kind: "self" }
  /** Needs a genetically different plant of the same species/group nearby. */
  | { kind: "needs-partner"; partnerGroup: string; maxDistanceFt: number }
  /** Separate male and female plants; females fruit, need a male nearby. */
  | { kind: "dioecious"; partnerGroup: string; maxDistanceFt: number };

export interface Plant {
  /** Stable kebab-case id used in site configs, e.g. "pawpaw". */
  id: string;
  commonName: string;
  scientificName: string;
  /** Native to Middle Tennessee (or the immediate region). */
  native: boolean;
  layer: Layer;
  zones: { min: Zone; max: Zone };
  matureHeightFt: number;
  matureSpreadFt: number;
  /** Years after planting a typical nursery plant until it reaches near-mature size. */
  yearsToMature: number;
  /** Years after planting until the first meaningful harvest (null = not grown for food). */
  yearsToFirstYield: number | null;
  /**
   * Minimum fraction of full sun (0–1) for healthy growth. Below this the
   * plant grows slower and yields less. ~0.2 = shade-tolerant, ~0.7 = full sun.
   */
  minLight: number;
  /** How much light the crown blocks (0–1). Dense maple ~0.9, open locust ~0.5. */
  canopyDensity: number;
  pollination: Pollination;
  functions: PlantFunction[];
  /** Things to eat or use, plainly stated. */
  uses: string[];
  /** Hazards and gotchas: toxicity, invasiveness, juglone sensitivity, etc. */
  cautions: string[];
  /** Middle-Tennessee-specific growing notes. */
  notes: string[];
  /** Damaged by juglone from black walnut roots. */
  jugloneSensitive?: boolean;
  /** Produces juglone (black walnut, butternut). */
  producesJuglone?: boolean;
}

/** A plant placed at a spot on a site. */
export interface Planting {
  plantId: string;
  x: number;
  y: number;
  /** Year it goes in the ground, relative to the site's year 0. Default 0. */
  plantedYear?: number;
  /** Optional label, e.g. a cultivar name ("Pawpaw 'Shenandoah'"). */
  label?: string;
  /**
   * For dioecious plants (separate male and female plants). Males never fruit.
   * Leave unset when unknown; unsexed seedlings count as possible partners.
   */
  sex?: "female" | "male";
}

export interface Site {
  name: string;
  description: string;
  zone: Zone;
  widthFt: number;
  lengthFt: number;
  /**
   * Average effective sun elevation in degrees during the growing season.
   * Used to estimate how far shadows reach. ~60 is reasonable at 36°N.
   */
  sunElevationDeg?: number;
  plantings: Planting[];
  /** Free-form observations: soil test, drainage, slope, existing trees... */
  notes?: string[];
}

/** A guild: a group of plants arranged to support each other. */
export interface Guild {
  id: string;
  name: string;
  description: string;
  /** The central plant, usually a fruit or nut tree. */
  center: string;
  /** Supporting plants and why they're there. */
  members: { plantId: string; role: string }[];
}
