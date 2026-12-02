import assert from "node:assert/strict";
import { test } from "node:test";
import { allRelationships, validateCatalog, type Catalog } from "../../src/domain/catalog.ts";
import { patternId, sourceId, unitId } from "../../src/domain/ids.ts";
import { defaultRules } from "../../src/domain/rules.ts";
import { animal, plant } from "./fixtures.ts";

const base = (): Catalog => ({
  units: [plant("walnut", ["makes-juglone"]), plant("apple", ["juglone-sensitive"]), animal("deer", { group: "mammal" })],
  relationships: [
    { from: unitId("deer"), to: unitId("apple"), kind: "eats", effect: "harms", why: "Browses.", evidence: { level: "extension", source: sourceId("ext") } },
  ],
  sources: [{ id: sourceId("ext"), title: "Extension" }],
  patterns: [{ id: patternId("p"), name: "P", kind: "mutual-support-guild", description: "", members: [unitId("walnut"), unitId("apple")] }],
});

test("a well-formed catalog has no errors", () => {
  assert.deepEqual(validateCatalog(base()), []);
});

test("unit ids must be kebab-case", () => {
  assert.throws(() => unitId("Black Walnut"));
  assert.equal(unitId("black-walnut"), "black-walnut");
});

test("catches duplicate ids, dangling references, and unknown sources", () => {
  const c = base();
  c.units.push(plant("apple", []));
  c.relationships.push({ from: unitId("deer"), to: unitId("ghost"), kind: "eats", effect: "harms", why: "", evidence: { level: "research", source: sourceId("nope") } });
  c.patterns.push({ id: patternId("q"), name: "Q", kind: "windbreak", description: "", members: [unitId("ghost")] });
  const errors = validateCatalog(c).join("\n");
  assert.match(errors, /Duplicate unit id "apple"/);
  assert.match(errors, /unknown unit "ghost"/);
  assert.match(errors, /unknown source "nope"/);
  assert.match(errors, /Pattern "q": unknown unit "ghost"/);
});

test("rule-derived edges can't be stored as recorded ones", () => {
  const c = base();
  c.relationships.push({ from: unitId("walnut"), to: unitId("apple"), kind: "juglone", effect: "harms", why: "", evidence: { level: "rule", rule: "juglone-harm" } });
  assert.match(validateCatalog(c).join("\n"), /computed, not recorded/);
});

test("catches contradictory properties", () => {
  const c = base();
  c.units.push(plant("confused", ["juglone-sensitive", "juglone-tolerant"]));
  c.units.push(plant("fixer", [], { nitrogenFixation: "high" }));
  const errors = validateCatalog(c).join("\n");
  assert.match(errors, /both juglone-sensitive and juglone-tolerant/);
  assert.match(errors, /disagrees with the nitrogen-fixer trait/);
});

test("growth.yearsToFirstYield is null exactly when the plant produces no food", () => {
  const growth = { yearsToMature: 4, minLight: 0.5, canopyDensity: 0.5 };
  const c = base();
  c.units.push(plant("mulch-only", [], { produces: [{ what: "mulch", months: [6] }], growth: { ...growth, yearsToFirstYield: null } }));
  c.units.push(plant("bare", [], { produces: [], growth: { ...growth, yearsToFirstYield: null } }));
  assert.deepEqual(validateCatalog(c), [], "null with no food is fine");

  c.units.push(plant("fruit-never", [], { growth: { ...growth, yearsToFirstYield: null } }));
  c.units.push(plant("mulch-harvest", [], { produces: [{ what: "mulch", months: [6] }], growth: { ...growth, yearsToFirstYield: 2 } }));
  const errors = validateCatalog(c);
  assert.equal(errors.length, 2);
  assert.match(errors[0] ?? "", /^fruit-never: growth\.yearsToFirstYield must be null exactly when it produces no food/);
  assert.match(errors[1] ?? "", /^mulch-harvest: growth\.yearsToFirstYield/);
});

test("a recorded edge replaces the same rule-derived edge", () => {
  const c = base();
  c.relationships.push({ from: unitId("walnut"), to: unitId("apple"), kind: "juglone", effect: "harms", why: "Recorded.", evidence: { level: "extension", source: sourceId("ext") } });
  const juglone = allRelationships(c, defaultRules).filter((e) => e.kind === "juglone");
  assert.equal(juglone.length, 1);
  assert.equal(juglone[0]?.evidence.level, "extension");
});

test("allRelationships = recorded + derived", () => {
  const edges = allRelationships(base(), defaultRules);
  assert.equal(edges.length, 2);
  assert.ok(edges.some((e) => e.kind === "juglone" && e.evidence.level === "rule"));
  assert.ok(edges.some((e) => e.kind === "eats" && e.evidence.level === "extension"));
});
