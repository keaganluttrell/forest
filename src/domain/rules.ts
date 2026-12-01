/**
 * Rules turn unit properties into relationships, so common facts don't have
 * to be written by hand for every pair. A rule is a pure function of two
 * units: it returns an edge from `a` to `b`, or null.
 *
 * Only facts that hold wherever the units are planted belong here. Effects
 * that depend on placement (shade, root competition) wait for site layout.
 */
import type { Relationship } from "./relationship.ts";
import { hasTrait, isPlant, isWoody, producesFood, type Unit } from "./unit.ts";

export interface Rule {
  name: string;
  description: string;
  apply: (a: Unit, b: Unit) => Relationship | null;
}

export const jugloneHarm: Rule = {
  name: "juglone-harm",
  description: "A juglone producer harms juglone-sensitive plants.",
  apply: (a, b) =>
    hasTrait(a, "makes-juglone") && hasTrait(b, "juglone-sensitive")
      ? {
          from: a.id,
          to: b.id,
          kind: "juglone",
          effect: "harms",
          why: `Juglone from ${a.commonName} roots stunts or kills ${b.commonName}. Keep it beyond the walnut's root zone.`,
          evidence: { level: "rule", rule: "juglone-harm" },
        }
      : null,
};

export const jugloneTolerated: Rule = {
  name: "juglone-tolerated",
  description: "Juglone-tolerant plants are safe near a juglone producer.",
  apply: (a, b) =>
    hasTrait(a, "makes-juglone") && hasTrait(b, "juglone-tolerant")
      ? {
          from: a.id,
          to: b.id,
          kind: "juglone",
          effect: "neutral",
          why: `${b.commonName} tolerates juglone, so it's safe near ${a.commonName}.`,
          evidence: { level: "rule", rule: "juglone-tolerated" },
        }
      : null,
};

export const nitrogenSupport: Rule = {
  name: "nitrogen-support",
  description: "A nitrogen-fixer supports woody food plants.",
  apply: (a, b) =>
    hasTrait(a, "nitrogen-fixer") && isPlant(b) && isWoody(b) && producesFood(b) && !hasTrait(b, "nitrogen-fixer")
      ? {
          from: a.id,
          to: b.id,
          kind: "nitrogen",
          effect: "helps",
          why: `${a.commonName} fixes nitrogen. Its leaf and root turnover feeds ${b.commonName} (a modest effect, larger when cut back as mulch).`,
          evidence: { level: "rule", rule: "nitrogen-support" },
        }
      : null,
};

export const defaultRules: readonly Rule[] = [jugloneHarm, jugloneTolerated, nitrogenSupport];

/** Apply every rule to every ordered pair of distinct units. */
export function deriveRelationships(units: readonly Unit[], rules: readonly Rule[]): Relationship[] {
  const out: Relationship[] = [];
  for (const a of units) {
    for (const b of units) {
      if (a.id === b.id) continue;
      for (const rule of rules) {
        const edge = rule.apply(a, b);
        if (edge) out.push(edge);
      }
    }
  }
  return out;
}
