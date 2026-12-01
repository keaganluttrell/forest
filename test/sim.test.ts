import assert from "node:assert/strict";
import { test } from "node:test";
import { plants } from "../src/catalog/plants.ts";
import { guilds } from "../src/catalog/guilds.ts";
import { checkSite } from "../src/sim/checks.ts";
import { circleOverlapArea, coveredFraction } from "../src/sim/geometry.ts";
import { hasPollinationPartner, simulate, sizeFraction } from "../src/sim/simulate.ts";
import type { Site } from "../src/types.ts";
import example from "../sites/example-backyard/site.ts";

const site = (plantings: Site["plantings"], extra: Partial<Site> = {}): Site => ({
  name: "test",
  description: "",
  zone: 7.5,
  widthFt: 100,
  lengthFt: 100,
  plantings,
  ...extra,
});

test("circle overlap: disjoint, contained, and partial", () => {
  assert.equal(circleOverlapArea({ x: 0, y: 0, r: 1 }, { x: 5, y: 0, r: 1 }), 0);
  assert.ok(Math.abs(circleOverlapArea({ x: 0, y: 0, r: 1 }, { x: 0, y: 0, r: 3 }) - Math.PI) < 1e-9);
  const half = coveredFraction({ x: 0, y: 0, r: 1 }, { x: 1, y: 0, r: 1 });
  assert.ok(half > 0.3 && half < 0.5, `expected ~0.39, got ${half}`);
});

test("size grows monotonically and reaches mature size", () => {
  let prev = 0;
  for (let t = 0; t <= 12; t++) {
    const f = sizeFraction(t, 10);
    assert.ok(f >= prev);
    prev = f;
  }
  assert.equal(sizeFraction(10, 10), 1);
});

test("a shrub directly north of a big tree gets shaded and grows slower", () => {
  const snaps = simulate(
    site([
      { plantId: "american-persimmon", x: 50, y: 50 },
      { plantId: "elderberry", x: 50, y: 42 }, // north of the tree
      { plantId: "elderberry", x: 50, y: 90 }, // far south, in the open
    ]),
    { years: 15 },
  );
  const [, shaded, open] = snaps[15]!.plants;
  assert.ok(shaded!.light < open!.light);
  assert.ok(shaded!.progress < open!.progress || !shaded!.alive);
});

test("pollination partners: distance and sex both matter", () => {
  const s = site([
    { plantId: "pawpaw", x: 0, y: 0 },
    { plantId: "pawpaw", x: 10, y: 0 },
    { plantId: "pawpaw", x: 90, y: 90 },
  ]);
  assert.equal(hasPollinationPartner(s, 0), true);
  assert.equal(hasPollinationPartner(s, 2), false);

  const twoFemales = site([
    { plantId: "spicebush", x: 0, y: 0, sex: "female" },
    { plantId: "spicebush", x: 5, y: 0, sex: "female" },
  ]);
  assert.equal(hasPollinationPartner(twoFemales, 0), false);
});

test("male dioecious plants never yield", () => {
  const snaps = simulate(
    site([
      { plantId: "spicebush", x: 10, y: 10, sex: "female" },
      { plantId: "spicebush", x: 20, y: 10, sex: "male" },
    ]),
    { years: 10 },
  );
  const [female, male] = snaps[10]!.plants;
  assert.ok(female!.yieldIndex > 0);
  assert.equal(male!.yieldIndex, 0);
});

test("checks flag juglone-sensitive plants near black walnut", () => {
  const findings = checkSite(
    site([
      { plantId: "black-walnut", x: 50, y: 50 },
      { plantId: "black-walnut", x: 90, y: 90 },
      { plantId: "apple-disease-resistant", x: 60, y: 50 },
      { plantId: "apple-disease-resistant", x: 60, y: 60 },
    ]),
  );
  assert.ok(findings.some((f) => f.severity === "error" && f.message.includes("juglone")));
});

test("checks flag zone mismatches", () => {
  const findings = checkSite(site([{ plantId: "muscadine", x: 5, y: 5 }], { zone: 6 }));
  assert.ok(findings.some((f) => f.message.includes("zones")));
});

test("catalog: unique ids, sane numbers, and everything grows in Middle TN", () => {
  const ids = new Set<string>();
  for (const p of plants) {
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
    ids.add(p.id);
    assert.ok(p.matureHeightFt > 0 && p.matureSpreadFt > 0, p.id);
    assert.ok(p.minLight >= 0 && p.minLight <= 1, p.id);
    assert.ok(p.canopyDensity >= 0 && p.canopyDensity <= 1, p.id);
    assert.ok(p.zones.min <= 7 && p.zones.max >= 7.5, `${p.id} should cover zones 7a–7b`);
  }
  for (const g of guilds) {
    for (const id of [g.center, ...g.members.map((m) => m.plantId)]) {
      assert.ok(ids.has(id), `guild ${g.id} references unknown plant ${id}`);
    }
  }
});

test("example site passes checks with no errors and simulates 30 years", () => {
  assert.ok(!checkSite(example).some((f) => f.severity === "error"));
  const snaps = simulate(example, { years: 30 });
  assert.equal(snaps.length, 31);
});
