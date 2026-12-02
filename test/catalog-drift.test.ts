/**
 * TEMPORARY (plan 003): the sim catalog (src/catalog/plants.ts) and the domain
 * catalog (src/adapters/ts-catalog/units.ts) share six plants. This test keeps
 * the facts they share in step. Plan 004 merges the two catalogs and deletes it.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { units } from "../src/adapters/ts-catalog/units.ts";
import { plants } from "../src/catalog/plants.ts";
import { isPlant } from "../src/domain/unit.ts";

/** units.ts id → plants.ts id, for every plant in both catalogs. */
const ALIASES: Record<string, string> = {
  "american-persimmon": "american-persimmon",
  "black-walnut": "black-walnut",
  pawpaw: "pawpaw",
  apple: "apple-disease-resistant",
  "false-indigo": "false-indigo",
  yarrow: "yarrow",
};

const domainPlants = units.filter(isPlant);

test("shared plants agree between the sim catalog and the domain catalog", () => {
  for (const [unitKey, plantKey] of Object.entries(ALIASES)) {
    const u = domainPlants.find((x) => x.id === unitKey);
    const p = plants.find((x) => x.id === plantKey);
    assert.ok(u, `units.ts has no plant "${unitKey}"`);
    assert.ok(p, `plants.ts has no plant "${plantKey}"`);
    const where = `${unitKey} / ${plantKey}`;
    assert.equal(p.scientificName, u.scientificName, `${where}: scientificName`);
    assert.equal(p.native, u.native, `${where}: native`);
    assert.equal(p.layer, u.layer, `${where}: layer`);
    assert.deepEqual(p.zones, u.zones, `${where}: zones`);
    assert.equal(p.matureHeightFt, u.heightFt, `${where}: matureHeightFt vs heightFt`);
    assert.equal(p.producesJuglone === true, u.traits.includes("makes-juglone"), `${where}: juglone producer`);
    assert.equal(p.jugloneSensitive === true, u.traits.includes("juglone-sensitive"), `${where}: juglone-sensitive`);
    assert.equal(p.pollination.kind !== "self", u.traits.includes("needs-partner"), `${where}: needs a partner`);
    for (const c of u.cautions) {
      assert.ok(p.cautions.includes(c), `${where}: plants.ts is missing the caution "${c}"`);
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
