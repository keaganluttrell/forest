/**
 * The catalog: every unit, the relationships recorded from sources, the
 * sources themselves, and named patterns. It's plain data. Adapters build it;
 * the domain only reads it.
 */
import type { PatternId, SourceId, UnitId } from "./ids.ts";
import type { Pattern } from "./pattern.ts";
import type { Relationship, RelationshipKind } from "./relationship.ts";
import { deriveRelationships, type Rule } from "./rules.ts";
import { hasTrait, isPlant, producesFood, type Unit } from "./unit.ts";

/** A reference behind recorded relationships. Matches an entry in resources/. */
export interface Source {
  id: SourceId;
  title: string;
  url?: string;
  license?: string;
}

export interface Catalog {
  units: Unit[];
  /** Relationships recorded from sources. Rule-derived ones are computed, not stored. */
  relationships: Relationship[];
  sources: Source[];
  patterns: Pattern[];
}

export function findUnit(catalog: Catalog, id: UnitId): Unit | undefined {
  return catalog.units.find((u) => u.id === id);
}

export function findPattern(catalog: Catalog, id: PatternId): Pattern | undefined {
  return catalog.patterns.find((p) => p.id === id);
}

/**
 * Recorded relationships plus everything the rules derive. If a rule derives
 * an edge that's also recorded (same from, to, and kind), the recorded one
 * wins: it has a real source.
 */
export function allRelationships(catalog: Catalog, rules: readonly Rule[]): Relationship[] {
  const key = (r: Relationship): string => `${r.from}|${r.kind}|${r.to}`;
  const recorded = new Set(catalog.relationships.map(key));
  const derived = deriveRelationships(catalog.units, rules).filter((r) => !recorded.has(key(r)));
  return [...catalog.relationships, ...derived];
}

/**
 * Structural problems: duplicate ids, references to things that don't exist,
 * and properties that contradict each other. An empty list means it's valid.
 */
export function validateCatalog(catalog: Catalog): string[] {
  const errors: string[] = [];
  const dupes = (ids: string[], what: string): void => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`Duplicate ${what} id "${id}".`);
      seen.add(id);
    }
  };
  dupes(catalog.units.map((u) => u.id), "unit");
  dupes(catalog.sources.map((s) => s.id), "source");
  dupes(catalog.patterns.map((p) => p.id), "pattern");

  const unitIds = new Set<string>(catalog.units.map((u) => u.id));
  const kindOf = new Map<string, Unit["kind"]>(catalog.units.map((u) => [u.id, u.kind]));
  /** Kinds that only make sense in one direction. */
  const direction: Partial<Record<RelationshipKind, [Unit["kind"], Unit["kind"]]>> = {
    "toxic-to": ["plant", "animal"],
    "controls-pests-of": ["animal", "plant"],
    "acquires-nutrients-from": ["fungus", "plant"],
  };
  const sourceIds = new Set<string>(catalog.sources.map((s) => s.id));

  for (const r of catalog.relationships) {
    const label = `Relationship ${r.from} ${r.kind} ${r.to}`;
    if (!unitIds.has(r.from)) errors.push(`${label}: unknown unit "${r.from}".`);
    if (!unitIds.has(r.to)) errors.push(`${label}: unknown unit "${r.to}".`);
    if (r.from === r.to) errors.push(`${label}: a unit can't relate to itself.`);
    const dir = direction[r.kind];
    if (dir && unitIds.has(r.from) && unitIds.has(r.to) && (kindOf.get(r.from) !== dir[0] || kindOf.get(r.to) !== dir[1])) {
      errors.push(`${label}: ${r.kind} must go from a unit of kind ${dir[0]} to one of kind ${dir[1]}.`);
    }
    if (r.evidence.level === "rule") errors.push(`${label}: rule-derived relationships are computed, not recorded.`);
    else if (!sourceIds.has(r.evidence.source)) errors.push(`${label}: unknown source "${r.evidence.source}".`);
  }

  for (const p of catalog.patterns) {
    if (p.members.length === 0) errors.push(`Pattern "${p.id}" has no members.`);
    for (const m of p.members) if (!unitIds.has(m)) errors.push(`Pattern "${p.id}": unknown unit "${m}".`);
    dupes(p.members, `member in pattern "${p.id}": unit`);
  }

  for (const u of catalog.units) {
    if (hasTrait(u, "juglone-sensitive") && hasTrait(u, "juglone-tolerant")) {
      errors.push(`${u.id} can't be both juglone-sensitive and juglone-tolerant.`);
    }
    if (isPlant(u)) {
      if (u.zones.min > u.zones.max) errors.push(`${u.id}: zones.min is above zones.max.`);
      const fixes = u.nitrogenFixation !== undefined && u.nitrogenFixation !== "none";
      if (u.nitrogenFixation !== undefined && fixes !== hasTrait(u, "nitrogen-fixer")) {
        errors.push(`${u.id}: nitrogenFixation "${u.nitrogenFixation}" disagrees with the nitrogen-fixer trait.`);
      }
      if ((u.growth.yearsToFirstYield === null) === producesFood(u)) {
        errors.push(`${u.id}: growth.yearsToFirstYield must be null exactly when it produces no food.`);
      }
    } else if ("layer" in u) {
      errors.push(`${u.id}: only plants have a layer.`);
    }
  }
  return errors;
}
