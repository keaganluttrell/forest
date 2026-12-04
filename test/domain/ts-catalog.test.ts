/** Integrity of the real catalog data (step 5 of plan 001). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { tsCatalogSource } from "../../src/adapters/ts-catalog/index.ts";
import { findPattern, validateCatalog } from "../../src/domain/catalog.ts";
import { checkPattern, defaultChecks } from "../../src/domain/checks.ts";
import { patternId } from "../../src/domain/ids.ts";
import { defaultRules, deriveRelationships } from "../../src/domain/rules.ts";
import { isLivestock, isPlant } from "../../src/domain/unit.ts";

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
  assert.deepEqual(report.livestock.map((r) => `${r.from} ${r.kind} ${r.to}`), ["elderberry toxic-to sheep", "elderberry toxic-to cattle"]);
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

test("the catalog has seven patterns", () => {
  assert.deepEqual(catalog.patterns.map((p) => p.id), [
    "native-persimmon-guild",
    "pawpaw-understory",
    "disease-resistant-apple-guild",
    "under-black-walnut",
    "walnut-silvopasture",
    "oak-guild",
    "hickory-guild",
  ]);
});

test("oak-guild and hickory-guild keep Shepard's lists, each with a fixer, an insectary, and a groundcover, and no conflicts", () => {
  const members: Record<string, string[]> = {
    "oak-guild": ["white-oak", "american-hazelnut", "apple", "american-plum", "black-raspberry", "missouri-gooseberry", "summer-grape", "false-indigo", "wild-bergamot", "wild-strawberry"],
    "hickory-guild": ["shagbark-hickory", "american-persimmon", "pawpaw", "american-plum", "black-raspberry", "elderberry", "summer-grape", "maypop", "false-indigo", "yarrow"],
  };
  for (const [id, expected] of Object.entries(members)) {
    const p = findPattern(catalog, patternId(id));
    assert.ok(p, id);
    assert.deepEqual(p.members, expected, id);
    const report = checkPattern(catalog, p, defaultRules, defaultChecks);
    assert.ok(!report.findings.some((f) => f.severity === "conflict"), id);
    for (const check of ["has-nitrogen-fixer", "has-insectary", "has-groundcover"]) {
      assert.ok(report.findings.some((f) => f.check === check && f.severity === "ok"), `${id}: ${check}`);
    }
  }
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

test("plum, muscadine, and summer grape record their toxicity to pets", () => {
  const caution = (id: string): string => {
    const u = catalog.units.find((x) => x.id === id);
    assert.ok(u, id);
    return u.cautions.join(" ");
  };
  assert.match(caution("american-plum"), /cyanogenic glycosides.*ASPCA/);
  assert.match(caution("muscadine"), /kidney failure in dogs/);
  assert.match(caution("summer-grape"), /kidney failure in dogs/);
});

test("chicken, sheep, hog, and cattle are livestock animals", () => {
  assert.deepEqual(catalog.units.filter(isLivestock).map((u) => u.id), ["chicken", "sheep", "hog", "cattle"]);
  assert.deepEqual(catalog.units.filter((u) => u.kind === "animal" && !u.livestock).map((u) => u.id), ["zebra-swallowtail", "white-tailed-deer", "parasitoid-wasps"]);
});

test("every toxic-to edge is also in the plant's cautions, naming the animal", () => {
  const toxic = catalog.relationships.filter((r) => r.kind === "toxic-to");
  assert.ok(toxic.length >= 3);
  for (const r of toxic) {
    const plant = catalog.units.find((u) => u.id === r.from);
    const animal = catalog.units.find((u) => u.id === r.to);
    assert.ok(plant && animal, `${r.from} → ${r.to}`);
    const name = animal.commonName.toLowerCase();
    assert.ok(plant.cautions.some((c) => c.toLowerCase().includes(name)), `${plant.id}: add a caution that names ${name}`);
  }
});

test("every livestock edge cites a recorded source", () => {
  const livestock = new Set<string>(catalog.units.filter(isLivestock).map((u) => u.id));
  const sources = new Set<string>(catalog.sources.map((s) => s.id));
  const edges = catalog.relationships.filter((r) => livestock.has(r.from) || livestock.has(r.to));
  assert.equal(edges.length, 20);
  for (const r of edges) {
    assert.notEqual(r.evidence.level, "rule");
    if (r.evidence.level !== "rule") assert.ok(sources.has(r.evidence.source), `${r.from} ${r.kind} ${r.to}`);
  }
});

test("walnut-silvopasture flags clover bloat as its one conflict", () => {
  const p = findPattern(catalog, patternId("walnut-silvopasture"));
  assert.ok(p);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  const conflicts = report.findings.filter((f) => f.severity === "conflict");
  assert.equal(conflicts.length, 1);
  assert.deepEqual(conflicts[0]?.units, ["white-clover", "sheep"]);
  for (const check of ["has-nitrogen-fixer", "has-groundcover"]) {
    assert.ok(report.findings.some((f) => f.check === check && f.severity === "ok"), check);
  }
  const threats = report.findings.filter((f) => f.check === "outside-threats").map((f) => f.message.split(":")[0]);
  assert.deepEqual(threats, ["American plum → Sheep (toxic-to)", "American elderberry → Sheep (toxic-to)", "White oak → Sheep (toxic-to)", "Black locust → Sheep (toxic-to)"]);
});

test("the plants toxic to cattle are the ones the sources name", () => {
  const toCattle = catalog.relationships.filter((r) => r.kind === "toxic-to" && r.to === "cattle").map((r) => r.from);
  assert.deepEqual(toCattle.sort(), ["american-plum", "black-locust", "comfrey", "daffodil", "elderberry", "partridge-pea", "white-clover", "white-oak"]);
});

test("black locust feeds nitrogen to apple, and no nitrogen edge goes into groundnut", () => {
  const derived = deriveRelationships(catalog.units, defaultRules);
  assert.ok(derived.some((r) => r.from === "black-locust" && r.to === "apple" && r.kind === "nitrogen" && r.effect === "helps"));
  assert.ok(!derived.some((r) => r.to === "groundnut" && r.kind === "nitrogen"));
});

test("the fungi are shiitake, oyster, and wine cap, each with a method, a mushroom, and an identification caution", () => {
  const fungi = catalog.units.filter((u) => u.kind === "fungus");
  assert.deepEqual(fungi.map((u) => u.id), ["shiitake", "oyster-mushroom", "wine-cap"]);
  for (const u of fungi) {
    assert.ok(u.methods.length > 0, `${u.id}: methods`);
    assert.ok(u.produces.some((p) => p.what === "mushroom"), `${u.id}: a mushroom product`);
    assert.ok(u.cautions.some((c) => /sure/i.test(c)), `${u.id}: an identification caution`);
  }
});

test("shiitake acquires nutrients from white oak, citing a recorded source", () => {
  const edge = catalog.relationships.find((r) => r.from === "shiitake" && r.to === "white-oak");
  assert.ok(edge);
  assert.equal(edge.kind, "acquires-nutrients-from");
  const evidence = edge.evidence;
  assert.ok(evidence.level === "extension" && catalog.sources.some((s) => s.id === evidence.source), JSON.stringify(evidence));
});

test("oak-guild doesn't list shiitake as wildlife", () => {
  const p = findPattern(catalog, patternId("oak-guild"));
  assert.ok(p);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  assert.ok(!report.supports.some((u) => u.kind === "fungus"), report.supports.map((u) => u.id).join(", "));
});
