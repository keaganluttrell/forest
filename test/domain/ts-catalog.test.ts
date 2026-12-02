/** Integrity of the real catalog data (step 5 of plan 001). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { tsCatalogSource } from "../../src/adapters/ts-catalog/index.ts";
import { findPattern, validateCatalog } from "../../src/domain/catalog.ts";
import { checkPattern, defaultChecks } from "../../src/domain/checks.ts";
import { patternId } from "../../src/domain/ids.ts";
import { defaultRules } from "../../src/domain/rules.ts";
import { isPlant } from "../../src/domain/unit.ts";

const catalog = tsCatalogSource.load();

test("the catalog loads and validates", () => {
  assert.deepEqual(validateCatalog(catalog), []);
  assert.ok(catalog.units.length >= 9);
});

test("every plant grows in Middle Tennessee (zones 7a–7b)", () => {
  for (const u of catalog.units.filter(isPlant)) {
    assert.ok(u.zones.min <= 7 && u.zones.max >= 7.5, `${u.id} zones ${u.zones.min}–${u.zones.max}`);
  }
});

test("external ids are never filled in by hand", () => {
  for (const u of catalog.units) {
    assert.deepEqual(u.externalIds, {}, `${u.id}: externalIds must come from an importer`);
  }
});

test("every source has a URL and every relationship cites one", () => {
  for (const s of catalog.sources) assert.ok(s.url?.startsWith("https://"), s.id);
  for (const r of catalog.relationships) assert.notEqual(r.evidence.level, "rule");
});

test("under-black-walnut reports the walnut → apple juglone conflict", () => {
  const p = findPattern(catalog, patternId("under-black-walnut"));
  assert.ok(p);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  const conflict = report.findings.find((f) => f.severity === "conflict");
  assert.ok(conflict?.message.includes("Black walnut") && conflict.message.includes("Apple"), conflict?.message);
  assert.equal(report.findings.filter((f) => f.severity === "conflict").length, 1, "pawpaw and persimmon tolerate juglone");
});

test("native-persimmon-guild has no conflicts and supports wildlife", () => {
  const p = findPattern(catalog, patternId("native-persimmon-guild"));
  assert.ok(p);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  assert.ok(!report.findings.some((f) => f.severity === "conflict"));
  assert.ok(report.findings.some((f) => f.check === "has-nitrogen-fixer" && f.severity === "ok"));
  assert.deepEqual(report.supports.map((u) => u.id), ["parasitoid-wasps"], "no pawpaw, so no zebra swallowtail");
});

test("pawpaw-understory supports the zebra swallowtail and has no conflicts", () => {
  const p = findPattern(catalog, patternId("pawpaw-understory"));
  assert.ok(p);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  assert.ok(!report.findings.some((f) => f.severity === "conflict"));
  assert.ok(report.supports.some((u) => u.id === "zebra-swallowtail"));
});

test("disease-resistant-apple-guild has a fixer, an insectary, and a groundcover, and no conflicts", () => {
  const p = findPattern(catalog, patternId("disease-resistant-apple-guild"));
  assert.ok(p);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  assert.ok(!report.findings.some((f) => f.severity === "conflict"));
  for (const check of ["has-nitrogen-fixer", "has-insectary", "has-groundcover"]) {
    assert.ok(report.findings.some((f) => f.check === check && f.severity === "ok"), check);
  }
});

test("the catalog has four patterns", () => {
  assert.deepEqual(catalog.patterns.map((p) => p.id), ["native-persimmon-guild", "pawpaw-understory", "disease-resistant-apple-guild", "under-black-walnut"]);
});

test("every plant records its juglone status, or says it is unknown", () => {
  const known = ["makes-juglone", "juglone-sensitive", "juglone-tolerant"] as const;
  for (const u of catalog.units.filter(isPlant)) {
    const hasTrait = u.traits.some((t) => known.some((k) => k === t));
    const saysUnknown = u.notes.some((n) => /juglone tolerance unknown/i.test(n));
    assert.ok(hasTrait || saysUnknown, `${u.id}: add a juglone trait or a "Juglone tolerance unknown" note`);
  }
});

test("every plant has a height, a spread, and growth numbers in range", () => {
  for (const u of catalog.units.filter(isPlant)) {
    assert.ok(u.heightFt > 0 && u.spreadFt > 0, `${u.id}: heightFt and spreadFt`);
    assert.ok(u.growth.minLight >= 0 && u.growth.minLight <= 1, `${u.id}: minLight`);
    assert.ok(u.growth.canopyDensity >= 0 && u.growth.canopyDensity <= 1, `${u.id}: canopyDensity`);
  }
});

test("plum and muscadine record their toxicity to pets", () => {
  const caution = (id: string): string => {
    const u = catalog.units.find((x) => x.id === id);
    assert.ok(u, id);
    return u.cautions.join(" ");
  };
  assert.match(caution("american-plum"), /cyanogenic glycosides.*ASPCA/);
  assert.match(caution("muscadine"), /kidney failure in dogs/);
});
