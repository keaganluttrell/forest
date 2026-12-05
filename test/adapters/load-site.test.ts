/** The site loader (plan 005, A4). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { isSiteInput, loadSite, toSite } from "../../src/adapters/sites/load-site.ts";

test("a malformed plant id names the site file", async () => {
  const path = "test/fixtures/malformed-id.site.ts";
  await assert.rejects(loadSite(path), (err: unknown) => {
    assert.ok(err instanceof Error);
    assert.ok(err.message.includes(path), err.message);
    assert.ok(err.message.includes('Invalid unit id "Pawpaw"'), err.message);
    return true;
  });
});

test("a malformed herd is rejected, naming the site file (plan 016)", async () => {
  const path = "test/fixtures/malformed-herd.site.ts";
  await assert.rejects(loadSite(path), (err: unknown) => {
    assert.ok(err instanceof Error);
    assert.ok(err.message.includes(path), err.message);
    assert.ok(err.message.includes("herds"), err.message);
    return true;
  });
});

test("paddocks, herds, and fenced load; animal ids become unit ids", async () => {
  const site = await loadSite("test/fixtures/livestock.site.ts");
  assert.equal(site.paddocks?.length, 4);
  assert.deepEqual(site.herds?.map((h) => [h.animalId, h.fromYear]), [["chicken", 1], ["hog", 4], ["cattle", 6]]);
  assert.deepEqual(site.plantings.filter((p) => p.fenced).map((p) => p.plantId), ["comfrey", "comfrey", "daffodil", "daffodil"]);
});

test("shape checks: bad paddock, herd, fenced, and label fields are rejected; a site without them passes", () => {
  const base = { name: "t", zone: 7.5, widthFt: 10, lengthFt: 10, plantings: [{ plantId: "pawpaw", x: 1, y: 1 }] };
  const herd = { animalId: "cattle", paddocks: ["a", "b"], daysPerPaddock: 3 };
  assert.equal(isSiteInput(base), true);
  assert.equal(isSiteInput({ ...base, herds: [herd] }), true);
  assert.equal(isSiteInput({ ...base, herds: [{ ...herd, daysPerPaddock: "3" }] }), false);
  assert.equal(isSiteInput({ ...base, herds: [{ ...herd, fromYear: "1" }] }), false);
  assert.equal(isSiteInput({ ...base, herds: [{ ...herd, paddocks: ["a", 2] }] }), false);
  assert.equal(isSiteInput({ ...base, herds: herd }), false);
  assert.equal(isSiteInput({ ...base, paddocks: [{ id: "a", x: 0, y: 0, widthFt: 5 }] }), false);
  assert.equal(isSiteInput({ ...base, plantings: [{ plantId: "pawpaw", x: 1, y: 1, fenced: "yes" }] }), false);
  assert.equal(isSiteInput({ ...base, plantings: [{ plantId: "pawpaw", x: 1, y: 1, label: 3 }] }), false);
  assert.equal(isSiteInput({ ...base, herds: [{ ...herd, label: ["Cattle"] }] }), false);
  assert.equal(isSiteInput({ ...base, paddocks: [{ id: "a", x: 0, y: 0, widthFt: 5, lengthFt: 5, label: 1 }] }), false);
  assert.equal(isSiteInput({ ...base, paddocks: [{ id: "a", x: 0, y: 0, widthFt: 5, lengthFt: 5, label: "A" }], herds: [{ ...herd, label: "Cattle" }] }), true);
  assert.throws(() => toSite({ ...base, description: "", herds: [{ ...herd, animalId: "Cattle" }] }), /Invalid unit id "Cattle"/);
});
