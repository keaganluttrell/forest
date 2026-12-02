# 003: Cleanup pass (data, sim bugs, docs drift)

**Status:** done
**Size:** large

## Goal
Fix the 22 confirmed review findings in groups A (data and rules), B (sim bugs and tests) and C (docs drift). Afterwards the two plant catalogs agree on the facts they share, and a test keeps them that way. The sim's partner and death reporting are correct and its core mechanics are tested. The docs send readers to the right catalog.

## Out of scope
- **Plan 004: merge the old sim model into `domain/`.** It ports the 20 plants into `units.ts`, moves `Site` onto `UnitId`, re-expresses the sim checks as domain checks, turns `guilds.ts` into Patterns, moves the lookup logic out of `plants.ts`, and deletes `src/catalog/` and `src/types.ts`. It also **deletes the temporary drift test** added here.
- Tracked follow-ups: yarrow `deer-resistant` vs USDA "Palatable Browse: Medium"; USDA vs local heights; the USDA shade-label email; the GloBI importer; a false indigo toxicity caution (plan 002 follow-up, needs a sourced fact).
- The 6 rejected findings: a composition root for catalog sources; a dependency test that bars new layers from importing the old model; a shared `isRecord` guards module; `isSite` checking every field; requiring a snapshot entry for every unit; renaming the sim's `WOODY` set and `pct` helpers.
- New sim features: no new pollination kinds, no partial lone-tree yield, no new fields in `src/types.ts`.
- Renaming `hasFunction` in `src/domain/checks.ts`. The skeptic refuted the rename: these are Edible Forest Gardens *functions*.
- README Quick start (`usda:fetch`), and `learn/02`'s pointer to the `Layer` type in `src/types.ts`. Plan 004 moves `Layer`.

## Type changes
None in `src/types.ts` or the domain types. Two function changes:
- `src/domain/unit.ts`: new `export function isFood(p: Product): boolean`.
- `src/sim/simulate.ts`: `hasPollinationPartner(site, index, counts?: (j: number) => boolean)`. The filter is optional, and leaving it out keeps today's behavior.

## Sources checked (2026-12-01)
- **Yarrow and juglone:** listed *tolerant* as "Yarrow (*Achillea* spp.)" by [Penn State Extension](https://extension.psu.edu/landscaping-and-gardening-around-walnuts-and-other-juglone-producing-plants) and the [Morton Arboretum](https://mortonarb.org/?p=87881). Both say their lists are observational, and both list at genus level. [UW–Madison Extension](https://hort.extension.wisc.edu/articles/black-walnut-toxicity/) doesn't list it.
- **False indigo (*Amorpha fruticosa*) and juglone:** on none of the three lists, so **unknown**. Morton lists *Baptisia*, also sold as "false indigo", as sensitive. That is a different genus, so it isn't evidence for *Amorpha*.
- **'Illinois Everbearing':** NC State Extension files it as [*Morus alba × rubra*](https://plants.ces.ncsu.edu/plants/morus-alba-x-rubra-illinois-everbearing/).
- **Muscadine:** 'Carlos', 'Noble' and 'Triumph' are self-fertile, and female cultivars need a self-fertile pollinizer nearby ([UF/IFAS HS1534](https://ask.ifas.ufl.edu/publication/HS1534), [NC State](https://grapes.ces.ncsu.edu/popular-muscadine-cultivars-in-north-carolina)).

## Steps
Run `npm run verify` after each step. Each step leaves it green.

**1. Data fixes (A).** Files: `src/catalog/plants.ts`, `src/adapters/ts-catalog/units.ts`.
- Cautions: `units.ts` is canonical. For the 6 shared plants, `plants.ts` must hold every `units.ts` caution word for word. Add yarrow's ASPCA caution, walnut's horse caution, and apple's seed caution. Swap in the `units.ts` wording for the near-duplicates (persimmon, both pawpaw cautions, false indigo). Keep the extra cautions that only `plants.ts` has (apple rust, "Juglone-sensitive."). For walnut's juglone line, see open question 1.
- Black walnut: `pollination: { kind: "self" }`, to match `units.ts`, which has no `needs-partner` trait. Add a note: "A lone tree sets some nuts; a second tree nearby improves the crop. The sim models it as self-fertile."
- Red mulberry note: drop the 'Illinois Everbearing' recommendation. Say instead to buy a known female or fruiting *M. rubra*, and that 'Illinois Everbearing' is an *M. alba × M. rubra* hybrid, so it carries white mulberry genes.
- Muscadine: `pollination: { kind: "self" }`. Reword the note: female-only cultivars need a self-fertile one ('Carlos', 'Noble', 'Triumph') within about 50 ft, and the sim treats every vine as self-fertile.
- `units.ts` yarrow: add `juglone-tolerant` and a note citing Penn State Extension and the Morton Arboretum (genus-level, observational). See open question 2.
- `units.ts` false indigo: add the note "Juglone tolerance unknown: not on the Penn State, Morton Arboretum, or UW–Madison lists."
- `units.ts` header comment (lines 1–5): usdaSymbol is filled by the `usda-plants` adapter, and GBIF keys come later.

**2. Catalog tests (A).** Files: `test/domain/ts-catalog.test.ts`, new `test/catalog-drift.test.ts`.
- ts-catalog: every plant has `makes-juglone`, `juglone-sensitive` or `juglone-tolerant`, or a note matching `/juglone tolerance unknown/i`.
- Drift test (temporary; its header says plan 004 deletes it). It uses an explicit alias map with the 6 shared ids: `apple → apple-disease-resistant`, the rest unchanged. For each pair it asserts equal values for:
  - `scientificName`, `native`, `layer` and `zones`;
  - `heightFt` vs `matureHeightFt`;
  - `makes-juglone` vs `producesJuglone`, and `juglone-sensitive` vs `jugloneSensitive`;
  - `needs-partner` vs `pollination.kind !== "self"`;
  - every `units.ts` caution present word for word in the `plants.ts` entry.

  It also asserts that no other `units.ts` plant shares a `scientificName` with `plants.ts`, so a new overlap can't slip past the map. `commonName` is **not** compared: apple's "semi-dwarf" name matches its sim spread.

**3. Summary deaths and the `!` assertions (B).** Files: `src/sim/render.ts`, `test/sim.test.ts`.
- `renderSummary`: count plants that were alive at the previous summary row and are dead at this row. For the first row, count plants that are dead at that row. This replaces the `"died"` string match.
- Lines 29 and 42: replace `symbols.get(p.plantId)!` with `?? "?"`.
- Test: a blackberry directly under a Chinese chestnut dies in year 4 (probed). `renderSummary(site, snaps, [0, 10])` shows `1 died` on the year-10 row. With the example site, `npm run sim` now shows `3 died` at year 15 and `1 died` at year 20.

**4. Partner recomputed each year (B).** Files: `src/sim/simulate.ts`, `test/sim.test.ts`.
- In the yearly loop, after step 1 (presence): `s.hasPartner = hasPollinationPartner(site, s.index, (j) => states[j]!.present)`. The `!` is allowed: it indexes an array in bounds by construction. `initialState` stops computing it. `checks.ts` keeps calling it without the filter, so design checks still judge the whole plan.
- Tests: a lone pawpaw with a partner planted in year 25 has `hasPartner === false` at year 10 (today it's `true`, with yield 0.74). A partner that dies in deep shade stops counting from the next year.

**5. Message and small code fixes (B).** Files: `src/sim/checks.ts`, `src/cli.ts`, `src/adapters/usda-plants/fetch.ts`, `src/domain/unit.ts`, `src/adapters/cli/catalog.ts`, tests.
- checks.ts:45–49: drop the article ("has no pollination partner", "has no plant of the other sex"). For a planting with `sex: "male"` of a dioecious plant, say that it has no female within range to pollinate, and leave out "Expect little fruit". Tests assert both messages.
- cli.ts:44: `if (site.plantings.some((p) => !findPlant(p.plantId))) process.exit(1);`
- fetch.ts:26–28: drop `export` from `CHECKLIST_URL` and `API_BASE`.
- unit.ts: add `isFood` (`what !== "mulch"`). `producesFood` uses it, and catalog.ts:95 uses `u.produces.filter(isFood)`. Keep the name `hasFunction`.

**6. Mechanic tests (B).** File: `test/sim.test.ts`. Probed values are in parentheses.
- North shadow: elderberries at y=30 and y=70, 20 ft from a persimmon at y=50, beyond its 12.5 ft crown radius. At year 15 the north one has light < 1 (0.30) and the south one has light === 1.
- Deep-shade death: the blackberry from step 3 has `alive === false` from year 4, and an event "died after 5 years".
- Nitrogen: at year 0, a non-fixer within crown radius + 5 ft of a false indigo has growth 1.1, and one beyond it has 1.0. Put the receivers south of the false indigo so they get no shade. Don't use clover as a receiver: it is a fixer too.
- plantedYear: a `plantedYear: 3` planting has `present === false` at year 2 and `true` at year 3.
- Crowding: two elderberries 1 ft apart give a `will overlap` warning (84%).
- Out of bounds: a planting at x = −1 gives an `outside the site` error.

**7. Docs (C).** Files:
- `learn/README.md:23`: point at `units.ts` and learn/09 "Adding to the catalog". Add that to simulate the plant, it must also go in `src/catalog/plants.ts` until plan 004.
- `CLAUDE.md`:
  - :5 and :17: name both catalogs (`src/catalog/plants.ts` feeds the sim; `src/adapters/ts-catalog/` is the domain catalog).
  - :30 and :38: "types first" and "large" cover `src/domain/*.ts` types (and `src/types.ts` for the old sim).
  - Leave :15 "later importers" as is: it is still true for GloBI.
- `plans/TEMPLATE.md:13`: "The changes to `src/domain/` types (or `src/types.ts` for the old sim), as TypeScript, or none."
- `README.md` layout: add `usda-plants` to the adapters line, add a `data/usda-plants/snapshot.json` line, and mark `catalog/plants.ts` as the sim's catalog.
- `journal/README.md:5` and `resources/flora.md:3`: point at `units.ts`. Growth numbers still live in `src/catalog/plants.ts`.
- `learn/08-modeling.md`:
  - Nitrogen reach (crown radius + 5 ft).
  - The partner rule: same group, within `maxDistanceFt`, the other sex for dioecious plants. It is re-checked every year against plants that are present. A partner that dies counts through the year it dies.
  - `plantedYear`, and the 10% starting yield.
  - A new "Design checks" section listing each check:
    - unknown id: an error, and `npm run sim` stops;
    - zone: a warning;
    - out of bounds: an error;
    - pollination: a warning, judged on the full plan;
    - juglone: an error within the walnut's mature spread;
    - crowding: same woody layer (canopy, sub-canopy, shrub; vines excluded), more than 30% overlap at maturity.
  - Under limits: checks use mature sizes and the full plan, not a given year.
- `learn/03-guilds.md`: move `[false indigo]` to the south row of the diagram so it matches line 28. See open question 3.
- `src/ports/catalog-source.ts:3–4`: ts-catalog today; `usda-plants` wraps another source to enrich it; GloBI later.

**8. Verify and commit.** Run `npm run verify` and the `verify` agent. Make one commit and mark this plan `Status: done`.

## Done when
- [ ] `npm run verify` passes.
- [ ] Tests added for:
  - [ ] the juglone status of every ts-catalog plant
  - [ ] catalog drift
  - [ ] summary deaths between sampled years
  - [ ] late and dead partners
  - [ ] both pollination messages
  - [ ] north shadow beyond the crown
  - [ ] deep-shade death
  - [ ] nitrogen bonus and its reach
  - [ ] plantedYear
  - [ ] crowding
  - [ ] out of bounds
- [ ] `grep -n 'get(p.plantId)!' src/sim/render.ts` and `grep -n 'includes("unknown plant")' src/cli.ts` find nothing.
- [ ] `grep -n '^export const' src/adapters/usda-plants/fetch.ts` finds nothing.
- [ ] `grep -n 'mulch' src/adapters/cli/catalog.ts` finds nothing.
- [ ] `npm run sim` summary shows `3 died` at year 15 and `1 died` at year 20.
- [ ] `npm run sim` prints no "has no a".
- [ ] `plants.ts` contains no recommendation of 'Illinois Everbearing'.
- [ ] Docs updated:
  - [ ] learn/README, learn/03, learn/08
  - [ ] CLAUDE.md, plans/TEMPLATE.md, README.md
  - [ ] journal/README, resources/flora
  - [ ] the comments in catalog-source.ts and units.ts
- [ ] `verify` agent: PASS.

## Open questions for review
1. **Walnut's juglone caution wording.** The drift test needs every `units.ts` caution word for word in `plants.ts`. Walnut's `units.ts` line is "Juglone harms many garden plants (see the juglone rule)."; `plants.ts` has a longer one.
   - *Precedent:* one canonical copy, synced until the merge.
   - *Recommendation:* replace the `units.ts` line with the longer `plants.ts` sentence. It is more useful in `npm run catalog -- show`, and no test or doc quotes the short one.
   - *Options:*
     - (b) Put both lines in `plants.ts`: redundant.
     - (c) The drift test compares only non-juglone cautions: an exception to remember.
2. **Yarrow: tolerant, or unknown?** Two extension-grade sources list *Achillea* spp. as tolerant. Both lists are observational and genus-level, and UW–Madison omits it.
   - *Precedent:* all juglone lists are observational (each says so), and the catalog already marks pawpaw and persimmon tolerant on the same kind of evidence.
   - *Recommendation:* `juglone-tolerant`, with the citation in its note.
   - *Options:* an "unknown" note like false indigo's. It is safer, but understates the evidence.
3. **learn/03 note on the runnable guild.** A verified finding: the persimmon guild on the page (from `guilds.ts`) has different members from `npm run catalog -- check native-persimmon-guild`. It is not in the approved scope.
   - *Recommendation:* add one sentence naming the runnable pattern and how it differs, since learn/03 is being edited anyway.
   - *Options:* leave it to plan 004, which replaces `guilds.ts` with patterns.

## Decisions and changes
- 2026-12-01: the user approved groups A, B and C, including the CLAUDE.md edits in step 7. Group D is plan 004.
- 2026-12-01: the user approved this plan and took the recommended option on all three open questions:
  1. Walnut's juglone caution: the longer `plants.ts` sentence goes in both catalogs and replaces the short `units.ts` line.
  2. Yarrow gets `juglone-tolerant`, citing Penn State Extension and the Morton Arboretum in its note.
  3. learn/03 gets the one-sentence note on the runnable guild now.
- Walnut and muscadine become `kind: "self"` with notes rather than getting a new pollination kind. That fixes the data without adding a sim feature. The cost: a lone walnut gets full yield in the sim, where in reality it sets "some" nuts. The note says so.
- Duplicates merged:
  - toxicity cautions (three findings) → step 1;
  - drift test (two findings) → step 2;
  - `!` on Map.get (two findings) → step 3;
  - partner bug and the learn/08 gaps → steps 4 and 7;
  - README layout (two findings) → step 7.
