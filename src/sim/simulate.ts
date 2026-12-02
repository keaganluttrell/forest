/**
 * A deliberately simple food forest growth model.
 *
 * Each simulated year:
 *   1. Every plant's size comes from its accumulated "growth progress".
 *   2. Taller neighbors shade shorter ones. Shade is the fraction of the
 *      shorter plant's crown covered by the taller plant's shadow, times the
 *      taller plant's canopy density.
 *   3. Plants with less light than they need grow more slowly. Nitrogen-fixers
 *      give nearby plants a small boost.
 *   4. Plants that stay deeply shaded for years die.
 *   5. Yield ramps up from first harvest to maturity and drops with shade and
 *      with missing pollination partners.
 *
 * This model is for building intuition about spacing, light, and time. It is
 * not for predicting harvests. See learn/08-modeling.md.
 */
import { getPlant } from "../catalog/plants.ts";
import type { Plant, Planting, Site } from "../types.ts";
import { coveredFraction, distance, type Circle } from "./geometry.ts";

/** Size of a freshly planted nursery plant, as a fraction of its mature size. */
const START_FRACTION = 0.15;
/** Growth multiplier for plants near a nitrogen-fixer. */
const NITROGEN_BONUS = 1.1;
/** Extra reach (ft) of a nitrogen-fixer's benefit beyond its crown edge. */
const NITROGEN_REACH_FT = 5;
/** Yield multiplier when a plant that needs a partner has none on site. */
const NO_PARTNER_YIELD = 0.3;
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
  /** 0–1 relative yield: 1 is a mature, sunlit, pollinated plant. 0 means no harvest. */
  yieldIndex: number;
  hasPartner: boolean;
  /** Male plant of a dioecious species: pollinates, never fruits. */
  isMale: boolean;
  hasYielded: boolean;
  deepShadeYears: number;
}

export interface YearSnapshot {
  year: number;
  plants: PlantState[];
  events: string[];
}

export interface SimulationOptions {
  years: number;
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

export function partnerGroup(plant: Plant): string | null {
  return plant.pollination.kind === "self" ? null : plant.pollination.partnerGroup;
}

/**
 * True if another planting in the same pollination group is within range.
 * For dioecious plants, two plantings of the same known sex don't count as partners.
 * `counts`, if given, limits partners to the plantings it accepts (the sim
 * passes "present this year"). Without it, every planting in the plan counts.
 */
export function hasPollinationPartner(site: Site, index: number, counts?: (j: number) => boolean): boolean {
  const me = site.plantings[index];
  if (!me) return false;
  const plant = getPlant(me.plantId);
  if (plant.pollination.kind === "self") return true;
  const { kind, partnerGroup: group, maxDistanceFt } = plant.pollination;
  return site.plantings.some((other, j) => {
    if (j === index) return false;
    if (counts && !counts(j)) return false;
    const otherPlant = getPlant(other.plantId);
    if (partnerGroup(otherPlant) !== group) return false;
    if (kind === "dioecious" && me.sex && other.sex && me.sex === other.sex) return false;
    return distance(me.x, me.y, other.x, other.y) <= maxDistanceFt;
  });
}

function initialState(planting: Planting, index: number): PlantState {
  const plant = getPlant(planting.plantId);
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
    yieldIndex: 0,
    hasPartner: false,
    isMale: planting.sex === "male" && plant.pollination.kind === "dioecious",
    hasYielded: false,
    deepShadeYears: 0,
  };
}

export function simulate(site: Site, options: SimulationOptions): YearSnapshot[] {
  const sunElevation = site.sunElevationDeg ?? 60;
  const states = site.plantings.map((p, i) => initialState(p, i));
  const snapshots: YearSnapshot[] = [];

  for (let year = 0; year <= options.years; year++) {
    const events: string[] = [];

    // 1. Size from progress.
    for (const s of states) {
      const planting = site.plantings[s.index]!;
      const plant = getPlant(s.plantId);
      const plantedYear = planting.plantedYear ?? 0;
      const wasPresent = s.present;
      s.present = s.alive && year >= plantedYear;
      if (s.present && !wasPresent) events.push(`Planted ${s.label}.`);
      if (!s.present) {
        s.heightFt = 0;
        s.spreadFt = 0;
        continue;
      }
      const f = sizeFraction(s.progress, plant.yearsToMature);
      s.heightFt = plant.matureHeightFt * f;
      s.spreadFt = plant.matureSpreadFt * f;
    }

    // Partners are re-checked every year against plants that are present.
    for (const s of states) {
      s.hasPartner = hasPollinationPartner(site, s.index, (j) => states[j]!.present);
    }

    const present = states.filter((s) => s.present);

    // 2. Light.
    for (const s of present) {
      let light = 1;
      for (const other of present) {
        if (other === s || other.heightFt <= s.heightFt) continue;
        const density = getPlant(other.plantId).canopyDensity;
        const covered = coveredFraction(crown(s), shadeFootprint(other, s.heightFt, sunElevation));
        light *= 1 - density * covered;
      }
      s.light = light;
    }

    // 3–5. Growth, survival, yield.
    for (const s of present) {
      const plant = getPlant(s.plantId);
      let growth = s.light >= plant.minLight ? 1 : s.light / plant.minLight;

      const nearFixer = present.some((other) => {
        if (other === s) return false;
        if (!getPlant(other.plantId).functions.includes("nitrogen-fixer")) return false;
        return distance(s.x, s.y, other.x, other.y) <= other.spreadFt / 2 + NITROGEN_REACH_FT;
      });
      if (nearFixer) growth *= NITROGEN_BONUS;
      s.growth = growth;

      if (s.light < plant.minLight * 0.5) {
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

      s.yieldIndex = yieldIndex(plant, s);
      if (s.yieldIndex > 0 && !s.hasYielded) {
        s.hasYielded = true;
        events.push(`First harvest from ${s.label}.`);
      }

      s.progress += growth;
    }

    snapshots.push({ year, plants: states.map((s) => ({ ...s })), events });
  }

  return snapshots;
}

function yieldIndex(plant: Plant, s: PlantState): number {
  if (!s.alive || s.isMale || plant.yearsToFirstYield === null) return 0;
  if (s.progress < plant.yearsToFirstYield) return 0;
  const span = Math.max(1, plant.yearsToMature - plant.yearsToFirstYield);
  const maturity = Math.min(1, 0.1 + (0.9 * (s.progress - plant.yearsToFirstYield)) / span);
  const lightFactor = Math.min(1, s.light / plant.minLight);
  const pollination = s.hasPartner ? 1 : NO_PARTNER_YIELD;
  return maturity * lightFactor * pollination;
}

function pct(x: number): string {
  return `${Math.round(x * 100)}%`;
}
