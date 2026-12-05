import assert from "node:assert/strict";
import { test } from "node:test";
import { toSite, type SiteInput } from "../src/adapters/sites/load-site.ts";
import { tsCatalogSource } from "../src/adapters/ts-catalog/index.ts";
import { circleOverlapArea, coveredFraction } from "../src/domain/geometry.ts";
import type { Finding } from "../src/domain/pattern.ts";
import { checkSite } from "../src/domain/site-checks.ts";
import { hasPollinationPartner, placeHerds, placePlantings, type Placement, type Site } from "../src/domain/site.ts";
import { renderSummary } from "../src/sim/render.ts";
import { simulate, sizeFraction, type YearSnapshot } from "../src/sim/simulate.ts";
import exampleInput from "../sites/example-backyard/site.ts";
import livestockInput from "./fixtures/livestock.site.ts";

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

test("male dioecious plants never get a first harvest", () => {
  const snaps = run(
    site([
      { plantId: "spicebush", x: 10, y: 10, sex: "female" },
      { plantId: "spicebush", x: 20, y: 10, sex: "male" },
    ]),
    10,
  );
  const [female, male] = snaps[10]!.plants;
  assert.notEqual(female!.firstHarvestYear, null);
  assert.equal(male!.firstHarvestYear, null);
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
  const rows = renderSummary(shadedBlackberry, place(shadedBlackberry), snaps, [0, 10]).split("\n");
  const year0 = rows.find((r) => r.trimStart().startsWith("0 "));
  const year10 = rows.find((r) => r.trimStart().startsWith("10 "));
  assert.ok(year0 && !year0.includes("died"), year0);
  assert.ok(year10?.includes("1 died"), year10);
});

test("summary counts deaths per row, not cumulatively", () => {
  const snaps = run(example, 20);
  const rows = renderSummary(example, place(example), snaps, [0, 10, 15, 20]).split("\n");
  const row = (y: number): string | undefined => rows.find((r) => r.trimStart().startsWith(`${y} `));
  assert.ok(row(15)?.includes("3 died"), row(15));
  assert.ok(row(20)?.includes("1 died"), row(20));
});

/** Summary row `year` split into its columns: year, alive, cover, shaded, then notes. */
function summaryRow(s: Site, snaps: YearSnapshot[], year: number): string[] {
  const rows = renderSummary(s, place(s), snaps, [year]).split("\n");
  const row = rows.find((r) => r.trimStart().startsWith(`${year} `));
  assert.ok(row, rows.join("\n"));
  return row.trim().split(/\s+/);
}

test("summary: alive leaves out a plant in the year it dies", () => {
  const snaps = run(shadedBlackberry, 4);
  const [, alive, , , ...notes] = summaryRow(shadedBlackberry, snaps, 4);
  assert.equal(alive, "1");
  assert.equal(notes.join(" "), "1 died");
});

test("summary: shaded counts living plants below their minLight", () => {
  const snaps = run(shadedBlackberry, 4);
  const [, alive, , shaded] = summaryRow(shadedBlackberry, snaps, 3);
  assert.equal(alive, "2");
  assert.equal(shaded, "1");
});

test("the pollination check judges the whole plan: a partner planted in year 25 counts", () => {
  const s = site([
    { plantId: "pawpaw", x: 50, y: 50 },
    { plantId: "pawpaw", x: 60, y: 50, plantedYear: 25 },
  ]);
  assert.ok(!check(s).some((f) => f.message.includes("pollination")));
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

test("the nitrogen bonus follows the nitrogen-support rule: herbs and other fixers don't get it", () => {
  const snaps = run(
    site([
      { plantId: "false-indigo", x: 50, y: 50 },
      { plantId: "comfrey", x: 50, y: 54 }, // south, so not shaded; an herb isn't woody
      { plantId: "white-clover", x: 54, y: 50 }, // a fixer itself
    ]),
    0,
  );
  const [, comfrey, clover] = snaps[0]!.plants;
  assert.equal(comfrey!.growth, 1);
  assert.equal(clover!.growth, 1);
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

// ── Livestock exposure events (plan 016) ──

const livestock = toSite(livestockInput);

function runWithHerds(s: Site, years: number): YearSnapshot[] {
  const { herds, errors } = placeHerds(s, catalog);
  assert.deepEqual(errors, []);
  return simulate(s, place(s), { years, herds });
}

/** Every "can reach" event as "year: text". */
function reachEvents(snaps: YearSnapshot[]): string[] {
  return snaps.flatMap((s) => s.events.filter((e) => e.includes(" can reach ")).map((e) => `${s.year}: ${e}`));
}

/** One paddock over the whole 100×100 test site, and one herd in it. */
const onePaddock = (plantings: SiteInput["plantings"], herd: Partial<NonNullable<SiteInput["herds"]>[number]> = {}): Site =>
  site(plantings, {
    paddocks: [{ id: "p", x: 0, y: 0, widthFt: 100, lengthFt: 100 }, { id: "q", x: 0, y: 0, widthFt: 100, lengthFt: 100 }],
    herds: [{ animalId: "cattle", label: "Cattle", paddocks: ["p", "q"], daysPerPaddock: 3, ...herd }],
  });

test("livestock fixture: each herd reaches its plants from its own fromYear, once per edge", () => {
  assert.deepEqual(reachEvents(runWithHerds(livestock, 20)), [
    "1: Chickens can reach Apple (disease-resistant, semi-dwarf) (2 plants, paddock B): controls-pests-of, helps.",
    "1: Chickens can reach Black locust (2 plants, paddock A): toxic-to, harms.",
    "4: Hogs can reach Apple (disease-resistant, semi-dwarf) (2 plants, paddock B): eats, helps.",
    "6: Cattle can reach Comfrey 'Bocking 14' (1 plant, paddock C): toxic-to, harms.",
    "6: Cattle can reach Black locust (2 plants, paddock A): toxic-to, harms.",
    "6: Cattle can reach Black locust (2 plants, paddock A): eats, harms.",
    "8: Cattle can reach American plum (1 plant, paddock D): toxic-to, harms.",
  ]);
});

test("livestock fixture: fenced plantings and plantings outside every paddock are never reached", () => {
  const events = reachEvents(runWithHerds(livestock, 20)).join("\n");
  assert.ok(!events.includes("Daffodil"), "every daffodil is fenced");
  assert.ok(events.includes("Comfrey 'Bocking 14' (1 plant,"), "two of the three comfreys are fenced");
  assert.ok(!events.includes("White oak"), "the oak is outside every paddock");
});

test("livestock: no event before fromYear or after toYear", () => {
  const before = reachEvents(runWithHerds(onePaddock([{ plantId: "black-locust", x: 50, y: 50 }], { fromYear: 6 }), 10));
  assert.deepEqual(before.map((e) => e.split(":")[0]), ["6", "6"]);
  const after = reachEvents(runWithHerds(onePaddock([{ plantId: "black-locust", x: 50, y: 50, plantedYear: 5 }], { toYear: 4 }), 10));
  assert.deepEqual(after, []);
});

test("livestock: toYear is included: a planting first reachable in exactly toYear fires", () => {
  const events = reachEvents(runWithHerds(onePaddock([{ plantId: "elderberry", x: 50, y: 50, plantedYear: 4 }], { toYear: 4 }), 10));
  assert.deepEqual(events, ["4: Cattle can reach American elderberry (1 plant, paddocks p, q): toxic-to, harms."]);
});

test("livestock: a late planting fires in its plantedYear", () => {
  const events = reachEvents(runWithHerds(onePaddock([{ plantId: "elderberry", x: 50, y: 50, plantedYear: 3 }]), 10));
  assert.deepEqual(events, ["3: Cattle can reach American elderberry (1 plant, paddocks p, q): toxic-to, harms."]);
});

test("livestock: a dead planting is never reached", () => {
  // An elderberry under a Chinese chestnut dies of deep shade in year 4.
  const shaded = (fromYear: number): string[] =>
    reachEvents(runWithHerds(onePaddock([{ plantId: "chinese-chestnut", x: 50, y: 50 }, { plantId: "elderberry", x: 50, y: 50 }], { fromYear }), 10));
  assert.deepEqual(shaded(3), ["3: Cattle can reach American elderberry (1 plant, paddocks p, q): toxic-to, harms."]);
  assert.deepEqual(shaded(4), []);
});

test("livestock: the same input gives the same events twice, and no herds gives no events", () => {
  assert.deepEqual(runWithHerds(livestock, 20), runWithHerds(livestock, 20));
  const plain = simulate(livestock, place(livestock), { years: 20 });
  assert.deepEqual(reachEvents(plain), []);
  assert.deepEqual(
    plain.map((s) => s.plants),
    runWithHerds(livestock, 20).map((s) => s.plants),
  );
});
