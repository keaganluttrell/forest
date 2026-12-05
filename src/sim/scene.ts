/**
 * The sim's output reshaped for the 3D view (plan 008): plain, JSON-safe data
 * with nothing but what the viewer draws. Pure and deterministic. Numbers are
 * rounded so the generated page stays small and diffs stay stable.
 *
 * The view adds no math. Every size, light value, and death here comes
 * straight from simulate().
 */
import { herdIsIn, type HerdPlacement, type Placement, type Site } from "../domain/site.ts";
import type { Layer } from "../domain/unit.ts";
import { DEFAULT_SUN_ELEVATION_DEG, type YearSnapshot } from "./simulate.ts";

export interface ScenePlant {
  /** Position in site.plantings. */
  index: number;
  plantId: string;
  /** The planting's label, or the plant's common name. */
  label: string;
  commonName: string;
  layer: Layer;
  /** Feet east of the west edge. */
  x: number;
  /** Feet south of the north edge. */
  y: number;
  /** Light the plant needs to grow at full speed (growth.minLight). */
  minLight: number;
  isMale: boolean;
}

export interface SceneFramePlant {
  /** Planted and alive. */
  present: boolean;
  /** false from the year it dies on. The viewer draws a stump. */
  alive: boolean;
  /** Feet, rounded to 0.1. 0 when not present. */
  heightFt: number;
  spreadFt: number;
  /** Fraction of full sun (0–1), rounded to 0.01. Only meaningful when present. */
  light: number;
  /** Present and getting less light than minLight, judged on the unrounded light (as the sim's `shaded` count is). */
  shaded: boolean;
  firstHarvestYear: number | null;
}

export interface SceneFrame {
  year: number;
  /** One entry per ScenePlant, in the same order. */
  plants: SceneFramePlant[];
  events: string[];
}

/** A paddock, drawn as a flat outline (plan 016). */
export interface ScenePaddock {
  /** The paddock's label, or its id. */
  label: string;
  /** North-west corner, feet. */
  x: number;
  y: number;
  widthFt: number;
  lengthFt: number;
  /** Frame years in which at least one herd rotates through it. */
  years: number[];
  /** Herds that use it, by label or common name. */
  herds: string[];
}

export interface Scene {
  siteName: string;
  widthFt: number;
  lengthFt: number;
  sunElevationDeg: number;
  plants: ScenePlant[];
  /** Empty when the site has none. */
  paddocks: ScenePaddock[];
  frames: SceneFrame[];
}

const ft = (x: number): number => Number(x.toFixed(1));
const frac = (x: number): number => Number(x.toFixed(2));

/**
 * `snapshots` come from simulate(site, placements, { herds, ... }). Snapshot
 * plant `k` belongs to `placements[k]`. `herds` come from placeHerds.
 */
export function buildScene(site: Site, placements: readonly Placement[], snapshots: readonly YearSnapshot[], herds: readonly HerdPlacement[] = []): Scene {
  const first = snapshots[0];
  const plants: ScenePlant[] = placements.map(({ index, planting, plant }, k) => ({
    index,
    plantId: plant.id,
    label: planting.label ?? plant.commonName,
    commonName: plant.commonName,
    layer: plant.layer,
    x: planting.x,
    y: planting.y,
    minLight: plant.growth.minLight,
    isMale: first?.plants[k]?.isMale ?? false,
  }));

  const frames: SceneFrame[] = snapshots.map((snap) => ({
    year: snap.year,
    plants: snap.plants.map((s, k) => {
      const present = s.present && s.alive;
      const minLight = placements[k]?.plant.growth.minLight ?? 0;
      return {
        present,
        alive: s.alive,
        heightFt: present ? ft(s.heightFt) : 0,
        spreadFt: present ? ft(s.spreadFt) : 0,
        light: frac(s.light),
        shaded: present && s.light < minLight,
        firstHarvestYear: s.firstHarvestYear,
      };
    }),
    events: [...snap.events],
  }));

  const paddocks: ScenePaddock[] = (site.paddocks ?? []).map((p) => {
    const users = herds.filter(({ herd }) => herd.paddocks.includes(p.id));
    return {
      label: p.label ?? p.id,
      x: p.x,
      y: p.y,
      widthFt: p.widthFt,
      lengthFt: p.lengthFt,
      years: snapshots.map((snap) => snap.year).filter((year) => users.some(({ herd }) => herdIsIn(herd, year))),
      herds: users.map(({ herd, animal }) => herd.label ?? animal.commonName),
    };
  });

  return {
    siteName: site.name,
    widthFt: site.widthFt,
    lengthFt: site.lengthFt,
    sunElevationDeg: site.sunElevationDeg ?? DEFAULT_SUN_ELEVATION_DEG,
    plants,
    paddocks,
    frames,
  };
}
