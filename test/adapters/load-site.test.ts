/** The site loader (plan 005, A4). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSite } from "../../src/adapters/sites/load-site.ts";

test("a malformed plant id names the site file", async () => {
  const path = "test/fixtures/malformed-id.site.ts";
  await assert.rejects(loadSite(path), (err: unknown) => {
    assert.ok(err instanceof Error);
    assert.ok(err.message.includes(path), err.message);
    assert.ok(err.message.includes('Invalid unit id "Pawpaw"'), err.message);
    return true;
  });
});
