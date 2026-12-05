/**
 * A deliberately simple food forest growth model.
 *
 * Each simulated year:
 *   1. Every plant's size comes from its accumulated "growth progress".
 *   2. Taller neighbors shade shorter ones. Shade is the fraction of the
 *      shorter plant's crown covered by the taller plant's shadow, times the
 *      taller plant's canopy density.
 *   3. Plants with less light than they need grow more slowly. Nitrogen-fixers
 *      give nearby woody food plants a small boost (the nitrogen-support rule).
 *   4. Plants that stay deeply shaded for years die.
 *   5. First harvest: a living, non-male food plant is first harvested once its
 *      progress reaches yearsToFirstYield. This is timing only, not an amount.
 *   6. Livestock exposure: the first year a herd can reach a plant species it
 *      has a recorded edge with, an event says so. Events only: no browse,
 *      deaths, or manure (plan 016).
 *
 * This model is for building intuition about spacing, light, and time. It is
 * not for predicting harvests. See learn/08-modeling.md.
 */
import { coveredFraction, distance, type Circle } from "../domain/geometry.ts";
import { nitrogenSupport } from "../domain/rules.ts";
import { herdIsIn, inPaddock, type HerdPlacement, type Placement, type Site } from "../domain/site.ts";

/** Size of a freshly planted nursery plant, as a fraction of its mature size. */
const START_FRACTION = 0.15;
/** Growth multiplier for a plant the nitrogen-support rule links to a nearby fixer. */
const NITROGEN_BONUS = 1.1;
/** Extra reach (ft) of a nitrogen-fixer's benefit beyond its crown edge. */
const NITROGEN_REACH_FT = 5;
/** Sun elevation (degrees) when a site doesn't set one. */
export const DEFAULT_SUN_ELEVATION_DEG = 60;
/** Consecutive years of deep shade a plant survives before it dies. */
const DEEP_SHADE_YEARS_TO_DIE = 5;

export interface PlantState {
  index: number;
  plantId: string;
  label: string;
  x: number;
  y: number;
  /** Planted and still alive this year. */
  present: boolean;
  alive: boolean;
  /** Effective years of growth, which is less than calendar age when shaded. */
  progress: number;
  heightFt: number;
  spreadFt: number;
  /** Fraction of full sun reaching the crown (0–1). */
  light: number;
  /** This year's growth multiplier (1 = normal). */
  growth: number;
  /** Male plant of a dioecious species: pollinates, never fruits. */
  isMale: boolean;
  /** Year of the first "First harvest" event. null = none yet, a male plant, or not grown for food. */
  firstHarvestYear: number | null;
  deepShadeYears: number;
}

export interface YearSnapshot {
  year: number;
  plants: PlantState[];
  events: string[];
}

export interface SimulationOptions {
  years: number;
  /** From placeHerds(site, catalog). Default: none. */
  herds?: readonly HerdPlacement[];
}

export function sizeFraction(progress: number, yearsToMature: number): number {
  if (progress <= 0) return START_FRACTION;
  if (progress >= yearsToMature) return 1;
  // Fast early growth that levels off near maturity.
  const k = 3;
  const t = progress / yearsToMature;
  const curve = (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));
  return START_FRACTION + (1 - START_FRACTION) * curve;
}

export function shadowLengthFt(heightDiffFt: number, sunElevationDeg: number): number {
  if (heightDiffFt <= 0) return 0;
  return heightDiffFt / Math.tan((sunElevationDeg * Math.PI) / 180);
}

function crown(state: PlantState): Circle {
  return { x: state.x, y: state.y, r: state.spreadFt / 2 };
}

/**
 * The area a taller plant shades over the day, seen from above. The shadow
 * starts under the crown and sweeps up to `shadowLength` to the north
 * (smaller y). We use one circle that covers that sweep.
 */
function shadeFootprint(caster: PlantState, receiverHeight: number, sunElevationDeg: number): Circle {
  const len = shadowLengthFt(caster.heightFt - receiverHeight, sunElevationDeg);
  return { x: caster.x, y: caster.y - len / 2, r: caster.spreadFt / 2 + len / 2 };
}

function initialState({ index, planting, plant }: Placement): PlantState {
  return {
    index,
    plantId: plant.id,
    label: planting.label ?? plant.commonName,
    x: planting.x,
    y: planting.y,
    present: false,
    alive: true,
    progress: 0,
    heightFt: 0,
    spreadFt: 0,
    light: 1,
    growth: 0,
    isMale: planting.sex === "male" && plant.pollination.kind === "dioecious",
    firstHarvestYear: null,
    deepShadeYears: 0,
  };
}

/**
 * `placements` come from placePlantings(site, catalog). PlantState `k` belongs
 * to `placements[k]`.
 */
export function simulate(site: Site, placements: readonly Placement[], options: SimulationOptions): YearSnapshot[] {
  const sunElevation = site.sunElevationDeg ?? DEFAULT_SUN_ELEVATION_DEG;
  const states = placements.map(initialState);
  const snapshots: YearSnapshot[] = [];
  const herds = options.herds ?? [];
  /** "herd index|edge index" pairs already reported. */
  const reached = new Set<string>();

  for (let year = 0; year <= options.years; year++) {
    const events: string[] = [];

    // 1. Size from progress.
    states.forEach((s, k) => {
      const { planting, plant: p } = placements[k]!;
      const plantedYear = planting.plantedYear ?? 0;
      const wasPresent = s.present;
      s.present = s.alive && year >= plantedYear;
      if (s.present && !wasPresent) events.push(`Planted ${s.label}.`);
      if (!s.present) {
        s.heightFt = 0;
        s.spreadFt = 0;
        return;
      }
      const f = sizeFraction(s.progress, p.growth.yearsToMature);
      s.heightFt = p.heightFt * f;
      s.spreadFt = p.spreadFt * f;
    });

    /** Present plants, each with its plant. */
    const present = states.flatMap((s, k) => (s.present ? [{ s, plant: placements[k]!.plant }] : []));

    // 2. Light.
    for (const { s } of present) {
      let light = 1;
      for (const { s: other, plant } of present) {
        if (other === s || other.heightFt <= s.heightFt) continue;
        const density = plant.growth.canopyDensity;
        const covered = coveredFraction(crown(s), shadeFootprint(other, s.heightFt, sunElevation));
        light *= 1 - density * covered;
      }
      s.light = light;
    }

    // 3–5. Growth, survival, first harvest.
    for (const { s, plant } of present) {
      const { minLight } = plant.growth;
      let growth = s.light >= minLight ? 1 : s.light / minLight;

      // The bonus follows the catalog's nitrogen-support rule: a fixer helps nearby woody food plants.
      const nearFixer = present.some(({ s: other, plant: otherPlant }) => {
        if (other === s) return false;
        if (nitrogenSupport.apply(otherPlant, plant) === null) return false;
        return distance(s.x, s.y, other.x, other.y) <= other.spreadFt / 2 + NITROGEN_REACH_FT;
      });
      if (nearFixer) growth *= NITROGEN_BONUS;
      s.growth = growth;

      if (s.light < minLight * 0.5) {
        s.deepShadeYears++;
        if (s.deepShadeYears === 2) {
          events.push(`${s.label} is struggling in deep shade (${pct(s.light)} light).`);
        }
      } else {
        s.deepShadeYears = 0;
      }
      if (s.deepShadeYears >= DEEP_SHADE_YEARS_TO_DIE) {
        s.alive = false;
        events.push(`${s.label} died after ${DEEP_SHADE_YEARS_TO_DIE} years of deep shade.`);
      }

      const { yearsToFirstYield } = plant.growth;
      if (s.firstHarvestYear === null && s.alive && !s.isMale && yearsToFirstYield !== null && s.progress >= yearsToFirstYield) {
        s.firstHarvestYear = year;
        events.push(`First harvest from ${s.label}.`);
      }

      s.progress += growth;
    }

    // 6. Livestock exposure. A planting is reachable when it's present, alive,
    // not fenced, and its trunk is inside one of the herd's paddocks.
    for (const { index: h, herd, animal, paddocks, edges } of herds) {
      if (!herdIsIn(herd, year)) continue;
      edges.forEach((edge, e) => {
        const key = `${h}|${e}`;
        if (reached.has(key)) return;
        const plantId = edge.from === animal.id ? edge.to : edge.from;
        let count = 0;
        let name = "";
        const used = new Set<number>();
        states.forEach((s, k) => {
          const { planting, plant } = placements[k]!;
          if (plant.id !== plantId || !s.present || !s.alive || planting.fenced) return;
          const inside = paddocks.flatMap((p, i) => (inPaddock(p, s.x, s.y) ? [i] : []));
          if (!inside.length) return;
          count++;
          name = plant.commonName;
          for (const i of inside) used.add(i);
        });
        if (!count) return;
        reached.add(key);
        const herdName = herd.label ?? animal.commonName;
        const plants = `${count} plant${count === 1 ? "" : "s"}`;
        // In rotation order.
        const where = [...new Set(paddocks.filter((_, i) => used.has(i)).map((p) => p.label ?? p.id))];
        const pads = `paddock${where.length === 1 ? "" : "s"} ${where.join(", ")}`;
        events.push(`${herdName} can reach ${name} (${plants}, ${pads}): ${edge.kind}, ${edge.effect}.`);
      });
    }

    snapshots.push({ year, plants: states.map((s) => ({ ...s })), events });
  }

  return snapshots;
}

function pct(x: number): string {
  return `${Math.round(x * 100)}%`;
}
