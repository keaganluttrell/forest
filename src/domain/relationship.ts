/**
 * Relationships: typed, directed edges between units ("from" acts on "to").
 *
 * Kinds that exist in GloBI (Global Biotic Interactions) use its names, so
 * GloBI records can be imported later. Kinds GloBI doesn't cover are "local".
 */
import type { SourceId, UnitId } from "./ids.ts";

export const GLOBI_KINDS = ["host-of", "pollinates", "visits-flowers-of", "eats", "parasite-of", "pathogen-of", "acquires-nutrients-from"] as const;
export const LOCAL_KINDS = ["juglone", "nitrogen", "mulches", "decoys", "toxic-to", "controls-pests-of"] as const;

export type RelationshipKind = (typeof GLOBI_KINDS)[number] | (typeof LOCAL_KINDS)[number];

/**
 * Good or bad for the planting, from the grower's point of view.
 * "Deer eats apple" harms. "Pawpaw is host-of zebra swallowtail" helps
 * (habitat is a goal). "Walnut juglone reaches pawpaw" is neutral (tolerated).
 */
export type Effect = "helps" | "harms" | "neutral";

export type EvidenceLevel = "research" | "extension" | "practitioner";

export type Evidence =
  /** Recorded from a source in the catalog. */
  | { level: EvidenceLevel; source: SourceId }
  /** Derived from unit properties by a named rule. */
  | { level: "rule"; rule: string };

export interface Relationship {
  from: UnitId;
  to: UnitId;
  kind: RelationshipKind;
  effect: Effect;
  /** One plain sentence: why this happens, or what to do about it. */
  why: string;
  evidence: Evidence;
}

/** Edges touching a unit, in either direction. */
export function relationshipsOf(edges: readonly Relationship[], id: UnitId): Relationship[] {
  return edges.filter((r) => r.from === id || r.to === id);
}
