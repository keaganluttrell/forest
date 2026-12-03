/**
 * Patterns: a set of units meant to work together, plus the checks it must
 * pass. Kinds follow Edible Forest Gardens (guild types) and the USDA National
 * Agroforestry Center's five practices (farm scale).
 */
import type { PatternId, UnitId } from "./ids.ts";
import type { Relationship } from "./relationship.ts";
import type { Unit } from "./unit.ts";

export const PATTERN_KINDS = [
  "mutual-support-guild",
  "resource-partitioning-guild",
  "alley-row",
  "windbreak",
  "silvopasture",
  "forest-farming",
  "riparian-buffer",
] as const;
export type PatternKind = (typeof PATTERN_KINDS)[number];

export interface Pattern {
  id: PatternId;
  name: string;
  kind: PatternKind;
  description: string;
  /** Species in the pattern. Each counts once; quantities come later. */
  members: UnitId[];
}

export type Severity = "ok" | "warn" | "conflict";

export interface Finding {
  check: string;
  severity: Severity;
  message: string;
  units: UnitId[];
}

/** What a check gets to look at. */
export interface PatternContext {
  members: Unit[];
  /** Edges with both ends inside the pattern. */
  inside: Relationship[];
  /** Edges between a member and a unit outside the pattern (wildlife, pests). */
  outside: Relationship[];
  /** The units outside the pattern at the other end of `outside` edges, so findings can name them. */
  neighbors: Unit[];
}

export interface Check {
  name: string;
  description: string;
  run: (ctx: PatternContext) => Finding[];
}
