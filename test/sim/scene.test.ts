/** The scene the 3D view draws (plan 008, step 1). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { toSite } from "../../src/adapters/sites/load-site.ts";
import { tsCatalogSource } from "../../src/adapters/ts-catalog/index.ts";
import { usdaPlantsSource } from "../../src/adapters/usda-plants/index.ts";
import { placeHerds, placePlantings } from "../../src/domain/site.ts";
import { buildScene, type Scene, type SceneFrame, type SceneFramePlant } from "../../src/sim/scene.ts";
import { simulate } from "../../src/sim/simulate.ts";
import exampleInput from "../../sites/example-backyard/site.ts";
import livestockInput from "../fixtures/livestock.site.ts";

const site = toSite(exampleInput);
const { placements } = placePlantings(site, usdaPlantsSource(tsCatalogSource).load());
const snapshots = simulate(site, placements, { years: 30 });
const scene: Scene = buildScene(site, placements, snapshots);

function plantIndex(label: string): number {
  const k = scene.plants.findIndex((p) => p.label === label);
  assert.ok(k >= 0, `no plant labeled ${label}`);
  return k;
}

test("scene: one plant per placement and one frame per simulated year", () => {
  assert.equal(scene.plants.length, placements.length);
  assert.equal(scene.frames.length, 31);
  assert.deepEqual(
    scene.frames.map((f) => f.year),
    snapshots.map((s) => s.year),
  );
  for (const f of scene.frames) assert.equal(f.plants.length, scene.plants.length);
  assert.equal(scene.widthFt, 60);
  assert.equal(scene.lengthFt, 40);
  assert.equal(scene.sunElevationDeg, 60);
});

test("scene: sizes and light match the sim, within rounding", () => {
  for (const [y, snap] of snapshots.entries()) {
    const frame: SceneFrame | undefined = scene.frames[y];
    assert.ok(frame);
    for (const [k, s] of snap.plants.entries()) {
      const p: SceneFramePlant | undefined = frame.plants[k];
      assert.ok(p);
      assert.equal(p.present, s.present && s.alive, `year ${y} plant ${k}`);
      if (!p.present) continue;
      assert.ok(Math.abs(p.heightFt - s.heightFt) <= 0.05 + 1e-9, `year ${y} plant ${k} height`);
      assert.ok(Math.abs(p.spreadFt - s.spreadFt) <= 0.05 + 1e-9, `year ${y} plant ${k} spread`);
      assert.ok(Math.abs(p.light - s.light) <= 0.005 + 1e-9, `year ${y} plant ${k} light`);
      assert.equal(p.firstHarvestYear, s.firstHarvestYear);
      assert.equal(p.shaded, s.light < (placements[k]?.plant.growth.minLight ?? 0), `year ${y} plant ${k} shaded`);
    }
  }
});

test("scene: a plant with plantedYear 2 isn't present before year 2", () => {
  const k = scene.plants.findIndex((p) => p.plantId === "jerusalem-artichoke");
  assert.ok(k >= 0);
  assert.equal(scene.frames[0]?.plants[k]?.present, false);
  assert.equal(scene.frames[1]?.plants[k]?.present, false);
  assert.equal(scene.frames[1]?.plants[k]?.alive, true);
  assert.equal(scene.frames[2]?.plants[k]?.present, true);
});

test("scene: Elderberry 'Adams' dies in year 15 and stays dead, with no size", () => {
  const k = plantIndex("Elderberry 'Adams'");
  assert.equal(scene.frames[14]?.plants[k]?.alive, true);
  assert.equal(scene.frames[14]?.plants[k]?.present, true);
  for (const f of scene.frames.slice(15)) {
    const p = f.plants[k];
    assert.ok(p);
    assert.equal(p.alive, false, `year ${f.year}`);
    assert.equal(p.present, false, `year ${f.year}`);
    assert.equal(p.heightFt, 0);
  }
  assert.ok(scene.frames[15]?.events.some((e) => e.startsWith("Elderberry 'Adams' died")));
});

test("scene: shaded plants exist in the example, and only present plants are shaded", () => {
  const all = scene.frames.flatMap((f) => f.plants);
  assert.ok(all.some((p) => p.shaded));
  assert.ok(all.every((p) => p.present || !p.shaded));
});

test("scene: the same input gives byte-identical JSON", () => {
  const again = buildScene(site, placements, simulate(site, placements, { years: 30 }));
  assert.equal(JSON.stringify(again), JSON.stringify(scene));
});

test("scene: paddocks are drawn but never lit when no herds are passed", () => {
  assert.deepEqual(scene.paddocks.map((p) => p.label), ["NW", "NE", "SE", "SW"]);
  assert.ok(scene.paddocks.every((p) => p.years.length === 0 && p.herds.length === 0));
});

test("scene: paddocks list the years a herd uses them, and which herds (plan 016)", () => {
  const ls = toSite(livestockInput);
  const catalog = usdaPlantsSource(tsCatalogSource).load();
  const placed = placePlantings(ls, catalog).placements;
  const { herds } = placeHerds(ls, catalog);
  const s = buildScene(ls, placed, simulate(ls, placed, { years: 8, herds }), herds);
  assert.deepEqual(s.paddocks[0], { label: "A", x: 0, y: 0, widthFt: 40, lengthFt: 100, years: [1, 2, 3, 4, 5, 6, 7, 8], herds: ["Chickens", "Hogs", "Cattle"] });
  assert.equal(s.paddocks.length, 4);
  assert.ok(s.frames[6]?.events.includes("Cattle can reach Black locust (2 plants, paddock A): toxic-to, harms."));
});
