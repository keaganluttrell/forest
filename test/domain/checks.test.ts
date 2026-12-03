import assert from "node:assert/strict";
import { test } from "node:test";
import type { Catalog } from "../../src/domain/catalog.ts";
import {
  checkPattern,
  defaultChecks,
  hasGroundcover,
  hasInsectary,
  hasNitrogenFixer,
  noConflictsInside,
  outsideThreats,
  partnersNeeded,
} from "../../src/domain/checks.ts";
import { patternId, sourceId, unitId } from "../../src/domain/ids.ts";
import type { PatternContext } from "../../src/domain/pattern.ts";
import { defaultRules } from "../../src/domain/rules.ts";
import { animal, plant } from "./fixtures.ts";

const walnut = plant("walnut", ["makes-juglone"], { layer: "canopy", pollination: { kind: "dioecious", partnerGroup: "walnut", maxDistanceFt: 100 } });
const apple = plant("apple", ["juglone-sensitive"], { pollination: { kind: "needs-partner", partnerGroup: "malus", maxDistanceFt: 100 } });
const indigo = plant("indigo", ["nitrogen-fixer"], { layer: "shrub" });
const yarrow = plant("yarrow", ["insectary", "groundcover"], { layer: "groundcover", produces: [] });
const deer = animal("deer", { group: "mammal" });
const moth = animal("moth");

const ctx = (members: PatternContext["members"]): PatternContext => ({ members, inside: [], outside: [], neighbors: [] });

test("function checks pass when present and warn when missing", () => {
  assert.equal(hasNitrogenFixer.run(ctx([indigo]))[0]?.severity, "ok");
  assert.equal(hasNitrogenFixer.run(ctx([apple]))[0]?.severity, "warn");
  assert.equal(hasInsectary.run(ctx([yarrow]))[0]?.severity, "ok");
  assert.equal(hasInsectary.run(ctx([apple]))[0]?.severity, "warn");
  assert.equal(hasGroundcover.run(ctx([yarrow]))[0]?.severity, "ok");
  assert.equal(hasGroundcover.run(ctx([walnut]))[0]?.severity, "warn");
});

test("partners-needed lists each member that needs a partner", () => {
  const f = partnersNeeded.run(ctx([walnut, apple, yarrow]));
  assert.deepEqual(f.map((x) => x.units[0]), [walnut.id, apple.id]);
  assert.equal(partnersNeeded.run(ctx([yarrow])).length, 0);
});

const catalog: Catalog = {
  units: [walnut, apple, indigo, yarrow, deer, moth],
  relationships: [
    { from: deer.id, to: apple.id, kind: "eats", effect: "harms", why: "Deer browse young apples.", evidence: { level: "extension", source: sourceId("ext") } },
    { from: walnut.id, to: moth.id, kind: "host-of", effect: "helps", why: "Host plant.", evidence: { level: "research", source: sourceId("ext") } },
  ],
  sources: [{ id: sourceId("ext"), title: "Extension" }],
  patterns: [],
};

test("checkPattern: a walnut with an apple is a conflict; deer is an outside threat; moth is supported", () => {
  const report = checkPattern(
    catalog,
    { id: patternId("bad"), name: "Bad", kind: "mutual-support-guild", description: "", members: [walnut.id, apple.id] },
    defaultRules,
    defaultChecks,
  );
  const conflicts = report.findings.filter((f) => f.severity === "conflict");
  assert.equal(conflicts.length, 1);
  assert.deepEqual(conflicts[0]?.units, [walnut.id, apple.id]);
  const threat = report.findings.find((f) => f.check === outsideThreats.name && f.units.includes(deer.id));
  assert.equal(threat?.message, "deer → apple (eats): Deer browse young apples.", "names both ends, like a conflict");
  assert.deepEqual(report.supports.map((u) => u.id), [moth.id]);
});

test("checkPattern: a healthy guild has no conflicts", () => {
  const report = checkPattern(
    catalog,
    { id: patternId("good"), name: "Good", kind: "mutual-support-guild", description: "", members: [apple.id, indigo.id, yarrow.id] },
    defaultRules,
    defaultChecks,
  );
  assert.ok(!report.findings.some((f) => f.severity === "conflict"));
  assert.ok(report.findings.some((f) => f.check === noConflictsInside.name && f.severity === "ok"));
  assert.ok(report.inside.some((r) => r.kind === "nitrogen" && r.to === unitId("apple")));
});

test("checkPattern throws on an unknown member", () => {
  assert.throws(() =>
    checkPattern(catalog, { id: patternId("x"), name: "X", kind: "windbreak", description: "", members: [unitId("ghost")] }, defaultRules, defaultChecks),
  );
});

test("checkPattern: livestock goes in the livestock list, not in supports", () => {
  const hen = animal("hen", { group: "bird", livestock: true, native: false });
  const ewe = animal("ewe", { group: "mammal", livestock: true, native: false });
  const ev = { level: "extension", source: sourceId("ext") } as const;
  const c: Catalog = {
    ...catalog,
    units: [...catalog.units, hen, ewe],
    relationships: [
      ...catalog.relationships,
      { from: hen.id, to: apple.id, kind: "controls-pests-of", effect: "helps", why: "Eats dropped-fruit larvae.", evidence: ev },
      { from: apple.id, to: ewe.id, kind: "toxic-to", effect: "harms", why: "Fixture only.", evidence: ev },
    ],
  };
  const report = checkPattern(
    c,
    { id: patternId("orchard"), name: "Orchard", kind: "silvopasture", description: "", members: [walnut.id, apple.id] },
    defaultRules,
    defaultChecks,
  );
  assert.deepEqual(report.supports.map((u) => u.id), [moth.id], "a helping livestock edge isn't wildlife");
  assert.deepEqual(
    report.livestock.map((r) => `${r.from} ${r.kind} ${r.to}`),
    ["hen controls-pests-of apple", "apple toxic-to ewe"],
  );
  assert.ok(!report.findings.some((f) => f.check === outsideThreats.name && f.units.includes(ewe.id)), "a toxic plant isn't a threat to the pattern");

  // With the ewe inside, the outside apple is a threat to it, not a livestock link.
  const pasture = checkPattern(c, { id: patternId("pasture"), name: "Pasture", kind: "silvopasture", description: "", members: [walnut.id, ewe.id] }, defaultRules, defaultChecks);
  assert.deepEqual(pasture.livestock, []);
  assert.ok(pasture.findings.some((f) => f.check === outsideThreats.name && f.units.includes(ewe.id)));
});
