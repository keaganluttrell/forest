import assert from "node:assert/strict";
import { test } from "node:test";
import { toSite, type SiteInput } from "../src/adapters/sites/load-site.ts";
import { tsCatalogSource } from "../src/adapters/ts-catalog/index.ts";
import { circleOverlapArea, coveredFraction } from "../src/domain/geometry.ts";
import type { Finding } from "../src/domain/pattern.ts";
import { checkSite } from "../src/domain/site-checks.ts";
import { hasPollinationPartner, placePlantings, type Placement, type Site } from "../src/domain/site.ts";
import { renderSummary } from "../src/sim/render.ts";
import { simulate, sizeFraction, type YearSnapshot } from "../src/sim/simulate.ts";
import exampleInput from "../sites/example-backyard/site.ts";

const catalog = tsCatalogSource.load();

const site = (plantings: SiteInput["plantings"], extra: Partial<SiteInput> = {}): Site =>
  toSite({ name: "test", description: "", zone: 7.5, widthFt: 100, lengthFt: 100, plantings, ...extra });

function place(s: Site): Placement[] {
  const { placements, errors } = placePlantings(s, catalog);
  assert.deepEqual(errors, []);
  return placements;
}

function run(s: Site, years: number): YearSnapshot[] {
  return simulate(s, place(s), { years });
}

function check(s: Site): Finding[] {
  return checkSite(s, place(s));
}

const example = toSite(exampleInput);

/** A blackberry directly under a Chinese chestnut: deep shade kills it in year 4. */
const shadedBlackberry = site([
  { plantId: "chinese-chestnut", x: 50, y: 50 },
  { plantId: "thornless-blackberry", x: 50, y: 50 },
]);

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
  const snaps = run(
    site([
      { plantId: "american-persimmon", x: 50, y: 50 },
      { plantId: "elderberry", x: 50, y: 42 }, // north of the tree
      { plantId: "elderberry", x: 50, y: 90 }, // far south, in the open
    ]),
    15,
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
  assert.equal(hasPollinationPartner(place(s), 0), true);
  assert.equal(hasPollinationPartner(place(s), 2), false);

  const twoFemales = site([
    { plantId: "spicebush", x: 0, y: 0, sex: "female" },
    { plantId: "spicebush", x: 5, y: 0, sex: "female" },
  ]);
  assert.equal(hasPollinationPartner(place(twoFemales), 0), false);
});

test("male dioecious plants never yield", () => {
  const snaps = run(
    site([
      { plantId: "spicebush", x: 10, y: 10, sex: "female" },
      { plantId: "spicebush", x: 20, y: 10, sex: "male" },
    ]),
    10,
  );
  const [female, male] = snaps[10]!.plants;
  assert.ok(female!.yieldIndex > 0);
  assert.equal(male!.yieldIndex, 0);
});

test("checks flag juglone-sensitive plants near black walnut", () => {
  const findings = check(
    site([
      { plantId: "black-walnut", x: 50, y: 50 },
      { plantId: "black-walnut", x: 90, y: 90 },
      { plantId: "apple", x: 60, y: 50 },
      { plantId: "apple", x: 60, y: 60 },
    ]),
  );
  assert.ok(findings.some((f) => f.severity === "conflict" && f.message.includes("juglone")));
});

test("checks flag zone mismatches", () => {
  const findings = check(site([{ plantId: "muscadine", x: 5, y: 5 }], { zone: 6 }));
  assert.ok(findings.some((f) => f.message.includes("zones")));
});

test("example site passes checks with no errors and simulates 30 years", () => {
  assert.ok(!check(example).some((f) => f.severity === "conflict"));
  const snaps = run(example, 30);
  assert.equal(snaps.length, 31);
});

test("summary counts a death between sampled years", () => {
  const snaps = run(shadedBlackberry, 10);
  const rows = renderSummary(shadedBlackberry, snaps, [0, 10]).split("\n");
  const year0 = rows.find((r) => r.trimStart().startsWith("0 "));
  const year10 = rows.find((r) => r.trimStart().startsWith("10 "));
  assert.ok(year0 && !year0.includes("died"), year0);
  assert.ok(year10?.includes("1 died"), year10);
});

test("a partner planted later doesn't count until it is in the ground", () => {
  const s = site([
    { plantId: "pawpaw", x: 50, y: 50 },
    { plantId: "pawpaw", x: 60, y: 50, plantedYear: 25 },
  ]);
  const snaps = run(s, 25);
  assert.equal(snaps[10]!.plants[0]!.hasPartner, false);
  assert.equal(snaps[25]!.plants[0]!.hasPartner, true);
  // The design check still judges the whole plan.
  assert.ok(!check(s).some((f) => f.message.includes("pollination")));
});

test("a partner that dies counts through the year it dies, then stops", () => {
  const snaps = run(
    site([
      { plantId: "chinese-chestnut", x: 50, y: 50 },
      { plantId: "american-persimmon", x: 50, y: 50 },
      { plantId: "pawpaw", x: 50, y: 50 }, // in deep shade under both trees
      { plantId: "pawpaw", x: 50, y: 78 }, // in the sun, 28 ft south
    ]),
    6,
  );
  const deathYear = snaps.findIndex((s) => !s.plants[2]!.alive);
  assert.equal(deathYear, 4);
  assert.equal(snaps[deathYear]!.plants[3]!.hasPartner, true);
  assert.equal(snaps[deathYear + 1]!.plants[3]!.hasPartner, false);
});

test("pollination messages read cleanly, and a lone male isn't told to expect fruit", () => {
  const messages = (plantings: SiteInput["plantings"]): string[] => check(site(plantings)).map((f) => f.message);
  const pawpaw = messages([{ plantId: "pawpaw", x: 50, y: 50 }]);
  assert.ok(pawpaw.some((m) => m.startsWith("Pawpaw has no pollination partner within 30 ft") && m.includes("Expect little fruit")), pawpaw.join("\n"));
  const female = messages([{ plantId: "spicebush", x: 50, y: 50, sex: "female" }]);
  assert.ok(female.some((m) => m.includes("has no plant of the other sex within 100 ft")), female.join("\n"));
  const male = messages([{ plantId: "spicebush", x: 50, y: 50, sex: "male" }]);
  assert.ok(male.some((m) => m === "Northern spicebush has no female within 100 ft on this site to pollinate."), male.join("\n"));
  assert.ok(![...pawpaw, ...female, ...male].some((m) => m.includes("has no a")));
});

test("shadows fall north, past the edge of the crown", () => {
  const snaps = run(
    site([
      { plantId: "american-persimmon", x: 50, y: 50 }, // mature crown radius 12.5 ft
      { plantId: "elderberry", x: 50, y: 30 }, // 20 ft north
      { plantId: "elderberry", x: 50, y: 70 }, // 20 ft south
    ]),
    15,
  );
  const [, north, south] = snaps[15]!.plants;
  assert.ok(north!.light < 1, `north light ${north!.light}`);
  assert.equal(south!.light, 1);
});

test("a plant in deep shade for 5 years dies", () => {
  const snaps = run(shadedBlackberry, 6);
  assert.equal(snaps[3]!.plants[1]!.alive, true);
  for (const y of [4, 5, 6]) assert.equal(snaps[y]!.plants[1]!.alive, false, `year ${y}`);
  assert.ok(snaps[4]!.events.some((e) => e.includes("died after 5 years")), snaps[4]!.events.join("\n"));
});

test("a nitrogen-fixer boosts growth within its crown radius + 5 ft, and no farther", () => {
  const snaps = run(
    site([
      { plantId: "false-indigo", x: 50, y: 50 }, // year-0 crown radius 0.6 ft, so reach 5.6 ft
      { plantId: "elderberry", x: 50, y: 54 }, // south, so not shaded
      { plantId: "elderberry", x: 50, y: 60 },
    ]),
    0,
  );
  const [, near, far] = snaps[0]!.plants;
  assert.equal(near!.growth, 1.1);
  assert.equal(far!.growth, 1);
});

test("the nitrogen bonus goes to any plant near a fixer, herbs included (trait test, not the nitrogen-support rule)", () => {
  // Plan 004 keeps today's behaviour. The nitrogen-support rule would skip comfrey (not woody, not food); plan 005 moves to it.
  const snaps = run(
    site([
      { plantId: "false-indigo", x: 50, y: 50 },
      { plantId: "comfrey", x: 50, y: 54 }, // south, so not shaded
    ]),
    0,
  );
  assert.equal(snaps[0]!.plants[1]!.growth, 1.1);
});

test("plantedYear: nothing is there until the planting year", () => {
  const snaps = run(site([{ plantId: "elderberry", x: 50, y: 50, plantedYear: 3 }]), 3);
  assert.equal(snaps[2]!.plants[0]!.present, false);
  assert.equal(snaps[3]!.plants[0]!.present, true);
});

test("checks flag woody plants that will crowd at maturity", () => {
  const findings = check(
    site([
      { plantId: "elderberry", x: 50, y: 50 },
      { plantId: "elderberry", x: 51, y: 50 },
    ]),
  );
  assert.ok(findings.some((f) => f.severity === "warn" && f.message.includes("will overlap")));
});

test("checks flag plantings outside the site", () => {
  const findings = check(site([{ plantId: "elderberry", x: -1, y: 50 }]));
  assert.ok(findings.some((f) => f.severity === "conflict" && f.message.includes("outside the site")));
});
