/**
 * Checks: questions every pattern should answer. Each is a pure function of
 * the pattern's members and the edges around them.
 */
import type { Catalog } from "./catalog.ts";
import { allRelationships, findUnit } from "./catalog.ts";
import type { UnitId } from "./ids.ts";
import type { Check, Finding, Pattern, PatternContext } from "./pattern.ts";
import type { Relationship } from "./relationship.ts";
import type { Rule } from "./rules.ts";
import { hasTrait, isLivestock, isPlant, type Trait, type Unit } from "./unit.ts";

function hasFunction(name: string, trait: Trait, label: string, suggestion: string): Check {
  return {
    name,
    description: `Does any member have the ${trait} trait?`,
    run: ({ members }) => {
      const found = members.filter((u) => hasTrait(u, trait));
      return [
        found.length
          ? { check: name, severity: "ok", message: `${label}: ${names(found)}.`, units: found.map((u) => u.id) }
          : { check: name, severity: "warn", message: `No ${label.toLowerCase()}. ${suggestion}`, units: [] },
      ];
    },
  };
}

export const hasNitrogenFixer = hasFunction("has-nitrogen-fixer", "nitrogen-fixer", "Nitrogen-fixer", "Add one to feed the woody plants.");
export const hasInsectary = hasFunction("has-insectary", "insectary", "Insectary plant", "Add one to feed pollinators and pest predators.");
export const hasGroundcover = hasFunction("has-groundcover", "groundcover", "Groundcover", "Bare soil invites weeds; add one.");

export const noConflictsInside: Check = {
  name: "no-conflicts-inside",
  description: "Does any member harm another member?",
  run: ({ inside, members }) => {
    const harms = inside.filter((r) => r.effect === "harms");
    if (harms.length === 0) {
      return [{ check: "no-conflicts-inside", severity: "ok", message: "No member harms another.", units: [] }];
    }
    return harms.map((r) => ({
      check: "no-conflicts-inside",
      severity: "conflict",
      message: `${nameOf(members, r.from)} → ${nameOf(members, r.to)} (${r.kind}): ${r.why}`,
      units: [r.from, r.to],
    }));
  },
};

export const partnersNeeded: Check = {
  name: "partners-needed",
  description: "Which members need a second, genetically different plant to fruit?",
  run: ({ members }) =>
    members
      .filter((u) => isPlant(u) && u.pollination.kind !== "self")
      .map((u) => ({
        check: "partners-needed",
        severity: "warn",
        message: `${u.commonName} needs a partner: plant two genetically different ones (or both sexes).`,
        units: [u.id],
      })),
};

export const outsideThreats: Check = {
  name: "outside-threats",
  description: "What outside the pattern harms its members?",
  run: ({ outside, members, neighbors }) =>
    outside
      .filter((r) => r.effect === "harms" && members.some((m) => m.id === r.to))
      .map((r) => ({
        check: "outside-threats",
        severity: "warn",
        message: `${nameOf(neighbors, r.from)} → ${nameOf(members, r.to)} (${r.kind}): ${r.why}`,
        units: [r.from, r.to],
      })),
};

export const defaultChecks: readonly Check[] = [
  hasNitrogenFixer,
  hasInsectary,
  hasGroundcover,
  noConflictsInside,
  partnersNeeded,
  outsideThreats,
];

export interface PatternReport {
  pattern: Pattern;
  members: Unit[];
  findings: Finding[];
  /** Relationships among members. */
  inside: Relationship[];
  /** Wild animals outside the pattern linked to members by a helping edge (habitat, beneficials). Livestock and fungi aren't counted here. */
  supports: Unit[];
  /** Edges between a member and an outside livestock unit (forage, cleanup, toxicity), helping or harming. */
  livestock: Relationship[];
}

/** Everything about a pattern: its members, the edges around them, and every check's findings. */
export function checkPattern(catalog: Catalog, pattern: Pattern, rules: readonly Rule[], checks: readonly Check[]): PatternReport {
  const ids = new Set<UnitId>(pattern.members);
  const members = pattern.members.map((id) => {
    const u = findUnit(catalog, id);
    if (!u) throw new Error(`Pattern "${pattern.id}" references unknown unit "${id}". Run validateCatalog() first.`);
    return u;
  });
  const edges = allRelationships(catalog, rules);
  const inside = edges.filter((r) => ids.has(r.from) && ids.has(r.to));
  const outside = edges.filter((r) => ids.has(r.from) !== ids.has(r.to));
  const neighborIds = new Set(outside.map((r) => (ids.has(r.from) ? r.to : r.from)));
  const neighbors = catalog.units.filter((u) => neighborIds.has(u.id));
  const ctx: PatternContext = { members, inside, outside, neighbors };

  // Either direction: "pawpaw host-of swallowtail" and "wasps visit-flowers-of yarrow" both mean the member supports it.
  const supportIds = new Set(outside.filter((r) => r.effect === "helps").map((r) => (ids.has(r.from) ? r.to : r.from)));
  const supports = catalog.units.filter((u) => supportIds.has(u.id) && u.kind === "animal" && !isLivestock(u));
  const livestockIds = new Set(catalog.units.filter(isLivestock).map((u) => u.id));
  const livestock = outside.filter((r) => livestockIds.has(ids.has(r.from) ? r.to : r.from));

  return { pattern, members, findings: checks.flatMap((c) => c.run(ctx)), inside, supports, livestock };
}

function names(units: Unit[]): string {
  return units.map((u) => u.commonName).join(", ");
}

function nameOf(units: Unit[], id: UnitId): string {
  return units.find((u) => u.id === id)?.commonName ?? id;
}
