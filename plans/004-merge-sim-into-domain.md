# 004: Merge the sim model into domain/

**Status:** done
**Size:** large

## Goal
Give the repo one plant catalog and one model. Today the sim reads its own 20 plants (`src/catalog/plants.ts`), types (`src/types.ts`) and checks, while `domain/` has 6 plants. Afterwards `npm run sim` reads the domain catalog, sites refer to `UnitId`s, the site checks reuse the domain rules, and the old files are gone. `npm run sim` output stays byte-identical.

## Out of scope
- **Changing what the sim computes or prints.** That includes the yield model (open question 1; slimming it would be plan 005), the "alive" column counting a plant in the year it dies, and the weak death-count test. The last two are follow-ups.
- **Running `npm run usda:fetch`.** The 14 new plants load without USDA data. The fetch is a separate stop that needs your import approval and network access (open question 8).
- GloBI, the fauna catalog (chickens, hogs, sheep), new sim features, new traits.
- Tracked follow-ups. Porting does not fix false indigo's missing toxicity caution: neither catalog has a sourced one.
- The six findings rejected in plan 003 (composition root, shared `isRecord`, renaming `hasFunction`, and the rest).

## Type changes
Written for the recommended options. Open questions 2 and 4 change them.

```ts
// src/domain/unit.ts
export type Pollination =                     // moved from src/types.ts
  | { kind: "self" }
  | { kind: "needs-partner"; partnerGroup: string; maxDistanceFt: number }
  | { kind: "dioecious"; partnerGroup: string; maxDistanceFt: number };

export interface Growth {                     // the sim's numbers, unchanged in meaning
  yearsToMature: number;
  yearsToFirstYield: number | null;           // null = not grown for food
  minLight: number;                           // 0–1
  canopyDensity: number;                      // 0–1
}

export interface Plant extends UnitBase {
  // ...existing fields...
  spreadFt: number;                           // was matureSpreadFt
  pollination: Pollination;
  growth: Growth;
}
// TRAITS: remove "needs-partner". pollination.kind !== "self" replaces it.
// WOODY: canopy, sub-canopy, shrub (vine removed). One definition, used by both rules and site checks.

// src/domain/site.ts (new, from src/types.ts)
export interface Planting { plantId: UnitId; x: number; y: number; plantedYear?: number; label?: string; sex?: "female" | "male" }
export interface Site { name: string; description: string; zone: number; widthFt: number; lengthFt: number; sunElevationDeg?: number; plantings: Planting[]; notes?: string[] }
/** A planting with its plant resolved once, so the sim never looks plants up. */
export interface Placement { index: number; planting: Planting; plant: Plant }
export function placePlantings(site: Site, catalog: Catalog): { placements: Placement[]; errors: Finding[] };
export function hasPollinationPartner(placements: readonly Placement[], index: number, counts?: (j: number) => boolean): boolean;

// src/domain/site-checks.ts (new): checkSite(site, placements): Finding[]
// Uses domain Finding and Severity ("ok" | "warn" | "conflict"). The sim's Severity and Finding are deleted.
```

`src/types.ts` is deleted. `Guild` is replaced by `Pattern`.

## Sources checked (2026-12-02)
Juglone status of the 14 new plants, from the three lists plan 003 used: [Penn State](https://extension.psu.edu/landscaping-and-gardening-around-walnuts-and-other-juglone-producing-plants) (PSU), [Morton Arboretum](https://mortonarb.org/?p=87881) (MA), and [UW–Madison](https://hort.extension.wisc.edu/articles/black-walnut-toxicity/) (UW). All three say their lists are observational.

| Plant | Status | Evidence |
|---|---|---|
| serviceberry, spicebush, elderberry | tolerant | PSU and MA |
| american-plum | tolerant | MA "Wild plum (*Prunus americana*)", PSU *Prunus* spp. |
| wild-bergamot | tolerant | all three (bee balm, *Monarda*) |
| jerusalem-artichoke | tolerant | PSU "Sunflower and Jerusalem Artichoke (*Helianthus* spp.)" |
| white-clover | tolerant | UW "white clover" |
| muscadine | tolerant, genus-level | PSU, MA "wild grape (*Vitis*)". Follows the yarrow precedent. |
| thornless-blackberry | sensitive | UW "blackberry (and most berries other than black raspberry)" |
| chinese-chestnut, red-mulberry, comfrey, wild-strawberry, maypop | unknown | not on any list (MA lists only American chestnut) |

- **Mulberry:** the walnut note in `plants.ts` and learn/03:37 call mulberry tolerant, but no list says so. Unless the builder finds a source (Purdue HO-193, Ontario OMAFRA), drop "mulberry" from both.
- **Toxicity found:**
  - Plum: [ASPCA](https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/plum) lists it as toxic to dogs, cats and horses. Its stems, leaves and seeds hold cyanogenic glycosides, worst when wilting. The entry is *P. domestica*, so this is genus-level for *P. americana*.
  - Grapes can cause kidney failure in dogs ([Cornell](https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-information/grape-and-raisin-toxicity)). Treat muscadine the same.
  - The other new plants still need an ASPCA lookup by the builder (step A3).
- **Invasives:** no plant is on the CLAUDE.md list. The builder confirms the five non-natives (Chinese chestnut, apple, thornless blackberry, comfrey, white clover) against [TN-IPC](https://www.tnipc.org/).

## Steps
**Part A (commit 004a): types and data. The sim is untouched.** Run `npm run verify` after each step.

**A1. Golden snapshot.** New `test/golden.test.ts`, using `t.assert.snapshot` from `node:test` (stable since Node 23.4; we run 24). Before any other change, it captures:
- the stdout of `src/cli.ts` with default args (that is `npm run sim`);
- the stdout of `src/cli.ts sites/example-backyard/site.ts --years 50 --map 0,5,10,20,30,50`;
- `simulate(example, { years: 50 })`, every `PlantState` field for every year, as JSON.

To regenerate: `node --import tsx --test --test-update-snapshots test/golden.test.ts`. No step in this plan regenerates it. The test runs the CLI as a child process (`execFileSync(process.execPath, ["--import", "tsx", CLI, ...])`), so B2 only changes the `CLI` path.

**A2. Types first.** Files: `src/domain/unit.ts`, `vocabulary.ts`, `checks.ts`, `catalog.ts`, `src/adapters/ts-catalog/units.ts`, `test/domain/fixtures.ts`, `checks.test.ts`, `test/catalog-drift.test.ts`.
- Add the `Plant` fields above. Fill them for the 6 existing units from `plants.ts`, copied verbatim. Remove the `needs-partner` trait.
- `partnersNeeded` filters on `pollination.kind !== "self"`. Its message is unchanged.
- `vocabulary.ts` gets `spreadFt`, `growth` and `pollination` entries, all `local`.
  - Name the related USDA fields as "related, not imported": Growth Rate, Foliage Porosity Summer and Height at 20 Years. All three are in the snapshot.
  - The `needs-partner` term moves to `pollination`.
- `validateCatalog`: `growth.yearsToFirstYield` is null exactly when `produces` has no food. This follows the nitrogen-fixer precedent.
- Drift test: compare `spreadFt`, `pollination` (deep-equal) and `growth` with `plants.ts`, in place of the `needs-partner` check.

**A3. Port the 14 plants.** Files: `units.ts`, drift test, `test/domain/ts-catalog.test.ts`.
- **Keep the ids.** Only apple differs (open question 3). Copy the numbers and `pollination` verbatim.
- **`functions` → traits** (open question 7):
  - nitrogen-fixer → `nitrogen-fixer`
  - mulch → `mulch-maker`
  - groundcover → `groundcover`
  - `insectary` for wild bergamot only. Yarrow already has it.
  - `spreads` where a caution or note says the plant spreads: plum, blackberry, maypop, sunchoke, strawberry.
- **`uses` → `produces`.** Take the months from the text that is already there. A use that isn't a harvest (timber, bee forage, screen) goes in `notes`.
- **The 6 shared plants:**
  - `units.ts` wording wins. Add the extra cautions and notes that only `plants.ts` has, without near-duplicates.
  - Apple's `commonName` becomes "Apple (disease-resistant, semi-dwarf)", so the sim legend is unchanged.
- **Data rules:**
  - juglone status per the table, with a citation note, or a "Juglone tolerance unknown" note;
  - plum and muscadine toxicity cautions, plus anything ASPCA lists for the rest;
  - zones 7a–7b, which all 20 already cover;
  - mark rough guesses in `notes`.
- **Drift test, extended to all 20 plants** through the alias map. Every field the sim reads must be equal:
  - name and layer;
  - height and spread;
  - every `growth` field and `pollination`;
  - nitrogen-fixer and the juglone flags;
  - zones.

  Every `plants.ts` caution must appear in `units.ts`. Together with A1, this shows the switch in Part B uses the same numbers.
- ts-catalog test: spread > 0, `minLight` and `canopyDensity` in 0–1 (moved from `test/sim.test.ts` in B3).

**A4.** Update learn/09: the traits list, the new fields, and pollination. Run `npm run verify` and the `verify` agent, then commit 004a.

**Part B (commit 004b): the sim reads the domain, and the old model is deleted.**

**B0. Data fixes from the 004a verify run.** File: `src/adapters/ts-catalog/units.ts`.
- Apple: add the ASPCA pet-toxicity caution (cyanogenic glycosides in stems, leaves and seeds; toxic to dogs, cats and horses).
- Black walnut: move "Valuable timber" into notes, and add the ASPCA caution (toxic to dogs and horses), keeping the horse-bedding line.
- Persimmon: add "Leaves for tea" to notes.

**B1. Domain site model (added, not yet wired in).** Files:
- move `src/sim/geometry.ts` → `src/domain/geometry.ts`;
- new `src/domain/site.ts` and `src/domain/site-checks.ts`, with tests in `test/domain/site.test.ts`.

What they do:
- `placePlantings` returns a conflict-level Finding, with today's message text, for an unknown id or a non-plant unit.
- `checkSite` keeps today's checks, their order and their messages:
  - zone and pollination → `warn`;
  - out of bounds → `conflict`;
  - juglone → `conflict`, now when `jugloneHarm.apply(a, b)` is non-null and the distance is under `a.spreadFt`;
  - crowding → `warn`, same layer and `isWoody`.
- Add a test for a vine pair: no crowding finding.

**B2. Switch the sim (one atomic step).** Files: `src/sim/simulate.ts`, `src/sim/render.ts`, `src/cli.ts` → `src/adapters/cli/sim.ts`, `src/load-site.ts` → `src/adapters/sites/load-site.ts`, `scripts/verify-sites.ts`, `package.json` (`sim`), `sites/example-backyard/site.ts`, `test/sim.test.ts`, `test/golden.test.ts`.
- `simulate(site, placements, options)` and the render functions take `Placement`s. Remove every `getPlant` call. `PlantState` doesn't change shape.
- The nitrogen bonus keeps today's behaviour exactly (open question 5, as changed by the user): any plant near a plant with the `nitrogen-fixer` trait gets it, replacing `functions.includes("nitrogen-fixer")`. Add a test: comfrey next to a fixer gets the bonus. Moving to the `nitrogen-support` rule is plan 005.
- **Loader** (open question 4):
  - Site files keep plain strings, typed as `SiteInput` in `adapters/sites/`.
  - `loadSite` narrows `unknown` → `SiteInput` with `isSiteInput`, then converts the ids with `unitId()` into a domain `Site`.
  - Rename the example's `apple-disease-resistant` to `apple`.
- **CLI:**
  - It loads `usdaPlantsSource(tsCatalogSource)`, as the catalog CLI does.
  - It prints severities through `LABEL: Record<Severity, string> = { ok: "ok", warn: "warning", conflict: "error" }`, so the text stays `[warning]`.
  - It exits 1 on `placePlantings` errors.
  - `verify-sites` fails on `conflict`.
- Delete `src/sim/checks.ts`. **The golden must pass unchanged.**

**B3. Patterns, deletions, dependency rule.** Files: `src/adapters/ts-catalog/patterns.ts`, the tests, and the deletions.
- **Guilds → `mutual-support-guild` patterns.** A role becomes a clause in the description, because `Pattern` has no roles:
  - `native-persimmon-guild` takes learn/03's six members (persimmon, false indigo, elderberry, bergamot, yarrow, strawberry). This settles the name clash in findings 11 and 14.
  - `pawpaw-understory` is new (pawpaw, spicebush, elderberry, comfrey).
  - `disease-resistant-apple-guild` is new (apple, comfrey, clover, yarrow, bergamot).
  - `under-black-walnut` is unchanged.
- Tests: `pawpaw-understory` supports zebra-swallowtail, and native-persimmon now supports only parasitoid-wasps (it no longer has pawpaw).
- Delete `src/catalog/`, `src/types.ts` and `test/catalog-drift.test.ts`.
- Dependency test:
  - `sim/` may import only `domain/` and `sim/`;
  - `src/` has no `.ts` files at its root;
  - `src/` holds only the `domain`, `ports`, `adapters` and `sim` directories.

**B4. Docs.**
- learn/08: the parameter names are now under `growth`; the nitrogen bonus still uses the `nitrogen-fixer` trait (the rule comes in plan 005); vines are not woody; the golden snapshot and how to regenerate it.
- learn/09: the site model and placement-aware checks; the layout adds `sim/` and `adapters/sites/`.
- learn/02:3: `Layer` is in `src/domain/unit.ts`.
- learn/03: point at `npm run catalog -- check native-persimmon-guild` and drop the sentence about the members differing. Line 37 depends on the mulberry source.
- learn/README:23: drop "also add it to `plants.ts`".
- README layout.
- `journal/README.md:5` and `resources/flora.md:3`.
- `plans/TEMPLATE.md:13`.
- `CLAUDE.md`:
  - :5 and :17 name one catalog;
  - remove :18, the "older model, don't add features" note;
  - add a `src/sim/` line to the architecture list: pure and deterministic, imports only `domain/` and `sim/`;
  - :30 and :38 drop `src/types.ts`;
  - :57 gives `isSite`'s new path.

  These are CLAUDE.md rule edits, so they need your explicit approval, as in plan 001.

**B5.** Run `npm run verify` and the `verify` agent. Commit 004b and mark this plan `Status: done`.

## Done when
- [ ] `npm run verify` passes after every step.
- [ ] B5 snapshot = A1 snapshot with apple-disease-resistant → apple, nothing else.
- [ ] `ls src/catalog src/types.ts src/cli.ts src/load-site.ts test/catalog-drift.test.ts` finds nothing.
- [ ] `grep -rn "needs-partner\|getPlant\|types.ts" src test scripts sites` finds nothing, apart from the `needs-partner` pollination kind.
- [ ] `npm run catalog -- list` shows 20 plants and 4 patterns. `npm run catalog -- check pawpaw-understory` runs.
- [ ] Every plant has a juglone trait or an "unknown" note (existing test), and the plum and muscadine cautions are present.
- [ ] Tests added for:
  - [ ] the golden snapshot;
  - [ ] the yearsToFirstYield/food rule;
  - [ ] `placePlantings` errors;
  - [ ] the ported site checks;
  - [ ] vine crowding;
  - [ ] the trait-based nitrogen bonus in the sim;
  - [ ] the new patterns;
  - [ ] the `sim/` dependency rule and the `src/` root.
- [ ] Docs updated: learn/02, 03, 08, 09, README; learn/README, README.md, CLAUDE.md, journal/README, resources/flora, TEMPLATE.
- [ ] `verify` agent: PASS for 004a and for 004b.

## Open questions for review
1. **Yield, given VISION.md** ("not a promise of yields", "Not for: yield targets").
   - *Precedent:* teaching models (and VISION's "observe, don't measure") show timing and survival rather than output. The summary's summed yield index reads like a yield number.
   - *Recommendation:* carry yield over as it is in 004, so the golden proves the migration. Then slim it in plan 005: drop `yieldIndex`, the yield columns and the 30% no-partner factor, and keep `yearsToFirstYield` as a "first harvest" timing event. The domain data is the same either way, so 004 isn't wasted.
   - *Options:*
     - (b) keep yield permanently;
     - (c) slim inside 004 (the golden can no longer prove the migration);
     - (d) also drop first-harvest timing.
2. **Where the growth data lives.**
   - *Recommendation:* on the domain `Plant`. That gives one record per plant, the compiler forces every plant to be simulatable, and there is no second keyed table to drift (the failure plan 003 patched). USDA itself treats growth rate and foliage porosity as plant characteristics.
   - *Option:* a `GrowthProfile` keyed by `UnitId` in `adapters/ts-catalog/`. It keeps `Plant` USDA-shaped and lets catalog-only plants exist, but needs a runtime "every plant has a profile" check and two edits per plant.
3. **The apple id.**
   - *Precedent:* rename and update references when every consumer is in the repo. Keep aliases only for consumers you can't update.
   - *Recommendation:* rename the site to `apple`. Only the example site uses the old id, and domain units are species.
   - *Options:* an explicit alias map in the site loader (permanent indirection), or rename the unit to `apple-disease-resistant`.
4. **Site file syntax.**
   - *Recommendation:* plain strings in `site.ts`, parsed at the loader ("parse, don't validate" at the adapter boundary). The files stay friendly for learners.
   - *Option:* `unitId("pawpaw")` in site files, as `patterns.ts` does. It is noisier, and a typo is still a runtime error.
5. **Nitrogen bonus.**
   - *Recommendation:* reuse the `nitrogen-support` rule. That gives one definition of who benefits, and the golden is unaffected (probed).
   - *Effect:* the bonus narrows to woody food plants that aren't fixers. Herbs and other fixers stop getting it.
   - *Option:* keep the trait test (identical behaviour), with the rule unused by the sim.
6. **The woody definition.**
   - *Recommendation:* canopy, sub-canopy and shrub. This preserves sim crowding and today's domain output (the domain has no vines yet). Maypop dies back each winter, so "vine" isn't reliably woody.
   - *Option:* include vines. Two vines on one trellis then get crowding warnings, and vines get nitrogen-support edges.
7. **The sim's `functions` without a trait** (food, wildlife, pollinator, medicinal, dynamic-accumulator, pest-confuser).
   - *Recommendation:* drop them. No code reads them, and `produces`, `uses` text and notes carry the content.
   - *Options:*
     - map "pollinator" to `insectary` broadly (this marks apple and persimmon as insectaries, which stretches the EFG meaning);
     - add traits, which is a domain change and needs vocabulary entries.
8. **The USDA fetch afterwards (a separate stop).** As written, `npm run usda:fetch` aborts on the whole catalog for two plants:
   - "Rubus (Arkansas thornless cultivars)" has no binomial;
   - "Symphytum × uplandicum" tokenizes as "Symphytum ×".
   - *Recommendation:* a small follow-up plan to change the fetch so these are recorded as "no USDA match" instead of aborting. Then run the fetch with your approval.
   - *Option:* rename the two scientific names to forms USDA lists. That needs a checked lookup, not a guess.

## Split recommendation
One plan, two commits: **004a** (A1–A4: golden, types and 14 plants, reviewable as data) and **004b** (B1–B5: code switch and deletions). Each gets its own `verify` agent run. 004a is mostly facts to check and 004b is mostly mechanical; mixing them makes both harder to review. Separate files aren't needed, because the parts share the open questions.

## Follow-ups (not in this plan)
- The "alive" summary column counts a plant in the year it dies (year 15 shows 20 alive and "3 died").
- The death-count test only checks a substring.
- False indigo's toxicity caution, which needs a sourced fact.
- Plan 005 (yield) and the USDA fetch change, depending on questions 1 and 8.
- Plan 005 also moves the sim's nitrogen bonus from the `nitrogen-fixer` trait test to the `nitrogen-support` rule, with its own test (decision 5). The golden can't detect the change, because no plant in the example site is within a fixer's reach.

## Decisions and changes
- 2026-12-02: the user approved this plan. They took the recommended option on every open question except 5:
  1. Yield: carried over unchanged in 004; slimmed in plan 005.
  2. Growth data lives on the domain `Plant`.
  3. The example site's apple id is renamed to `apple`.
  4. Site files keep plain strings, parsed at the loader.
  5. **Changed by the user:** the nitrogen bonus keeps today's sim behaviour exactly (the trait-based test, not the `nitrogen-support` rule). Moving to the rule happens in plan 005, with the yield slimming and its own test. The golden snapshot can't detect this change, since no plant in the example site is within a fixer's reach, so preserving behaviour is the safe choice. Step B2 and the follow-ups are updated.
  6. Woody = canopy, sub-canopy and shrub (vines removed).
  7. The sim's `functions` without a trait are dropped.
  8. No USDA fetch in 004. The fetch change is a small follow-up plan.
- 2026-12-02: the CLAUDE.md edits in B4 (including dropping the "older model, don't add features" note) are approved.
- 2026-12-02: 004a passed verify and was committed (acc4dc1). The verifier found three data gaps in `units.ts`; the user's "go" added them to part B as step B0:
  1. Apple had no pet-toxicity caution. The [ASPCA apple entry](https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/apple) lists it as toxic to dogs, cats and horses (cyanogenic glycosides in stems, leaves and seeds, worst when wilting).
  2. Black walnut's "Valuable timber" use was dropped in A3; it goes in notes, as A3 does for timber. The [ASPCA black walnut entry](https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/black-walnut) confirms it is toxic to dogs (moldy nuts and hulls: tremors, seizures) and horses (laminitis, colic), and non-toxic to cats. The caution is added beside the horse-bedding line.
  3. Persimmon's "Leaves for tea" use goes in notes, matching spicebush, mulberry and maypop.
- 2026-12-02: B1 found that the golden can't stay byte-identical through B2. `PlantState.plantId` is in the golden JSON, so renaming the example's `apple-disease-resistant` to `apple` (decision 3) changes 102 lines. The user approved the recommendation: rename as decided, and regenerate the golden once in B2, but only after a check shows the new snapshot equals the A1 snapshot with `apple-disease-resistant` → `apple` substituted and nothing else. From then through B5 the golden stays byte-identical. The "Done when" line is updated.
