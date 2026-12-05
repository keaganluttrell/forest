/** The domain site model: placing plantings and herds, and the placement-aware design checks (plan 004, B1; plan 016). */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Catalog } from "../../src/domain/catalog.ts";
import { sourceId, unitId } from "../../src/domain/ids.ts";
import { checkLivestock } from "../../src/domain/livestock-checks.ts";
import type { Finding } from "../../src/domain/pattern.ts";
import { checkSite, fmtZone } from "../../src/domain/site-checks.ts";
import { hasPollinationPartner, placeHerds, placePlantings, restDays, type Herd, type Paddock, type Planting, type Site } from "../../src/domain/site.ts";
import { animal, fungus, plant } from "./fixtures.ts";

const walnut = plant("walnut", ["makes-juglone"], { commonName: "Black walnut", layer: "canopy", spreadFt: 50 });
const apple = plant("apple", ["juglone-sensitive"], { commonName: "Apple" });
const pawpaw = plant("pawpaw", [], { commonName: "Pawpaw", pollination: { kind: "needs-partner", partnerGroup: "asimina", maxDistanceFt: 30 } });
const spicebush = plant("spicebush", [], {
  commonName: "Northern spicebush",
  layer: "shrub",
  pollination: { kind: "dioecious", partnerGroup: "lindera", maxDistanceFt: 100 },
});
const elderberry = plant("elderberry", [], { commonName: "Elderberry", layer: "shrub", spreadFt: 8 });
const grape = plant("grape", [], { commonName: "Grape", layer: "vine", spreadFt: 20 });
const muscadine = plant("muscadine", [], { commonName: "Muscadine", zones: { min: 7, max: 10 } });
const deer = animal("deer", { group: "mammal" });
const shiitake = fungus("shiitake");

const catalog: Catalog = { units: [walnut, apple, pawpaw, spicebush, elderberry, grape, muscadine, deer, shiitake], relationships: [], sources: [], patterns: [] };

type P = Omit<Planting, "plantId"> & { plantId: string };
const site = (plantings: P[], extra: Partial<Site> = {}): Site => ({
  name: "test",
  description: "",
  zone: 7.5,
  widthFt: 100,
  lengthFt: 100,
  plantings: plantings.map((p) => ({ ...p, plantId: unitId(p.plantId) })),
  ...extra,
});

function findings(s: Site): ReturnType<typeof checkSite> {
  const { placements, errors } = placePlantings(s, catalog);
  assert.deepEqual(errors, []);
  return checkSite(s, placements);
}

const messages = (plantings: P[]): string[] => findings(site(plantings)).map((f) => f.message);

test("placePlantings resolves each planting's plant, in order", () => {
  const { placements, errors } = placePlantings(site([{ plantId: "pawpaw", x: 1, y: 2 }, { plantId: "apple", x: 3, y: 4 }]), catalog);
  assert.deepEqual(errors, []);
  assert.deepEqual(placements.map((p) => [p.index, p.plant.id]), [[0, "pawpaw"], [1, "apple"]]);
});

test("placePlantings: an unknown id or a non-plant unit (animal or fungus) is a conflict", () => {
  const { placements, errors } = placePlantings(
    site([{ plantId: "ghost", x: 0, y: 0 }, { plantId: "pawpaw", x: 0, y: 0 }, { plantId: "deer", x: 0, y: 0 }, { plantId: "shiitake", x: 0, y: 0 }]),
    catalog,
  );
  assert.deepEqual(placements.map((p) => p.index), [1]);
  assert.deepEqual(errors.map((e) => [e.severity, e.message]), [
    ["conflict", 'Planting #0: unknown plant id "ghost".'],
    ["conflict", 'Planting #2: "deer" is not a plant (kind: animal).'],
    ["conflict", 'Planting #3: "shiitake" is not a plant (kind: fungus).'],
  ]);
});

test("pollination partners: distance and sex both matter", () => {
  const { placements } = placePlantings(site([{ plantId: "pawpaw", x: 0, y: 0 }, { plantId: "pawpaw", x: 10, y: 0 }, { plantId: "pawpaw", x: 90, y: 90 }]), catalog);
  assert.equal(hasPollinationPartner(placements, 0), true);
  assert.equal(hasPollinationPartner(placements, 2), false);

  const twoFemales = placePlantings(site([{ plantId: "spicebush", x: 0, y: 0, sex: "female" }, { plantId: "spicebush", x: 5, y: 0, sex: "female" }]), catalog);
  assert.equal(hasPollinationPartner(twoFemales.placements, 0), false);
});

test("zone mismatch is a warning", () => {
  const f = findings(site([{ plantId: "muscadine", x: 5, y: 5 }], { zone: 6 }));
  assert.deepEqual(f.map((x) => [x.severity, x.message]), [["warn", "Muscadine is rated for zones 7a–10a, but the site is 6a."]]);
  assert.equal(fmtZone(7.5), "7b");
});

test("a planting outside the site is a conflict", () => {
  const f = findings(site([{ plantId: "elderberry", x: -1, y: 50 }]));
  assert.deepEqual(f.map((x) => [x.severity, x.message]), [["conflict", "Elderberry at (-1, 50) is outside the site."]]);
});

test("pollination messages read cleanly, and a lone male isn't told to expect fruit", () => {
  assert.deepEqual(messages([{ plantId: "pawpaw", x: 50, y: 50 }]), [
    "Pawpaw has no pollination partner within 30 ft on this site. Expect little fruit unless a wild one grows nearby.",
  ]);
  assert.deepEqual(messages([{ plantId: "spicebush", x: 50, y: 50, sex: "female" }]), [
    "Northern spicebush has no plant of the other sex within 100 ft on this site. Expect little fruit unless a wild one grows nearby.",
  ]);
  assert.deepEqual(messages([{ plantId: "spicebush", x: 50, y: 50, sex: "male" }]), ["Northern spicebush has no female within 100 ft on this site to pollinate."]);
  const f = findings(site([{ plantId: "pawpaw", x: 50, y: 50 }]));
  assert.equal(f[0]?.severity, "warn");
});

test("a juglone-sensitive plant within the producer's spread is a conflict", () => {
  const f = findings(
    site([
      { plantId: "walnut", x: 50, y: 50 },
      { plantId: "apple", x: 60, y: 50, label: "Apple 'Liberty'" },
      { plantId: "apple", x: 50, y: 100 }, // exactly 50 ft: not under 50
    ]),
  ).filter((x) => x.check === "site-juglone");
  assert.deepEqual(f.map((x) => [x.severity, x.message]), [["conflict", "Apple 'Liberty' is 10 ft from a Black walnut. It is juglone-sensitive and will likely fail."]]);
});

test("woody plants on the same layer that overlap at maturity get a crowding warning", () => {
  const f = findings(site([{ plantId: "elderberry", x: 50, y: 50, label: "A" }, { plantId: "elderberry", x: 51, y: 50, label: "B" }]));
  assert.deepEqual(f.map((x) => [x.severity, x.message]), [
    ["warn", "A and B (both shrub) will overlap 84% at maturity. Consider more spacing, unless you mean to grow a thicket or plan to thin later."],
  ]);
});

test("two vines on one trellis are not crowding: vines are excluded", () => {
  const f = findings(site([{ plantId: "grape", x: 1, y: 10 }, { plantId: "grape", x: 1, y: 12 }]));
  assert.ok(!f.some((x) => x.check === "site-crowding"), JSON.stringify(f));
});

test("findings come in today's order: per planting (zone, bounds, pollination), then juglone, then crowding", () => {
  const f = findings(
    site(
      [
        { plantId: "walnut", x: 50, y: 50 },
        { plantId: "pawpaw", x: 200, y: 50 },
        { plantId: "apple", x: 55, y: 50 },
        { plantId: "elderberry", x: 10, y: 10 },
        { plantId: "elderberry", x: 11, y: 10 },
      ],
      { zone: 9 },
    ),
  );
  assert.deepEqual(
    f.map((x) => x.check),
    ["site-zone", "site-zone", "in-bounds", "site-pollination", "site-zone", "site-zone", "site-zone", "site-juglone", "site-crowding"],
  );
});

// ── Paddocks and herds (plan 016) ──

const cattle = animal("cattle", { commonName: "Cattle", group: "mammal", livestock: true });
const locust = plant("locust", [], { commonName: "Black locust" });
const livestockCatalog: Catalog = {
  units: [cattle, deer, locust, apple, shiitake],
  relationships: [
    { from: unitId("locust"), to: unitId("cattle"), kind: "toxic-to", effect: "harms", why: "", evidence: { level: "extension", source: sourceId("s") } },
    { from: unitId("cattle"), to: unitId("locust"), kind: "eats", effect: "harms", why: "", evidence: { level: "research", source: sourceId("s") } },
    { from: unitId("deer"), to: unitId("apple"), kind: "eats", effect: "harms", why: "", evidence: { level: "extension", source: sourceId("s") } },
  ],
  sources: [],
  patterns: [],
};
const fourPaddocks: Paddock[] = ["a", "b", "c", "d"].map((id, i) => ({ id, x: i * 25, y: 0, widthFt: 25, lengthFt: 100 }));
type H = Omit<Herd, "animalId"> & { animalId: string };
const withHerds = (herds: H[], paddocks: Paddock[] = fourPaddocks): Site =>
  site([], { paddocks, herds: herds.map((h) => ({ ...h, animalId: unitId(h.animalId) })) });

function livestockFindings(s: Site, years = 20): Finding[] {
  const { herds, errors } = placeHerds(s, livestockCatalog);
  assert.deepEqual(errors, []);
  return checkLivestock(s, herds, years);
}

test("restDays is (paddocks − 1) × daysPerPaddock (Tuskegee p. 62–63)", () => {
  assert.equal(restDays({ animalId: unitId("cattle"), paddocks: ["a", "b", "c", "d"], daysPerPaddock: 7 }), 21);
  assert.equal(restDays({ animalId: unitId("cattle"), paddocks: ["a", "b", "c", "d", "e", "f", "g", "h"], daysPerPaddock: 4 }), 28);
  assert.equal(restDays({ animalId: unitId("cattle"), paddocks: ["a"], daysPerPaddock: 3 }), 0);
});

test("placeHerds resolves the animal, paddocks in rotation order, and only animal–plant edges", () => {
  const { herds, errors } = placeHerds(withHerds([{ animalId: "cattle", paddocks: ["c", "a"], daysPerPaddock: 3 }]), livestockCatalog);
  assert.deepEqual(errors, []);
  assert.equal(herds.length, 1);
  assert.equal(herds[0]?.animal.id, "cattle");
  assert.deepEqual(herds[0]?.paddocks.map((p) => p.id), ["c", "a"]);
  assert.deepEqual(herds[0]?.edges.map((e) => `${e.from} ${e.kind} ${e.to}`), ["locust toxic-to cattle", "cattle eats locust"]);
});

test("placeHerds: an unknown id, wildlife, or a non-animal is known-animal; a missing paddock is known-paddock", () => {
  const { herds, errors } = placeHerds(
    withHerds([
      { animalId: "ghost", paddocks: ["a"], daysPerPaddock: 3 },
      { animalId: "deer", paddocks: ["a"], daysPerPaddock: 3 },
      { animalId: "apple", paddocks: ["a"], daysPerPaddock: 3 },
      { animalId: "cattle", label: "Cattle", paddocks: ["a", "z"], daysPerPaddock: 3 },
      { animalId: "cattle", paddocks: [], daysPerPaddock: 3 },
      { animalId: "cattle", paddocks: ["a", "b"], daysPerPaddock: 3 },
      { animalId: "cattle", paddocks: ["a", "b", "a", "a"], daysPerPaddock: 3 },
    ]),
    livestockCatalog,
  );
  assert.deepEqual(herds.map((h) => h.index), [5]);
  assert.deepEqual(errors.map((e) => [e.check, e.severity, e.message]), [
    ["known-animal", "conflict", 'Herd #0: unknown animal id "ghost".'],
    ["known-animal", "conflict", 'Herd #1: "deer" is not livestock (kind: animal).'],
    ["known-animal", "conflict", 'Herd #2: "apple" is not livestock (kind: plant).'],
    ["known-paddock", "conflict", 'Herd #3 (Cattle): unknown paddock "z".'],
    ["known-paddock", "conflict", "Herd #4 (Cattle) names no paddocks."],
    ["known-paddock", "conflict", 'Herd #6 (Cattle) lists paddock "a" more than once. List each paddock once, in rotation order.'],
  ]);
});

test("a site with no paddocks or herds places none and has no livestock findings", () => {
  const s = site([{ plantId: "apple", x: 1, y: 1 }]);
  assert.deepEqual(placeHerds(s, livestockCatalog), { herds: [], errors: [] });
  assert.deepEqual(checkLivestock(s, [], 20), []);
});

test("a paddock off the site is an in-bounds conflict", () => {
  const f = livestockFindings(withHerds([], [{ id: "a", label: "North", x: 80, y: 0, widthFt: 30, lengthFt: 50 }, { id: "b", x: 0, y: 0, widthFt: 100, lengthFt: 100 }]));
  assert.deepEqual(f.map((x) => [x.check, x.severity, x.message]), [["in-bounds", "conflict", "Paddock North (80, 0, 30×50 ft) is outside the site."]]);
});

test("rotation checks: continuous grazing, a grazing period over 7 days, and rest under 7 days", () => {
  const f = livestockFindings(
    withHerds([
      { animalId: "cattle", label: "One paddock", paddocks: ["a"], daysPerPaddock: 3 },
      { animalId: "cattle", label: "Long stay", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 8 },
      { animalId: "cattle", label: "Short rest", paddocks: ["a", "b", "c"], daysPerPaddock: 3 },
    ]),
  );
  assert.deepEqual(f.map((x) => [x.check, x.severity, x.message]), [
    ["continuous-grazing", "warn", "One paddock: one paddock is continuous grazing. Rotate among two or more paddocks (Hamilton p. 42)."],
    ["grazing-period", "warn", "Long stay: 8 days in each paddock. Grazing periods generally range from 1 day to 1 week (Hamilton p. 42)."],
    ["recovery-period", "warn", "Short rest: 6 days of rest for each paddock. The shortest usual recovery period is 7 days (Tuskegee Table 5.1). Add paddocks to lengthen it."],
  ]);
});

test("rotation checks: exactly 7 days grazing and 7 days rest pass, and so does a sound rotation", () => {
  assert.deepEqual(
    livestockFindings(
      withHerds([
        { animalId: "cattle", paddocks: ["a", "b"], daysPerPaddock: 7 },
        { animalId: "cattle", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3 },
      ]),
    ),
    [],
  );
});

test("paddock checks: a repeated id and a zero or negative size are conflicts", () => {
  const f = livestockFindings(
    withHerds(
      [],
      [
        { id: "a", x: 0, y: 0, widthFt: 10, lengthFt: 10 },
        { id: "a", x: 10, y: 0, widthFt: 10, lengthFt: 10 },
        { id: "b", label: "Flat", x: 20, y: 0, widthFt: 0, lengthFt: 10 },
        { id: "c", x: 30, y: 0, widthFt: 10, lengthFt: -5 },
      ],
    ),
  );
  assert.deepEqual(f.map((x) => [x.check, x.severity, x.message]), [
    ["paddock-id", "conflict", 'Paddock id "a" is used more than once.'],
    ["paddock-size", "conflict", "Paddock Flat is 0×10 ft. Width and length must be above 0."],
    ["paddock-size", "conflict", "Paddock c is 10×-5 ft. Width and length must be above 0."],
  ]);
});

test("herd checks: days at or below 0 and fromYear after toYear are conflicts; a herd that never comes in is a warning", () => {
  const f = livestockFindings(
    withHerds([
      { animalId: "cattle", label: "Zero days", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 0 },
      { animalId: "cattle", label: "Negative days", paddocks: ["a", "b", "c", "d"], daysPerPaddock: -3 },
      { animalId: "cattle", label: "Backwards", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3, fromYear: 8, toYear: 5 },
      { animalId: "cattle", label: "Too late", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3, fromYear: 21 },
      { animalId: "cattle", label: "Last year", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3, fromYear: 20, toYear: 20 },
      { animalId: "cattle", label: "Fractional days", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3.5 },
    ]),
    20,
  );
  assert.deepEqual(f.map((x) => [x.check, x.severity, x.message]), [
    ["herd-days", "conflict", "Zero days: daysPerPaddock is 0. It must be above 0."],
    ["herd-days", "conflict", "Negative days: daysPerPaddock is -3. It must be above 0."],
    ["herd-years", "conflict", "Backwards: fromYear 8 is after toYear 5."],
    ["herd-years", "warn", "Too late: fromYear 21 is after the run's last year (20), so they never come in."],
  ]);
});
