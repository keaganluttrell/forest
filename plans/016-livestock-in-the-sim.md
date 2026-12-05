# 016: Livestock in the sim: paddocks, herds, and rotation

**Status:** done
**Size:** large (new types in `src/domain/site.ts`, a new sim input, new checks, CLI, docs)

## Goal
Plans 013–015 put cattle, chickens, hogs, sheep, and sourced `toxic-to` / `eats` edges in the catalog, but a site can't place an animal and the sim reads only plants. This plan lets a site draw paddocks, bring herds in from a given year (chickens → hogs → cattle, as playbooks 03–04 describe), fence plantings off, and see which animals can reach which plants, year by year. It also adds a rotation check that uses only sourced numbers and no stocking rates.

## Findings (planning, 2026-12-04)
- **Today.** `placePlantings` rejects any non-plant id (`known-plant` conflict). `simulate(site, placements, { years })` sees only plants. learn/10 says "A site can't place an animal, and there's no grazing, manure, or rooting".
- **Livestock edges are all recorded, none derived** (`relationships.ts`). Harms: `toxic-to` from white oak, plum, elderberry, clover, daffodil, comfrey, black locust, and partridge pea, plus `cattle eats black-locust` (FEIS: 75% of young locust dead after 4 seasons). Helps: `chicken controls-pests-of apple`, `hog eats apple`, `hog eats jerusalem-artichoke`, `sheep eats white-clover`. So the sim can report exposure with no new data.
- **Vocabulary for rotation (USDA NAC, Hamilton 2008, saved in scratchpad `r011/hamilton/`):**
  - p. 42: rotational grazing is "recurring periods of grazing and recovery with animals being rotated among cells, paddocks, or pastures". Continuous stocking is "not generally recommended for silvopasture systems".
  - p. 42–43: "Grazing periods generally range from 1 day to 1 week." Recovery periods "typically range from 2 to 5 weeks".
  - Glossary p. 69–71: *paddock* ("a fenced area used to confine livestock"), *stocking rate* (animals per land per time), *stock density* (animals on a paddock now), *carrying capacity* ("variable due to fluctuations of forage production").
- **Rest arithmetic (Tuskegee 2015 p. 62, saved in `dl/tusk/`):** 4 paddocks give about 1 week grazing and 3 weeks rest, and 8 give about 4 days and 28 days. So rest = (paddocks − 1) × days per paddock. Table 5.1 (Ball et al. 2007) gives the shortest usual recovery as **7 days** (bermudagrass, white clover, ryegrass, dallisgrass, small grains). p. 65: stocking rate "should be determined based on available forages".
- **NRCS precedents, named but not used.**
  - The *animal unit* (NRCS glossary: one ~1,000 lb cow with calf, or equivalent) and AUM forage demand need a forage supply, which is a stocking rate by another name (learn/10, VISION.md). Not used.
  - NRCS practice 528 is now titled **"Grazing Management"** (2025 national revision; it was "Prescribed Grazing"). The PDF returned 403, so it wasn't read and isn't cited.
- **Golden snapshot.** The example site has no paddocks or herds. The golden test serializes `{year, events}` and `PlantState` explicitly, so new optional site fields and a new optional sim input change nothing. **It must stay byte-identical.**

## Approach
1. **Types first.** Add paddocks, herds, and a per-planting `fenced` flag to `Site`. Add `placeHerds(site, catalog)` next to `placePlantings`. It resolves each herd's animal and paddocks, and the recorded edges between that animal and any plant. Like `Placement`, the sim never looks anything up.
2. **No head counts, no forage, no stocking rate.** A herd is "which animal, which paddocks in what order, how many days in each, and from which year". The only numbers the model uses are Hamilton's 7-day grazing period and Tuskegee's 7-day shortest recovery. Both are cited in code comments and in learn/08.
3. **Design checks** (domain, new `livestock-checks.ts`, run with `checkSite`):
   - `known-animal` (conflict): an unknown id, or a unit that isn't livestock.
   - `known-paddock` (conflict): a herd names a missing paddock.
   - `in-bounds` (conflict): a paddock off the site.
   - `continuous-grazing` (warn): a herd with one paddock (Hamilton p. 42; Tuskegee p. 61; playbook 04 "never continuously").
   - `grazing-period` (warn): `daysPerPaddock` over 7 (Hamilton p. 42).
   - `recovery-period` (warn): rest under 7 days (Tuskegee Table 5.1's shortest usual recovery).
4. **Sim: exposure events only.** In each year a herd is in (`fromYear`..`toYear`), every present, living, unfenced planting whose trunk point is inside one of its paddocks is *reachable*. The first year a (herd, species, edge) pair becomes reachable, add one event, e.g. `Cattle can reach Black locust (3 plants, paddock B): toxic-to, harms.` Helps edges print too (`Hogs can reach Apple: eats, helps.`). No growth penalty, no deaths, no manure. Same pattern as the sim's existing "struggling in deep shade" event.
5. **CLI.** `npm run sim` prints a `Livestock` section only when a site has herds: each herd, its years, paddocks, days per paddock, and rest days, next to Hamilton's typical 2–5 week recovery. With no herds, the output is byte-identical.
6. **Fixture, not a new example site.** `test/fixtures/livestock.site.ts` holds chickens from year 1, hogs from year 4, and cattle from year 6. It has a black locust, apple, comfrey both fenced and unfenced, and one late planting.

## Type changes
```ts
// src/domain/site.ts
/** A fenced area that confines livestock (USDA NAC, Hamilton 2008 glossary). A rectangle; x, y is its north-west corner. */
export interface Paddock { id: string; x: number; y: number; widthFt: number; lengthFt: number; label?: string }

/** One group of one kind of livestock, rotated through its paddocks in order. No head count: see learn/10. */
export interface Herd {
  animalId: UnitId;
  label?: string;
  /** Paddock ids in rotation order. One id = continuous grazing. */
  paddocks: string[];
  /** Grazing period: days in each paddock before moving on. */
  daysPerPaddock: number;
  /** First year on the site. Default 0. */
  fromYear?: number;
  /** Last year on the site, inclusive. Default: the end of the run. */
  toYear?: number;
}

export interface Planting { /* ...existing... */ fenced?: boolean } // animals can't reach it: fenced off or caged
export interface Site { /* ...existing... */ paddocks?: Paddock[]; herds?: Herd[] }

/** A herd with its animal, paddocks, and animal–plant edges resolved once. */
export interface HerdPlacement { index: number; herd: Herd; animal: Animal; paddocks: Paddock[]; edges: Relationship[] }
export function placeHerds(site: Site, catalog: Catalog): { herds: HerdPlacement[]; errors: Finding[] };
/** (paddocks − 1) × daysPerPaddock (Tuskegee p. 62). */
export function restDays(herd: Herd): number;

// src/sim/simulate.ts
export interface SimulationOptions { years: number; herds?: readonly HerdPlacement[] } // default []

// src/domain/vocabulary.ts
export const grazingTerms: Record<"paddock" | "rotational-grazing" | "grazing-period" | "recovery-period", Term>; // source "usda-nac", Hamilton's wording
```

## Files
- `src/domain/site.ts`: the types above, plus `placeHerds` and `restDays`.
- `src/domain/livestock-checks.ts` (new): the checks in Approach step 3.
- `src/domain/vocabulary.ts`: `grazingTerms`.
- `src/sim/simulate.ts`: the `herds` option and exposure events.
- `src/adapters/sites/load-site.ts`: shape checks for `paddocks`, `herds`, and `fenced`, and `animalId` → `unitId`.
- `src/adapters/cli/sim.ts`, `src/adapters/cli/view.ts`, `scripts/verify-sites.ts`: call `placeHerds` and the livestock checks, and pass herds to `simulate`. The sim CLI also prints the `Livestock` section.
- `src/sim/render.ts`: `renderLivestock`.
- `test/fixtures/livestock.site.ts` (new); `test/domain/site.test.ts`, `test/sim.test.ts`, `test/adapters/load-site.test.ts`, `test/adapters/cli.test.ts`: the new tests.
- Docs: `learn/08` (a new "Livestock" section with its limits, the new design checks, and updated "What it ignores"), `learn/10` (the sim paragraph, and one line in "Why there are no stocking rates"), `playbooks/04` (one line: record each herd in `site.ts` and re-run the sim), `sites/README.md` (paddocks, herds, `fenced`).
- If Q1 = yes: `src/sim/scene.ts`, `src/adapters/view/viewer.js`, `test/sim/scene.test.ts`, `test/adapters/view.test.ts`.

## Steps
1. Types and `vocabulary.ts`. Run `npm run check`; tsc lists every caller.
2. `placeHerds`, `restDays`, and `livestock-checks.ts`, with domain tests.
3. Load-site shape checks, with tests (malformed herd rejected; `fenced` passes through).
4. Sim exposure events, with tests on the fixture.
5. CLI `Livestock` section and `verify-sites` wiring, with a CLI test on the fixture.
6. (Q1) Paddock outlines in the 3D view.
7. Docs.
8. `npm run verify`, `git diff --exit-code test/golden.test.ts.snapshot`, then the `verify` agent. Mark `Status: done` and commit.

## Done when
- [ ] `npm run verify` passes, and `git diff --exit-code test/golden.test.ts.snapshot` is clean. The golden test passes without `--test-update-snapshots`.
- [ ] `npm run sim -- test/fixtures/livestock.site.ts` prints a `Livestock` section with rest days, and events like `Cattle can reach Black locust ...` in year 6, not before.
- [ ] Tests cover:
  - every new check: an unknown or non-livestock animal, an unknown paddock, a paddock out of bounds, continuous grazing, over 7 days per paddock, and rest under 7 days;
  - `restDays`;
  - the sim: no events before `fromYear` or after `toYear`; no event for fenced plantings, dead plantings, or plantings outside every paddock; a late planting fires in its `plantedYear`; and the same input gives the same events twice;
  - load-site rejecting a malformed herd.
- [ ] `test/domain/dependencies.test.ts` passes: the sim still imports only `domain/` and `sim/`.
- [ ] No input or output field is a head count, animal unit, or stocking rate. Inspect `Herd`, `HerdPlacement`, `SimulationOptions`, and the `Livestock` section.
- [ ] Every number in the new code (7-day grazing period, 7-day recovery) has a source comment that matches learn/08.
- [ ] Docs updated: learn/08, learn/10, playbooks/04, sites/README.
- [ ] `verify` agent: PASS.

## Checks
`npm run check` while building. At the end: `npm run verify`, `git diff --exit-code test/golden.test.ts.snapshot`, and `npm run sim -- test/fixtures/livestock.site.ts`. There's no linter.

## Out of scope
- **Fungi in the sim** (log yards and their shade). A later plan, as learn/08 already says.
- **Stocking rates, head counts, animal units, forage supply or demand, and carrying capacity.** See learn/10. The model has no forage to divide.
- **Effects on growth:** browse or trampling damage, death from browse, manure, nitrogen from animals, rooting, and compaction. Each needs a rate no source gives for this setting.
- **Per-animal grazing periods** (cattle within 3 days, hogs 1 day or less, from playbook 04). They'd need a new `Animal` field. Later.
- **"Ready when" signs** (leaders above reach). No source gives a reach height for hardwoods (playbook 04).
- Seasons within a year (hogs only when fruit is down), herds sharing a paddock (leader–follower), and paddock shapes other than rectangles. Keyline layout and terrain.
- Changes to the ASCII map, the summary table, or `PlantState`, which would break the golden snapshot.
- A new example site under `sites/`. One can come with Keagan's real farm layout.
- Goats and horses.
- Not touched: `.gitignore`, `plans/012`, `.env`.

## Open questions
1. **Paddocks in the 3D view (`npm run view`)?**
   - Precedent: plan 008 made the view add no math, only draw sim output.
   - Recommendation: yes, flat outlines that highlight in years a herd is in. That's a small change, and farm sites are reviewed in the view (commit 3f56a4b).
   - Options:
     - Outlines now: adds scene types and viewer code.
     - Later: the view shows no animals until then.
2. **Head counts?**
   - Precedent: extension sources size herds from forage (Tuskegee p. 65; NRCS animal units). learn/10 refuses stocking rates.
   - Recommendation: none. Nothing in this slice would use a count.
   - Options:
     - None.
     - An optional count, printed as stock density (head per acre, Hamilton's term) with no recommended value. Easy, but it invites the numbers learn/10 avoids.
3. **Toxic or browse exposure: warning or effect?**
   - Precedent: the sim reports first harvest as timing only, not amounts (plan 005).
   - Recommendation: events only. Any growth or death penalty would be an invented rate.
   - Options:
     - Events only.
     - A growth penalty marked as a rough guess. It teaches more vividly, but it's unsourced.
4. **How to fence:**
   - Precedent: plantings carry per-plant flags today (`sex`, `plantedYear`).
   - Recommendation: `fenced: true` per planting. It's one boolean, and site files can set it in a loop over a comfrey strip.
   - Options:
     - Per planting.
     - Exclusion rectangles inside paddocks. These match a real strip fence and draw well in the view, but they're one more shape type.

## Decisions and changes
Keagan approved the plan and every recommendation ("go", 2026-12-04):
1. **Paddocks in the 3D view:** yes. Flat outlines, lit in the years a herd is in.
2. **Head counts:** none in this slice.
3. **Exposure:** events only, no growth penalty.
4. **Fencing:** `fenced: true` per planting.
