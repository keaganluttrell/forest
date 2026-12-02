/**
 * A site: a piece of land and the plantings on it.
 *
 * Units: feet and years. Coordinates: x grows to the east, y grows to the
 * south, so "north" means a smaller y. (Shadows in the northern hemisphere
 * fall to the north, i.e. toward smaller y.)
 */
import { findUnit, type Catalog } from "./catalog.ts";
import { distance } from "./geometry.ts";
import type { UnitId } from "./ids.ts";
import type { Finding } from "./pattern.ts";
import { isPlant, type Plant } from "./unit.ts";

/** A plant placed at a spot on a site. */
export interface Planting {
  plantId: UnitId;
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
  /** USDA hardiness zone, e.g. 7.0 = 7a, 7.5 = 7b. Middle Tennessee is 7a–7b. */
  zone: number;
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

/** A planting with its plant resolved once, so the sim never looks plants up. */
export interface Placement {
  /** Position in `site.plantings`. */
  index: number;
  planting: Planting;
  plant: Plant;
}

/**
 * Resolve every planting's plant. An unknown id or a unit that isn't a plant
 * is a conflict; those plantings are left out of `placements`.
 */
export function placePlantings(site: Site, catalog: Catalog): { placements: Placement[]; errors: Finding[] } {
  const placements: Placement[] = [];
  const errors: Finding[] = [];
  site.plantings.forEach((planting, index) => {
    const u = findUnit(catalog, planting.plantId);
    if (!u) {
      errors.push({ check: "known-plant", severity: "conflict", message: `Planting #${index}: unknown plant id "${planting.plantId}".`, units: [planting.plantId] });
    } else if (!isPlant(u)) {
      errors.push({ check: "known-plant", severity: "conflict", message: `Planting #${index}: "${planting.plantId}" is not a plant (kind: ${u.kind}).`, units: [planting.plantId] });
    } else {
      placements.push({ index, planting, plant: u });
    }
  });
  return { placements, errors };
}

export function partnerGroup(plant: Plant): string | null {
  return plant.pollination.kind === "self" ? null : plant.pollination.partnerGroup;
}

/**
 * True if another placement in the same pollination group is within range.
 * For dioecious plants, two plantings of the same known sex don't count as partners.
 * `counts`, if given, limits partners to the placements it accepts (the sim
 * passes "present this year"). Without it, every placement in the plan counts.
 * `index` and `j` are positions in `placements`.
 */
export function hasPollinationPartner(placements: readonly Placement[], index: number, counts?: (j: number) => boolean): boolean {
  const me = placements[index];
  if (!me) return false;
  const pollination = me.plant.pollination;
  if (pollination.kind === "self") return true;
  const { kind, partnerGroup: group, maxDistanceFt } = pollination;
  return placements.some((other, j) => {
    if (j === index) return false;
    if (counts && !counts(j)) return false;
    if (partnerGroup(other.plant) !== group) return false;
    const a = me.planting;
    const b = other.planting;
    if (kind === "dioecious" && a.sex && b.sex && a.sex === b.sex) return false;
    return distance(a.x, a.y, b.x, b.y) <= maxDistanceFt;
  });
}
