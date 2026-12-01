import assert from "node:assert/strict";
import { test } from "node:test";
import { unitId } from "../../src/domain/ids.ts";
import { defaultRules, deriveRelationships, jugloneHarm, jugloneTolerated, nitrogenSupport } from "../../src/domain/rules.ts";
import { animal, plant } from "./fixtures.ts";

const walnut = plant("walnut", ["makes-juglone"], { layer: "canopy" });
const apple = plant("apple", ["juglone-sensitive"]);
const pawpaw = plant("pawpaw", ["juglone-tolerant"]);
const plain = plant("plain", []);
const indigo = plant("indigo", ["nitrogen-fixer"], { layer: "shrub", produces: [{ what: "mulch", months: [6] }] });
const clover = plant("clover", ["nitrogen-fixer"], { layer: "groundcover", produces: [] });
const yarrow = plant("yarrow", [], { layer: "groundcover", produces: [] });
const bee = animal("bee");

test("juglone-harm: producer harms sensitive plants only", () => {
  assert.equal(jugloneHarm.apply(walnut, apple)?.effect, "harms");
  assert.equal(jugloneHarm.apply(walnut, plain), null);
  assert.equal(jugloneHarm.apply(apple, walnut), null, "direction matters");
});

test("juglone-tolerated: tolerant plants get a neutral edge", () => {
  assert.equal(jugloneTolerated.apply(walnut, pawpaw)?.effect, "neutral");
  assert.equal(jugloneTolerated.apply(walnut, apple), null);
});

test("nitrogen-support: fixer helps woody food plants, not groundcovers, animals, or other fixers", () => {
  assert.equal(nitrogenSupport.apply(indigo, apple)?.effect, "helps");
  assert.equal(nitrogenSupport.apply(indigo, yarrow), null, "not woody");
  assert.equal(nitrogenSupport.apply(indigo, bee), null, "not a plant");
  assert.equal(nitrogenSupport.apply(indigo, clover), null, "another fixer");
  assert.equal(nitrogenSupport.apply(apple, pawpaw), null, "not a fixer");
});

test("deriveRelationships applies every rule to every ordered pair, never to itself", () => {
  const edges = deriveRelationships([walnut, apple, pawpaw, indigo], defaultRules);
  const keys = edges.map((e) => `${e.from}>${e.kind}>${e.to}`).sort();
  assert.deepEqual(keys, [
    "indigo>nitrogen>apple",
    "indigo>nitrogen>pawpaw",
    "indigo>nitrogen>walnut",
    "walnut>juglone>apple",
    "walnut>juglone>pawpaw",
  ]);
  assert.ok(edges.every((e) => e.evidence.level === "rule"));
  assert.ok(!edges.some((e) => e.from === e.to));
  assert.equal(edges.find((e) => e.to === unitId("apple") && e.kind === "juglone")?.effect, "harms");
});
