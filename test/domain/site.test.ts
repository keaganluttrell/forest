/** The domain site model: placing plantings and the placement-aware design checks (plan 004, B1). */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Catalog } from "../../src/domain/catalog.ts";
import { unitId } from "../../src/domain/ids.ts";
import { checkSite, fmtZone } from "../../src/domain/site-checks.ts";
import { hasPollinationPartner, placePlantings, type Planting, type Site } from "../../src/domain/site.ts";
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
