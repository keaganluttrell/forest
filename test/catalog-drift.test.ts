/**
 * TEMPORARY (plans 003 and 004): the sim catalog (src/catalog/plants.ts) and
 * the domain catalog (src/adapters/ts-catalog/units.ts) hold the same 20
 * plants. This test keeps every field the sim reads in step, so switching the
 * sim to the domain catalog (plan 004, part B) uses the same numbers. Plan 004
 * deletes it along with plants.ts.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { units } from "../src/adapters/ts-catalog/units.ts";
import { plants } from "../src/catalog/plants.ts";
import { isPlant } from "../src/domain/unit.ts";

/** units.ts id → plants.ts id. Only apple differs. */
const ALIASES: Record<string, string> = Object.fromEntries(plants.map((p) => [p.id === "apple-disease-resistant" ? "apple" : p.id, p.id]));

const domainPlants = units.filter(isPlant);

test("every sim plant has a domain plant", () => {
  assert.equal(Object.keys(ALIASES).length, 20);
  for (const unitKey of Object.keys(ALIASES)) assert.ok(domainPlants.some((u) => u.id === unitKey), `units.ts has no plant "${unitKey}"`);
});

test("shared plants agree between the sim catalog and the domain catalog", () => {
  for (const [unitKey, plantKey] of Object.entries(ALIASES)) {
    const u = domainPlants.find((x) => x.id === unitKey);
    const p = plants.find((x) => x.id === plantKey);
    assert.ok(u, `units.ts has no plant "${unitKey}"`);
    assert.ok(p, `plants.ts has no plant "${plantKey}"`);
    const where = `${unitKey} / ${plantKey}`;
    assert.equal(p.commonName, u.commonName, `${where}: commonName`);
    assert.equal(p.scientificName, u.scientificName, `${where}: scientificName`);
    assert.equal(p.native, u.native, `${where}: native`);
    assert.equal(p.layer, u.layer, `${where}: layer`);
    assert.deepEqual(p.zones, u.zones, `${where}: zones`);
    assert.equal(p.matureHeightFt, u.heightFt, `${where}: matureHeightFt vs heightFt`);
    assert.equal(p.matureSpreadFt, u.spreadFt, `${where}: matureSpreadFt vs spreadFt`);
    assert.deepEqual(u.pollination, p.pollination, `${where}: pollination`);
    assert.deepEqual(
      u.growth,
      { yearsToMature: p.yearsToMature, yearsToFirstYield: p.yearsToFirstYield, minLight: p.minLight, canopyDensity: p.canopyDensity },
      `${where}: growth`,
    );
    assert.equal(p.functions.includes("nitrogen-fixer"), u.traits.includes("nitrogen-fixer"), `${where}: nitrogen-fixer`);
    assert.equal(p.producesJuglone === true, u.traits.includes("makes-juglone"), `${where}: juglone producer`);
    assert.equal(p.jugloneSensitive === true, u.traits.includes("juglone-sensitive"), `${where}: juglone-sensitive`);
    for (const c of p.cautions) {
      assert.ok(u.cautions.includes(c), `${where}: units.ts is missing the plants.ts caution "${c}"`);
    }
  }
});

test("no unmapped domain plant shares a scientific name with the sim catalog", () => {
  for (const u of domainPlants) {
    if (u.id in ALIASES) continue;
    const twin = plants.find((p) => p.scientificName === u.scientificName);
    assert.equal(twin, undefined, `${u.id} matches plants.ts "${twin?.id}": add it to ALIASES`);
  }
});
