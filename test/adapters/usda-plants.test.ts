/**
 * USDA PLANTS adapter: parsing, symbol matching, and mapping on made-up
 * fixtures (not copied USDA data), then the real catalog loaded with the
 * committed snapshot (data/usda-plants/snapshot.json). No test calls the network.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { binomialRows, matchSymbol, parseChecklist } from "../../src/adapters/usda-plants/checklist.ts";
import { loadSnapshot, usdaPlantsSource } from "../../src/adapters/usda-plants/index.ts";
import { BLOOM, enrich, usdaProperties } from "../../src/adapters/usda-plants/map.ts";
import { tsCatalogSource } from "../../src/adapters/ts-catalog/index.ts";
import { findUnit, validateCatalog } from "../../src/domain/catalog.ts";
import { unitId } from "../../src/domain/ids.ts";
import { isUsdaCharacteristics, isUsdaProfile, isUsdaSnapshot, type ChecklistRow, type UsdaCharacteristic, type UsdaSnapshot, type UsdaSnapshotPlant } from "../../src/adapters/usda-plants/snapshot.ts";
import { isPlant, type Plant, type Unit } from "../../src/domain/unit.ts";
import { animal, plant } from "../domain/fixtures.ts";

const HEADER = '"Symbol","Synonym Symbol","Scientific Name with Author","Common Name","Family"';

function row(symbol: string, synonymSymbol: string, name: string): ChecklistRow {
  return { symbol, synonymSymbol, scientificNameWithAuthor: name, commonName: "", family: "Testaceae" };
}

function char(name: string, value: string, cultivar: string | null = null): UsdaCharacteristic {
  return { PlantCharacteristicName: name, PlantCharacteristicValue: value, PlantCharacteristicCategory: "Test", CultivarName: cultivar };
}

function entry(unit: string, symbol: string, characteristics: UsdaCharacteristic[], name = "Testus plantus"): UsdaSnapshotPlant {
  return {
    unit,
    query: name,
    checklistRows: [row(symbol, "", `${name} L.`)],
    profile: { Id: 1, Symbol: symbol, AcceptedId: 1, HasCharacteristics: characteristics.length > 0 },
    characteristics,
  };
}

function snapshot(plants: UsdaSnapshotPlant[]): UsdaSnapshot {
  return { retrieved: "2000-01-01", checklistUrl: "https://example.test/list.txt", checklistLastModified: "x", apiBase: "https://example.test/api/", plants };
}

function only(units: Unit[]): Unit {
  assert.equal(units.length, 1);
  return units[0]!;
}

// ── Checklist parsing ──────────────────────────────────────────────────────

test("parseChecklist reads quoted fields, commas and doubled quotes inside, and CRLF", () => {
  const csv = `${HEADER}\r\n"TEPL","","Testus plantus L.","test plant, ""common""","Testaceae"\r\n"TEPL","TEOL","Testus oldname Mill.","","Testaceae"\r\n`;
  assert.deepEqual(parseChecklist(csv), [
    { symbol: "TEPL", synonymSymbol: "", scientificNameWithAuthor: "Testus plantus L.", commonName: 'test plant, "common"', family: "Testaceae" },
    { symbol: "TEPL", synonymSymbol: "TEOL", scientificNameWithAuthor: "Testus oldname Mill.", commonName: "", family: "Testaceae" },
  ]);
});

test("parseChecklist fails loudly on a changed header or a short row", () => {
  assert.throws(() => parseChecklist('"Symbol","Name"\n"A","B"\n'), /Unexpected PLANTS checklist header/);
  assert.throws(() => parseChecklist(`${HEADER}\n"TEPL","","Testus plantus L."\n`), /row 2 has 3 fields/);
});

// ── Symbol matching ────────────────────────────────────────────────────────

test("matchSymbol: the accepted name's own row", () => {
  const rows = [row("TEPL", "", "Testus plantus L."), row("TEPL", "TEOL", "Testus oldname Mill.")];
  assert.deepEqual(matchSymbol(rows, "Testus plantus"), { ok: true, symbol: "TEPL", status: "accepted" });
});

test("matchSymbol: a synonym resolves to the accepted symbol", () => {
  const rows = [row("TEPL", "", "Testus plantus L."), row("TEPL", "TEOL", "Testus oldname Mill.")];
  assert.deepEqual(matchSymbol(rows, "Testus oldname"), { ok: true, symbol: "TEPL", status: "synonym" });
});

test("matchSymbol: a misapplied name (auct.) resolves to the accepted symbol", () => {
  const rows = [row("TEPU", "", "Testus pumilus Mill."), row("TEPU", "TEDO", "Testus domesticus auct. non Borkh.")];
  assert.deepEqual(matchSymbol(rows, "Testus domesticus"), { ok: true, symbol: "TEPU", status: "misapplied" });
});

test("matchSymbol ignores infraspecific rows (var., ssp., subsp., f.)", () => {
  const rows = [
    row("TEPL", "", "Testus plantus L."),
    row("TEPLV", "", "Testus plantus L. var. varius Gray"),
    row("TEPLS", "", "Testus plantus L. ssp. subus Gray"),
    row("TEPLB", "", "Testus plantus L. subsp. subbus Gray"),
    row("TEPLF", "", "Testus plantus L. f. formus Gray"),
  ];
  assert.deepEqual(matchSymbol(rows, "Testus plantus"), { ok: true, symbol: "TEPL", status: "accepted" });
  assert.equal(binomialRows(rows, "Testus plantus").length, 5, "binomialRows keeps them, for the snapshot");
});

test("matchSymbol: zero or several symbols is an error", () => {
  const none = matchSymbol([row("TEPL", "", "Testus plantus L.")], "Testus nullus");
  assert.equal(none.ok, false);
  const two = matchSymbol([row("TEPL", "", "Testus plantus L."), row("TEXX", "TEPL2", "Testus plantus auct. non L.")], "Testus plantus");
  assert.ok(!two.ok && two.error.includes("TEPL, TEXX"), JSON.stringify(two));
});

test("matchSymbol needs both name tokens to match, not a prefix", () => {
  assert.equal(matchSymbol([row("TEPL", "", "Testus plantusii L.")], "Testus plantus").ok, false);
});

// ── Mapping ────────────────────────────────────────────────────────────────

test("shade: the API's inverted Low/Medium/High labels map the right way round", () => {
  const shade = (v: string): unknown => usdaProperties([char("Shade Tolerance", v)]).properties.shadeTolerance;
  assert.equal(shade("High"), "intolerant");
  assert.equal(shade("Medium"), "intermediate");
  assert.equal(shade("Low"), "tolerant");
});

test("shade: the documented Intolerant/Intermediate/Tolerant labels pass through", () => {
  const shade = (v: string): unknown => usdaProperties([char("Shade Tolerance", v)]).properties.shadeTolerance;
  assert.equal(shade("Intolerant"), "intolerant");
  assert.equal(shade("Intermediate"), "intermediate");
  assert.equal(shade("Tolerant"), "tolerant");
});

test("nitrogen fixation maps None/Low/Medium/High", () => {
  const n = (v: string): unknown => usdaProperties([char("Nitrogen Fixation", v)]).properties.nitrogenFixation;
  assert.deepEqual(["None", "Low", "Medium", "High"].map(n), ["none", "low", "medium", "high"]);
});

test("bloom: every USDA Bloom Period value maps to meteorological months", () => {
  const expected: Record<string, number[] | undefined> = {
    "Late Winter": [2],
    Winter: [12, 1, 2],
    "Early Spring": [3],
    "Mid Spring": [4],
    "Late Spring": [5],
    Spring: [3, 4, 5],
    "Early Summer": [6],
    "Mid Summer": [7],
    "Late Summer": [8],
    Summer: [6, 7, 8],
    Fall: [9, 10, 11],
    Indeterminate: undefined,
  };
  assert.deepEqual(Object.keys(BLOOM).sort(), Object.keys(expected).sort());
  for (const [season, months] of Object.entries(expected)) {
    const r = usdaProperties([char("Bloom Period", season)]);
    assert.deepEqual(r.errors, [], season);
    assert.deepEqual(r.properties.bloomMonths, months, season);
  }
  assert.ok(!("bloomMonths" in usdaProperties([char("Bloom Period", "Indeterminate")]).properties), "Indeterminate leaves it unset");
});

test("cultivar rows are ignored", () => {
  const r = usdaProperties([char("Shade Tolerance", "Low"), char("Shade Tolerance", "High", "'Dark Lance'"), char("Nitrogen Fixation", "High", "'Dark Lance'")]);
  assert.deepEqual(r, { properties: { shadeTolerance: "tolerant" }, errors: [] });
});

test("unknown labels and conflicting species values are errors", () => {
  assert.match(usdaProperties([char("Shade Tolerance", "Partial")]).errors.join(), /Unknown USDA "Shade Tolerance" value "Partial"/);
  assert.match(usdaProperties([char("Bloom Period", "Late Fall")]).errors.join(), /Unknown USDA "Bloom Period"/);
  assert.match(usdaProperties([char("Nitrogen Fixation", "Low"), char("Nitrogen Fixation", "High")]).errors.join(), /several species values/);
});

// ── Enrich ─────────────────────────────────────────────────────────────────

test("enrich fills the symbol and USDA properties", () => {
  const u = plant("test-plant", ["nitrogen-fixer"], { scientificName: "Testus plantus" });
  const snap = snapshot([entry("test-plant", "TEPL", [char("Shade Tolerance", "High"), char("Nitrogen Fixation", "Medium"), char("Bloom Period", "Late Spring")])]);
  const r = enrich([u], snap);
  assert.deepEqual(r.errors, []);
  const out = only(r.units);
  assert.ok(isPlant(out));
  assert.deepEqual(out.externalIds, { usdaSymbol: "TEPL" });
  assert.equal(out.shadeTolerance, "intolerant");
  assert.equal(out.nitrogenFixation, "medium");
  assert.deepEqual(out.bloomMonths, [5]);
  assert.deepEqual(u.externalIds, {}, "the input is not mutated");
});

test("enrich: a profile without characteristics gets a symbol and no properties", () => {
  const u = plant("test-plant", [], { scientificName: "Testus plantus" });
  const out = only(enrich([u], snapshot([entry("test-plant", "TEPL", [])])).units);
  assert.ok(isPlant(out));
  assert.deepEqual(out.externalIds, { usdaSymbol: "TEPL" });
  assert.equal(out.shadeTolerance, undefined);
});

test("enrich: a hand value that differs from USDA is an error, not an override", () => {
  const u = plant("test-plant", [], { scientificName: "Testus plantus", shadeTolerance: "tolerant" });
  const r = enrich([u], snapshot([entry("test-plant", "TEPL", [char("Shade Tolerance", "High")])]));
  assert.match(r.errors.join(), /test-plant: shadeTolerance is "tolerant" by hand but USDA gives "intolerant"/);
  assert.equal(only(r.units), u);
});

test("enrich: a hand value that agrees with USDA is fine", () => {
  const u = plant("test-plant", [], { scientificName: "Testus plantus", bloomMonths: [5] });
  assert.deepEqual(enrich([u], snapshot([entry("test-plant", "TEPL", [char("Bloom Period", "Late Spring")])])).errors, []);
});

test("enrich: plants missing from the snapshot, and animals, are unchanged", () => {
  const p = plant("offline-plant", []);
  const a = animal("test-bee");
  const r = enrich([p, a], snapshot([entry("test-plant", "TEPL", [])]));
  assert.deepEqual(r.errors, []);
  assert.equal(r.units[0], p);
  assert.equal(r.units[1], a);
});

test("enrich: a checklist symbol that disagrees with the stored profile is an error", () => {
  const u = plant("test-plant", [], { scientificName: "Testus plantus" });
  const e = entry("test-plant", "TEPL", []);
  const r = enrich([u], snapshot([{ ...e, profile: { ...e.profile, Symbol: "OTHER" } }]));
  assert.match(r.errors.join(), /disagrees with the stored profile symbol OTHER/);
});

test("enrich: a renamed plant whose name no longer matches the snapshot is an error", () => {
  const u = plant("test-plant", [], { scientificName: "Testus renamed" });
  assert.match(enrich([u], snapshot([entry("test-plant", "TEPL", [])])).errors.join(), /No USDA PLANTS checklist row for "Testus renamed"/);
});

// ── Type guards ────────────────────────────────────────────────────────────

test("type guards accept the expected shapes and reject changed ones", () => {
  const good = snapshot([entry("test-plant", "TEPL", [char("Shade Tolerance", "Low")])]);
  assert.ok(isUsdaSnapshot(JSON.parse(JSON.stringify(good))));
  assert.ok(!isUsdaSnapshot({ ...good, plants: [{ ...good.plants[0], profile: { Id: "1", Symbol: "TEPL", AcceptedId: 1, HasCharacteristics: true } }] }));
  assert.ok(!isUsdaSnapshot({ ...good, retrieved: undefined }));

  assert.ok(isUsdaProfile({ Id: 7, Symbol: "TEPL", AcceptedId: 7, HasCharacteristics: true, ExtraField: "ignored" }));
  assert.ok(!isUsdaProfile({ Id: 7, Symbol: "TEPL", AcceptedId: 7 }));
  assert.ok(!isUsdaProfile([]));

  assert.ok(isUsdaCharacteristics([char("Bloom Period", "Mid Spring"), char("Bloom Period", "Mid Spring", "'X'")]));
  assert.ok(!isUsdaCharacteristics([{ PlantCharacteristicName: "Bloom Period", PlantCharacteristicValue: 4, PlantCharacteristicCategory: "x", CultivarName: null }]));
  assert.ok(!isUsdaCharacteristics({ rows: [] }));
});

// ── The real catalog with the committed snapshot ───────────────────────────

const real = usdaPlantsSource(tsCatalogSource).load();
const snap = loadSnapshot();

function realPlant(id: string): Plant {
  const u = findUnit(real, unitId(id));
  assert.ok(u && isPlant(u), id);
  return u;
}

test("the catalog validates and cites USDA with the snapshot's access date", () => {
  assert.match(snap.retrieved, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!Number.isNaN(Date.parse(snap.retrieved)), snap.retrieved);
  assert.deepEqual(validateCatalog(real), []);
  const source = real.sources.find((s) => s.id === "usda-plants");
  assert.equal(source?.license?.match(/Accessed (\S+)\.$/)?.[1], snap.retrieved, source?.license);
});

test("each snapshot plant's symbol is computed from its stored checklist rows and matches the stored profile", () => {
  for (const e of snap.plants) {
    const p = realPlant(e.unit);
    const m = matchSymbol(e.checklistRows, p.scientificName);
    assert.ok(m.ok, p.id);
    assert.equal(p.externalIds.usdaSymbol, m.symbol, p.id);
    assert.equal(p.externalIds.usdaSymbol, e.profile.Symbol, p.id);
  }
});

test("shade labels come out the right way round (guard against the API's inversion)", () => {
  assert.equal(realPlant("black-walnut").shadeTolerance, "intolerant");
  assert.equal(realPlant("pawpaw").shadeTolerance, "tolerant");
});

test("false indigo fixes a medium amount of nitrogen and still passes validation", () => {
  assert.equal(realPlant("false-indigo").nitrogenFixation, "medium");
  assert.deepEqual(validateCatalog(real), []);
});

test("apple is matched through the misapplied name: symbol only, no USDA properties", () => {
  const apple = realPlant("apple");
  const e = snap.plants.find((x) => x.unit === "apple");
  assert.ok(e);
  assert.deepEqual(matchSymbol(e.checklistRows, apple.scientificName), { ok: true, symbol: "MAPU", status: "misapplied" });
  assert.deepEqual(apple.externalIds, { usdaSymbol: "MAPU" });
  assert.equal(apple.shadeTolerance, undefined);
  assert.equal(apple.nitrogenFixation, undefined);
  assert.equal(apple.bloomMonths, undefined);
});

test("animals are not in USDA PLANTS and keep empty external ids", () => {
  const animals = real.units.filter((u) => u.kind === "animal");
  assert.equal(animals.length, 3);
  for (const a of animals) assert.deepEqual(a.externalIds, {}, a.id);
});
