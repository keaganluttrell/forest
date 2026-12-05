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
import type { Relationship } from "./relationship.ts";
import { isLivestock, isPlant, type Animal, type Plant } from "./unit.ts";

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
  /** Animals can't reach it: fenced off or caged. Default false. */
  fenced?: boolean;
}

/**
 * A fenced area used to confine livestock (USDA NAC, Hamilton 2008, glossary
 * p. 70). A rectangle; x, y is its north-west corner.
 */
export interface Paddock {
  id: string;
  x: number;
  y: number;
  widthFt: number;
  lengthFt: number;
  label?: string;
}

/**
 * One group of one kind of livestock, rotated through its paddocks in order.
 * No head count, on purpose: see learn/10.
 */
export interface Herd {
  animalId: UnitId;
  label?: string;
  /** Paddock ids in rotation order. One id = continuous grazing. */
  paddocks: string[];
  /** Grazing period: days in each paddock before moving on. */
  daysPerPaddock: number;
  /** First year on the site. Default 0. */
  fromYear?: number;
  /** Last year on the site, inclusive. Default: the end of the run. */
  toYear?: number;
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
  /** Fenced areas for livestock. */
  paddocks?: Paddock[];
  /** Livestock and how they rotate through the paddocks. */
  herds?: Herd[];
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

/** A herd with its animal, paddocks, and animal–plant edges resolved once, so the sim never looks them up. */
export interface HerdPlacement {
  /** Position in `site.herds`. */
  index: number;
  herd: Herd;
  animal: Animal;
  /** In rotation order. */
  paddocks: Paddock[];
  /** Recorded edges between this animal and a plant, in either direction. */
  edges: Relationship[];
}

/**
 * Resolve every herd's animal, paddocks, and animal–plant edges. An unknown
 * id or a unit that isn't livestock is a `known-animal` conflict; a missing
 * or repeated paddock, or none at all, is a `known-paddock` conflict. Those herds are left out of `herds`.
 */
export function placeHerds(site: Site, catalog: Catalog): { herds: HerdPlacement[]; errors: Finding[] } {
  const herds: HerdPlacement[] = [];
  const errors: Finding[] = [];
  const paddocksById = new Map((site.paddocks ?? []).map((p) => [p.id, p]));
  (site.herds ?? []).forEach((herd, index) => {
    const u = findUnit(catalog, herd.animalId);
    if (!u) {
      errors.push({ check: "known-animal", severity: "conflict", message: `Herd #${index}: unknown animal id "${herd.animalId}".`, units: [herd.animalId] });
      return;
    }
    if (!isLivestock(u)) {
      errors.push({ check: "known-animal", severity: "conflict", message: `Herd #${index}: "${herd.animalId}" is not livestock (kind: ${u.kind}).`, units: [herd.animalId] });
      return;
    }
    if (herd.paddocks.length === 0) {
      errors.push({ check: "known-paddock", severity: "conflict", message: `Herd #${index} (${herd.label ?? u.commonName}) names no paddocks.`, units: [u.id] });
      return;
    }
    const paddocks: Paddock[] = [];
    const missing: string[] = [];
    for (const id of herd.paddocks) {
      const p = paddocksById.get(id);
      if (p) paddocks.push(p);
      else missing.push(id);
    }
    const repeated = herd.paddocks.filter((id, i) => herd.paddocks.indexOf(id) !== i);
    if (repeated.length) {
      errors.push({
        check: "known-paddock",
        severity: "conflict",
        message: `Herd #${index} (${herd.label ?? u.commonName}) lists paddock ${[...new Set(repeated)].map((id) => `"${id}"`).join(", ")} more than once. List each paddock once, in rotation order.`,
        units: [u.id],
      });
      return;
    }
    if (missing.length) {
      errors.push({
        check: "known-paddock",
        severity: "conflict",
        message: `Herd #${index} (${herd.label ?? u.commonName}): unknown paddock ${missing.map((id) => `"${id}"`).join(", ")}.`,
        units: [u.id],
      });
      return;
    }
    const isPlantId = (id: UnitId): boolean => {
      const other = findUnit(catalog, id);
      return other !== undefined && isPlant(other);
    };
    const edges = catalog.relationships.filter((r) => (r.from === u.id && isPlantId(r.to)) || (r.to === u.id && isPlantId(r.from)));
    herds.push({ index, herd, animal: u, paddocks, edges });
  });
  return { herds, errors };
}

/**
 * Days each paddock rests between visits: (paddocks − 1) × daysPerPaddock.
 * Tuskegee 2015 p. 62–63: 4 paddocks give about 1 week grazing and 3 weeks
 * rest, 8 give about 4 days and 28 days, and paddocks = rest ÷ days + 1.
 */
export function restDays(herd: Herd): number {
  return (herd.paddocks.length - 1) * herd.daysPerPaddock;
}

/** True if the herd is on the site in `year` (fromYear..toYear, inclusive). */
export function herdIsIn(herd: Herd, year: number): boolean {
  return year >= (herd.fromYear ?? 0) && (herd.toYear === undefined || year <= herd.toYear);
}

/** True if the point is inside the paddock, edges included. */
export function inPaddock(p: Paddock, x: number, y: number): boolean {
  return x >= p.x && x <= p.x + p.widthFt && y >= p.y && y <= p.y + p.lengthFt;
}

export function partnerGroup(plant: Plant): string | null {
  return plant.pollination.kind === "self" ? null : plant.pollination.partnerGroup;
}

/**
 * True if another placement in the same pollination group is within range.
 * For dioecious plants, two plantings of the same known sex don't count as partners.
 * Every placement in the plan counts, whatever its plantedYear.
 * `index` is a position in `placements`.
 */
export function hasPollinationPartner(placements: readonly Placement[], index: number): boolean {
  const me = placements[index];
  if (!me) return false;
  const pollination = me.plant.pollination;
  if (pollination.kind === "self") return true;
  const { kind, partnerGroup: group, maxDistanceFt } = pollination;
  return placements.some((other, j) => {
    if (j === index) return false;
    if (partnerGroup(other.plant) !== group) return false;
    const a = me.planting;
    const b = other.planting;
    if (kind === "dioecious" && a.sex && b.sex && a.sex === b.sex) return false;
    return distance(a.x, a.y, b.x, b.y) <= maxDistanceFt;
  });
}
