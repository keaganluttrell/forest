# 005: Slim the sim to fit VISION.md

**Status:** done
**Size:** large (changes `PlantState` and the sim's printed output)

## Goal
VISION.md calls the sim "a planning sketch (sun, shade, spacing) … not a promise of yields". Today `npm run sim` prints a summed yield index. Afterwards the sim reports sun, shade, size, survival and the year of first harvest, and nothing that reads like a harvest number. This plan also moves the nitrogen bonus onto the domain rule and closes the plan 004 verify leftovers.

## Out of scope (follow-ups)
- The USDA name-parsing fix and `npm run usda:fetch` for the 14 new plants.
- False indigo toxicity, yarrow `deer-resistant`, and USDA vs local mature heights.
- GloBI and fauna.
- Any new sim mechanic. First harvest keeps today's trigger exactly. It doesn't wait for a partner or for enough light, and the design check still warns about missing partners.

## Type changes
Written for the recommended options (open questions 3 and 4).

```ts
// src/sim/simulate.ts
export interface PlantState {
  // removed: yieldIndex, hasYielded, hasPartner
  /** Year of the first "First harvest" event. null = none yet, a male plant, or not grown for food. */
  firstHarvestYear: number | null;
  // every other field unchanged
}
// removed: NO_PARTNER_YIELD and yieldIndex()

// src/domain/site.ts: drop the `counts` parameter. Only the sim's yearly partner loop used it.
export function hasPollinationPartner(placements: readonly Placement[], index: number): boolean;
```

**Growth and Plant fields:** none become unused. The sim still reads `yearsToMature`, `minLight`, `canopyDensity` and `yearsToFirstYield` (for first harvest), and `pollination` (for `isMale` and the design check). Recommendation: no catalog type change (question 4).

## Steps
**Part A (commit 005a): the golden snapshot stays byte-identical.** Run `npm run verify` after each step.

**A1. Wording.** In `learn/08-modeling.md` (Crowding bullet) and the test name at `test/domain/site.test.ts:113`, "vines aren't woody" becomes "vines are excluded".

**A2. Death-count test.** File: `test/sim.test.ts`. Run the example site with summary rows `[0, 10, 15, 20]`. Year 15 must show `3 died` and year 20 `1 died` (probed). A cumulative count would show 4 at year 20.

**A3. CLI and verify-sites exit codes.** New fixtures:
- `test/fixtures/bad-sites/sites/unknown-id/site.ts`: a `"not-a-plant"` planting, plus an elderberry at x = −1.
- `test/fixtures/bad-sites/sites/out-of-bounds/site.ts`: an elderberry at x = −1.

Fixtures are plain objects with no imports.

- `scripts/verify-sites.ts:37`: report only the id errors when there are any (question 5). Use the CLI's line: `placed.errors.length ? placed.errors : checkSite(...)`.
- New `test/adapters/cli.test.ts`:
  - `src/adapters/cli/sim.ts` on the unknown-id fixture exits 1 and prints `unknown plant id "not-a-plant"`.
  - `scripts/verify-sites.ts`, run with `cwd` = `test/fixtures/bad-sites`, exits 1 and prints `FAIL out-of-bounds/site.ts` with `outside the site`.
  - The same run prints `FAIL unknown-id/site.ts` with the id error, and no `outside the site` line for that site.

  Each test spawns a child process with `execFileSync(process.execPath, ["--import", "tsx", ...])`, as `golden.test.ts` does.

**A4. Name the file on a malformed id** (question 6). File: `src/adapters/sites/load-site.ts`.
- `loadSite` catches the error from `toSite` and rethrows it as `${path}: ${message}`.
- Test: `loadSite` on a new `test/fixtures/malformed-id.site.ts` (plantId `"Pawpaw"`) rejects with a message that contains both the path and `Invalid unit id "Pawpaw"`.

**A5. `catalog list` alignment.** File: `src/adapters/cli/catalog.ts`.
- Pad ids to the longest unit or pattern id, plus 1, in place of the fixed 22.
- Test in `cli.test.ts`: every row under Units and Patterns has its name starting at the same column. Today `disease-resistant-apple-guild` (29 characters) breaks this.

**A6. Nitrogen bonus → `nitrogen-support` rule.** Files: `src/sim/simulate.ts`, `test/sim.test.ts`, `learn/08`, `learn/09`.
- `nearFixer` tests `nitrogenSupport.apply(otherPlant, plant) !== null` in place of `hasTrait(otherPlant, "nitrogen-fixer")`. The reach is unchanged.
- Tests:
  - the comfrey test flips: comfrey next to false indigo gets growth 1.0 (an herb isn't woody);
  - white clover next to false indigo gets 1.0 (a fixer);
  - the existing elderberry test keeps 1.1 and 1.0.
- **Example site:** no planting changes. Probed over 50 years, no planting is ever within false indigo's reach (crown radius + 5 ft); the nearest, an apple, is 10 ft away. The golden must pass unchanged, which confirms the probe.
- learn/08 step 3 describes the rule. learn/09's `nitrogen-support` row notes that the sim's 10% growth bonus uses it.

**A7.** Run `npm run verify`, confirm the golden is untouched, and run the `verify` agent. Commit 005a.

**Part B (commit 005b): the intended output change.**

**B1. Types, then the code.** Files: `src/sim/simulate.ts`, `src/domain/site.ts`, `src/sim/render.ts`, `src/adapters/cli/sim.ts`, `test/sim.test.ts`, `test/domain/site.test.ts`.
- **`PlantState`** as above. Let `tsc` list every use.
  - First harvest: same condition and same place in the loop as today's `yieldIndex > 0`: alive after this year's death check, not male, `yearsToFirstYield` not null, and `progress >= yearsToFirstYield`. Light is always > 0, since no `canopyDensity` reaches 1.
  - It sets `firstHarvestYear = year` and pushes the same event text.
- Remove the yearly partner loop and `counts` (question 3).
- **`renderSummary`:**
  - `alive` counts `present && alive`;
  - `yield` becomes `shaded`: present, alive plants with `light < growth.minLight` (question 1). It needs each plant's `minLight`, so it takes `placements`.
- **`renderPlantTable`:** `yield` becomes `first harvest`, printed as `year N` or `-` (question 2).
- **CLI:** the summary title becomes `Summary (shaded = plants getting less light than they need)`.
- **Tests:**
  - "male dioecious plants never yield" becomes: the female has a non-null `firstHarvestYear` and the male has null.
  - Delete the two `hasPartner` sim tests (late partner, dead partner). Keep their design-check assertion as a site-check test: a partner planted in year 25 still satisfies the pollination check.
  - New: the shaded-blackberry site at rows `[0, 4]` shows alive 1 and `1 died` in year 4 (alive is 2 today).
  - New: `shaded` is 1 for the blackberry in year 3.

**B2. Golden check: a stop for your review.** The golden now fails, as intended. Before regenerating, the builder writes a throwaway script in the scratchpad (not committed). It computes the new outputs the same way `golden.test.ts` does and compares them with the committed snapshot. It must show:
1. **JSON states:** every event line is identical.
   - For each plant line, the old state minus `yieldIndex`, `hasYielded` and `hasPartner` deep-equals the new state minus `firstHarvestYear`.
   - `firstHarvestYear` equals the first year that old `hasYielded` was true, or null if it never was.
2. **Both CLI outputs:** every line outside the Summary and "Plants at year N" blocks is identical (checks, legend, maps, events).
   - Summary rows: `year`, `cover` and `notes` are identical. New `alive` = old `alive` − the plants whose "died after" event is in that row's year.
   - Plant rows: label, height, spread and light are identical, and so are the `(dead)` and `(not yet planted)` rows.
   - Only the summary title and the two table headers change otherwise.

The builder shows you the script's output and a unified diff of the old vs new text. **Stop until you approve.** Then regenerate once with `node --import tsx --test --test-update-snapshots test/golden.test.ts`, and confirm the regenerated snapshot equals the reviewed output byte for byte. Keep the test names, so the snapshot keys stay the same. Update only the header comment in `golden.test.ts`.

**B3. Docs.**
- learn/08:
  - intro: `yearsToFirstYield` sets first harvest;
  - step 5 becomes "First harvest" (timing only; male plants never harvest);
  - the partners paragraph says partners matter only to the design check;
  - a new "What the output shows" section: summary columns `alive`, `cover`, `shaded`, `notes`, and the plant table's `first harvest`;
  - limits: first harvest ignores partners and light, and the timing bullet loses its sim clause;
  - the golden section notes the 005 regeneration and its check.
- README.md:6: "canopy cover, and yield" becomes "canopy cover, and first harvests".
- The header comment in `src/sim/simulate.ts` (step 5) and the CLI comment.
- learn/09 needs no change unless question 4 picks the rename. Checked and left as is (still true):
  - learn/04:21 ("elderberries yield from year 2": the year-2 first harvest);
  - learn/02:23;
  - the example site's comment.

  No journal or exercise mentions sim yield.

**B4.** Run `npm run verify` and the `verify` agent. Commit 005b and mark this plan `Status: done`.

## Done when
- [x] `npm run verify` passes after every step, apart from the planned stop in B2, which is never committed.
- [x] 005a: `git diff 37d32f9 -- test/golden.test.ts.snapshot` is empty after A7 (37d32f9 is plan 004's final commit). Checked in the working tree before 005b was built; 005a and 005b were committed together, not as two commits.
- [x] 005b: the B2 check passes, you approve its output, and the snapshot is regenerated once.
- [x] `grep -rn "yieldIndex\|hasYielded\|NO_PARTNER_YIELD\|hasPartner" src test scripts` finds nothing.
- [x] `npm run sim` shows `18` alive in year 15. It has no `yield` column, and the plant table has `first harvest`.
- [x] `npm run catalog -- list` aligns every name column.
- [x] Tests added or changed for:
  - [x] two deaths in separate rows;
  - [x] CLI exit 1 on an unknown id;
  - [x] verify-sites failing on a conflict and reporting only the id errors;
  - [x] the malformed id naming the file;
  - [x] `catalog list` alignment;
  - [x] the rule-based nitrogen bonus (comfrey, clover);
  - [x] the alive count in a death year;
  - [x] `shaded`;
  - [x] the male/female first harvest.
- [x] Docs updated: learn/08, learn/09 (nitrogen row), README.md:6.
- [x] `verify` agent: PASS on the combined 005a + 005b build (one run, not one per part).

## Open questions for review
1. **What the summary shows in place of yield.**
   - *Precedent:* teaching models report the state they simulate. This one simulates light, size and survival.
   - *Recommendation:* a `shaded` count (present plants below their `minLight`). It fits "sun, shade" and rises before the deaths do (6 in year 10, ahead of the deaths in years 12–16), which is the lesson the example site teaches.
   - *Options:*
     - (b) a `bearing` count (plants past first harvest). This is timing, but a count of producers reads close to a yield number.
     - (c) both;
     - (d) drop the column and add nothing.
2. **The plant table's yield column.**
   - *Recommendation:* `first harvest` (`year 5` or `-`). It is the timing the brief keeps.
   - *Option:* drop the column. The Events list already says "First harvest from …".
3. **The sim's yearly partner tracking** (`PlantState.hasPartner`, the yearly recompute, `hasPollinationPartner`'s `counts`). Once yield goes, nothing reads them.
   - *Precedent:* YAGNI. Plan 003 added the yearly recompute only to make yield correct.
   - *Recommendation:* remove them, with the two sim tests. Keep the design-check assertion as a site-check test.
   - *Option:* keep them as unused state, for a later "no partner yet" table column.
4. **`yearsToFirstYield`'s name.** It stays used, so the only question is the name.
   - *Recommendation:* keep it. "Years to first yield" is standard nursery language (years to bearing), the catalog and learn/09 document it, and renaming touches 20 plants, `validateCatalog`, the fixtures and the tests, for no change in meaning.
   - *Option:* rename it to `yearsToFirstHarvest`, to match the output's wording. That is a domain type change.
5. **verify-sites with unknown ids.**
   - *Precedent:* the pre-004 script and today's CLI both stop at id errors.
   - *Recommendation:* restore that, so both adapters follow one rule.
   - *Option:* keep the current behaviour. It also shows real conflicts among the known plantings, but it differs from `npm run sim`.
6. **A malformed id in a site file.**
   - *Precedent:* parse at the boundary, and say where the error is.
   - *Recommendation:* `loadSite` prefixes the file path. This is one small change.
     - The cost: verify-sites prints the path twice (`FAIL x/site.ts: sites/x/site.ts: Invalid unit id …`).
     - An id that's kebab-case but unknown still gets the "unknown plant id" finding.
   - *Option:* `toSite` returns findings and drops the bad plantings. That breaks `Placement.index` (a position in `site.plantings`), unless the indexes are remapped.

## Decisions and changes
Approved 2026-12-02 (user replied "go") with the planner's six picks:
1. A `shaded` summary column (plants with light below `minLight`).
2. A `first harvest` plant-table column (`year N` or `-`).
3. Remove the yearly partner tracking.
4. Keep the name `yearsToFirstYield`.
5. verify-sites stops at unknown ids.
6. The loader error names the file.

B2 review: on 2026-12-02 the user reviewed the B2 check output and diffs and replied "go" to regenerate the golden (relayed by the coordinator).
