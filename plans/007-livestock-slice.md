# 007: Livestock slice: chickens, sheep, and hogs in the catalog

**Status:** done
**Size:** large (changes `Animal`, `RelationshipKind`, and `PatternReport` in `src/domain/`). Two parts, one commit each: 007a (types, no new data) and 007b (data and docs).
**Stops:** 1 plan approval; 2 data review before the 007b commit.

## Goal
VISION.md: "Raise chickens, hogs, and sheep" and "Nothing is wasted. What isn't harvested feeds ... livestock." Add chicken, sheep, and hog as catalog units, linked to the 20 plants by sourced relationships: what they eat or clean up, what poisons them, and where they fit. `npm run catalog -- show chicken` and `list` work. The sim is unchanged.

## Out of scope
- **The sim.** Sites can't place animals: `placePlantings` already rejects an animal id as "not a plant". No grazing, manure, or rooting mechanic.
- **A site check** such as "sheep and a toxic plant in one paddock". Sites have no paddocks or animal locations, so there's nothing to check. It waits for a plan that adds paddocks.
- **Numbers:** stocking rates (head or animal units per acre), forage yield, rations, weight gain, toxic doses. VISION.md rules out yield targets and people-fed-per-acre numbers, and says "observe, don't measure". A stocking rate is the livestock version of a yield target: it depends on forage measured on one site in one season. Notes give observe-and-move guidance only.
- GloBI import, cattle, goats, pest units (codling moth etc.), new traits, GBIF keys.
- Renaming the `juglone` kind to GloBI's `allelopathOf` (RO_0002555), found while planning. A follow-up.
- Links without a source that loads (see "Left out").

## Findings (planning, 2026-12-02)
- **`Unit` already has an `Animal` variant** (`kind: "animal"`, `group: insect | bird | mammal | other`), used by zebra swallowtail, deer, and parasitoid wasps. What's missing is a way to tell livestock from wildlife. Without one, `checkPattern`'s `supports` would print chickens and hogs under "Wildlife supported".
- **GloBI has no toxicity interaction.** Its `interactionTypes` list (api.globalbioticinteractions.org, checked today) has `eats` (RO_0002470), `visits`, `kills`, `allelopathOf`, and others, but nothing for "poisonous to".
- **Existing cautions.** White clover already cites Purdue for bloat in sheep. Black walnut cites horses and dogs only. Plum and elderberry name people and pets, not sheep.
- **Black walnut:** no source found that it harms sheep, hogs, or chickens. The documented livestock risk is horses (shavings). So there is no walnut harm edge.
- **No UT or TSU source** was found for any of the seven links below. They come from Purdue, Cornell, Oregon State, Michigan State, Feedipedia, UMCA, and USDA NAC.
- Names checked against the GBIF backbone (accepted, exact): *Gallus gallus domesticus*, *Ovis aries*, *Sus scrofa domesticus*. No keys are stored.
- Rules don't fire on animals: `juglone-*` needs plant traits, and `nitrogen-support` needs `isPlant(b)`.

## Type changes
```ts
// src/domain/unit.ts
export interface Animal extends UnitBase {
  kind: "animal";
  group: "insect" | "bird" | "mammal" | "other";
  /** Raised on the farm (USDA NAC's "livestock", which counts chickens). false = wildlife. */
  livestock: boolean;
}
export function isLivestock(u: Unit): u is Animal;

// src/domain/relationship.ts
export const LOCAL_KINDS = ["juglone", "nitrogen", "mulches", "decoys", "toxic-to", "controls-pests-of"] as const;

// src/domain/checks.ts
export interface PatternReport {
  // ...unchanged...
  /** Wildlife only: livestock is no longer counted here. */
  supports: Unit[];
  /** Edges between a member and an outside livestock unit (forage, cleanup, toxicity). */
  livestock: Relationship[];
}
```
`vocabulary.ts`:
- `toxic-to`: local, plant → animal, sourceTerm "poisonous to (livestock poisonous-plant lists: Purdue, Cornell)".
- `controls-pests-of`: local, animal → plant, sourceTerm "biological pest control".
- `eats`: meaning gains "and livestock forage".
- New `animalFieldTerms: Record<"group" | "livestock", Term>`. `livestock` maps to `usda-nac` ("Potential livestock choices include: cattle, sheep, goats, horses, turkeys, chickens", NAC silvopasture page).
- No new Edible Forest Gardens terms. EFG's animal vocabulary couldn't be checked online, and the existing plant functions don't apply.

## Data (007b): data, not rules
Every animal–plant link is a **recorded relationship**: each pair needs its own citation, three animals don't justify a rule, and a rule would need new structured plant fields. `toxic-to` edges also stay in prose in the plant's `cautions` (CLAUDE.md), and a test keeps the two in step. Before writing any link, the builder re-fetches its source and drops the link if the page doesn't load or doesn't say this.

| # | Edge | Effect | Source (evidence) | What the source says |
|---|---|---|---|---|
| 1 | sheep `eats` white-clover | helps | Cornell Small Farms, "Pasture Bloat in Sheep" (Kintzel, 2010) (practitioner) | sheep pasture with 30%+ legumes; graze full, enter in the evening |
| 2 | white-clover `toxic-to` sheep | harms | Purdue SIPAC Toxic Plants: White Clover (extension) | bloat in cattle, sheep, goats; worst wet, pre-bud to bloom |
| 3 | american-plum `toxic-to` sheep | harms | Cornell Weed ID, "Poisonous trees of pasture" (extension) | *Prunus* incl. plums; cattle, sheep, goats; wilted leaves worst |
| 4 | elderberry `toxic-to` sheep | harms | same Cornell page | *Sambucus canadensis*; cattle and sheep; new growth and wilted plants |
| 5 | chicken `controls-pests-of` apple | helps | Oregon State EM 9320 (Miller, Witmer, Brewer 2021) (extension) | chickens eat codling moth and apple maggot larvae that drop from fruit; not a complete control |
| 6 | hog `eats` apple | helps | Buehrer & Grieshop 2014, *Organic Agriculture* 4(3):223–232, doi:10.1007/s13165-014-0076-0 (research) | hogs ate all leftover fruit after harvest; more bare ground. The plum curculio drop was in cherries, so don't claim it for apple |
| 7 | hog `eats` jerusalem-artichoke | helps | Feedipedia (INRAE, CIRAD, AFZ, FAO), Jerusalem artichoke (research) | pigs dig and eat the tubers; limit rooting time; not in rain |

**Units** (`livestock: true`, `native: false`, `externalIds: {}`). Each note or caution cites its source:
- `chicken`, *Gallus gallus domesticus*, bird. Note: NAC lists chickens for silvopasture; EM 9320 runs them under apples. Caution: predators took many hens in the EM 9320 trial, so shut them in at night.
- `sheep`, *Ovis aries*, mammal. Notes: UMCA AF1001 lists sheep and nut trees such as black walnut for silvopasture, and says to keep livestock off young trees (or fence them out with electric fence) until the trees are established. Cautions: clover bloat, wilted plum leaves, elderberry.
- `hog`, *Sus scrofa domesticus*, mammal. Notes: post-harvest cleanup (Buehrer & Grieshop); rooting bares the ground; keep them off young trees (UMCA). Caution: escaped hogs add to Tennessee's feral swine problem (TWRA's Wild Hog page returned 403 today; it goes in only if confirmed at stop 2).

**Plant cautions:** `american-plum` and `elderberry` add the sheep toxicity with the Cornell citation. White clover is already done.

**Pattern** `walnut-silvopasture` (kind `silvopasture`): black-walnut, white-clover, sheep. Its description cites UMCA and NAC, and says the check flags clover bloat on purpose, as `under-black-walnut` flags apple.

**Sources** (each with an https URL) are added to `relationships.ts` and to a new "Livestock" section in `resources/fauna.md`: Purdue SIPAC, Cornell Weed ID, Cornell Small Farms, OSU EM 9320, Buehrer & Grieshop (DOI), and Feedipedia. UMCA and NAC are cited in notes and are already in `resources/organizations.md`.

**Left out (no source that loads):** comfrey and hogs or chickens (Feedipedia: palatable to pigs and poultry, toxic to cattle and horses; the Oregon State PA sheets returned 404). Black walnut and any of the three. Chickens eating dropped fruit or clover. Hogs and chestnuts or persimmons. Livestock toxicity for apple. Mulberry as fodder.

## Steps
### 007a: types, no new data
1. Types first (above). Let `tsc` list the call sites: the three existing animals get `livestock: false`, and so does the `animal()` fixture default.
2. `validateCatalog`: `toxic-to` must go from a plant to an animal, and `controls-pests-of` from an animal to a plant. Add a test for each.
3. `checkPattern`: `supports` skips livestock, and `livestock` collects outside edges that touch a livestock unit. Test in `checks.test.ts` with fixture livestock: a helping livestock edge isn't in `supports` but is in `livestock`.
4. CLI: `describe` prints `animal, bird, livestock`. `check` prints a "Livestock links" block after "Wildlife supported" (or "none recorded").
5. Docs: `learn/09` covers the `livestock` field, the two new kinds, and the pattern report change.
6. `npm run verify`, then commit 007a.

### 007b: data and docs
7. Re-fetch every source. Write only what it confirms.
8. Add the units, sources, edges, plant cautions, and pattern (the Data section above).
9. Tests, in `ts-catalog.test.ts` unless noted:
   - chicken, sheep, and hog are livestock animals.
   - Every `toxic-to` edge's plant has a caution that names the animal.
   - Every livestock edge cites a recorded source.
   - `walnut-silvopasture` has exactly one conflict (clover → sheep), plus an ok nitrogen-fixer and groundcover.
   - `native-persimmon-guild` `supports` is still `["parasitoid-wasps"]`, and its `livestock` holds elderberry → sheep.
   - The pattern list now has five entries.
   - `cli.test.ts`: `catalog show chicken` exits 0 and prints `controls-pests-of`.
10. Docs:
    - New `learn/10-livestock.md`: plain language, Middle TN examples (apple drops Aug–Oct, sunchokes dug Nov–Mar, a walnut–clover sheep pasture, wilted plum leaves after a storm, elderberry on a creek edge in a paddock). It says what's sourced, what isn't, and why there are no stocking rates.
    - `learn/README.md`: add page 10.
    - `learn/09`: one line pointing to it.
11. **STOP 2: data review.** Show the output of `catalog show chicken`, `show sheep`, `show hog`, and `check walnut-silvopasture`, plus a table of each source as fetched, with any links dropped or changed against this plan. Wait for "go".
12. `npm run verify`, then the `verify` agent. Mark this plan `Status: done` and commit 007b.

## Golden snapshot
It stays byte-identical. The golden runs `tsCatalogSource` on the example site, and the sim reads only placed plants. No plant field the sim or the site checks read changes (`heightFt`, `spreadFt`, `growth`, `pollination`, `zones`, `traits`). New units are animals, which no rule pairs with plants. Check: the golden test passes without `--test-update-snapshots`, and `git diff --exit-code test/golden.test.ts.snapshot` is empty after each part.

## Done when
- [x] `npm run verify` passes after 007a and after 007b.
- [x] Golden unchanged (above).
- [x] Tests added for: the two direction checks, livestock vs `supports`, the 007b data tests (step 9), and `show chicken`.
- [x] `npm run catalog -- list` shows chicken, sheep, and hog, and `show <id>` prints their edges.
- [x] Every livestock edge, note, and caution cites a source that loaded during the build. Anything that didn't is left out and listed at stop 2.
- [x] Docs updated: `vocabulary.ts`, `learn/09`, `learn/10-livestock.md`, `learn/README.md`, `resources/fauna.md`.
- [x] `verify` agent: PASS.

Checks: `npm run check` while building, and `npm run verify` at the end of each part. There is no linter.

## Open questions for review
1. **How to mark livestock.**
   - *Precedent:* USDA NAC and extension sources say "livestock" vs wildlife. GBIF and ITIS treat domestic forms as taxa, not as a role.
   - *Recommendation:* (a). One required field, and `tsc` finds the three existing animals.
   - *Options:* (a) `livestock: boolean` on `Animal`; (b) a `livestock` trait (traits are plant functions today); (c) a new `Unit` kind (duplicates `Animal`); (d) infer it from `native: false` (wrong for future native livestock, such as turkeys).
2. **Toxicity: data or rule?**
   - *Precedent:* Purdue, Cornell, and Texas A&M list plant → affected species, which is a per-pair edge. GloBI has no toxicity term.
   - *Recommendation:* (a). Each pair needs its own citation, and a rule needs structured plant fields that don't exist yet.
   - *Options:* (a) recorded edges, new local kind `toxic-to`, with prose kept in cautions and a test linking the two; (b) `eats` with `harms` (GloBI-compatible, but then forage and poisoning share one key); (c) a `toxicTo` plant field plus a rule.
3. **Chickens' pest-control link.**
   - *Precedent:* GloBI would record "chicken eats codling moth larvae". The catalog has no pest units.
   - *Recommendation:* (a). One edge, and it links to a plant now.
   - *Options:* (a) local kind `controls-pests-of`, chicken → apple; (b) add pest units with GloBI `eats` (more data, and the link to the plant is two hops); (c) a note only, no edge.
4. **A silvopasture pattern.**
   - *Precedent:* `silvopasture` is a NAC pattern kind with no pattern yet. UMCA pairs nut trees and sheep.
   - *Recommendation:* (a). It's the repo's existing way to say "these fit together".
   - *Options:* (a) add `walnut-silvopasture` (walnut, white clover, sheep), whose check flags bloat; (b) no pattern, design fit in notes only.
5. **Pattern report.**
   - *Precedent:* "Wildlife supported" today means wild animals.
   - *Recommendation:* (a). It keeps "nothing is wasted" visible and shows toxic risks, such as elderberry for sheep.
   - *Options:* (a) a separate `livestock` edge list with its own CLI block; (b) only exclude livestock from `supports`; (c) leave it, so chickens and hogs print as wildlife.

## Decisions and changes
- **2026-12-02: approved.** The user replied "go" to the planner's five picks:
  1. `livestock: boolean` on `Animal`.
  2. `toxic-to` edges, with the fact mirrored in the plant cautions and a sync test.
  3. One chicken `controls-pests-of` edge to apple.
  4. Add `walnut-silvopasture`, which flags clover bloat on purpose.
  5. A separate `livestock` edge list in `PatternReport`.
- **Build notes (2026-12-02), for review at stop 2:**
  - Link 1: Kintzel prefers 50–70% legumes, not 30%+. The edge says 50–70%.
  - Link 6: the DOI and Springer pages need a login or a bot check and didn't load. The source URL is The Pig Site's summary of the paper (it loaded), and the DOI is in the title and in `resources/fauna.md`.
  - Chicken caution: EM 9320 doesn't say to shut hens in at night. The caution cites the predation finding and the coop's "shelter from weather and predators" instead.
  - Hog feral-swine caution left out: TWRA's wild hog page returned 403 again (three URL variants).
  - `PatternReport.livestock` lists only edges whose non-member end is livestock, as specified. A livestock member's toxic outside plants show up as outside threats instead.
- **2026-12-02: stop 2 review, the user said "fix it":**
  1. Link 6 stays. The source entry cites the paper (doi:10.1007/s13165-014-0076-0) and names The Pig Site's summary as the page read. The edge now claims fruit cleanup only.
  2. `learn/10`: dropped the "a branch broken in a storm wilts too" inference. The creek-edge line now points to elderberry's own creek-edge note.
  3. Outside-threat findings name both ends, like conflicts: "American plum → Sheep (toxic-to): ...". `PatternContext` gains `neighbors` (the outside units at the far end of `outside` edges) so the check can name them. This also changes the existing deer → apple line (disease-resistant-apple-guild, under-black-walnut) and the walnut → apple juglone line (disease-resistant-apple-guild).
- Verify agent: PASS on 2026-12-02. Its sourcing findings were fixed before commit: "Michigan" dropped (The Pig Site summary says "northeastern USA"); the learn/10 walnut–sheep line now matches AF1001's wording, and the AF1001 PDF URL (p. 5, re-checked) is in resources/fauna.md; the feral-swine aside no longer states the problem as fact.
