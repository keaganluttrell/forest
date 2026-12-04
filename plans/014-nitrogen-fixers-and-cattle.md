# 014: Nitrogen-fixers across layers, and cattle as livestock

**Status:** done
**Size:** large. No `src/domain/` type changes, but it imports USDA data, adds 7 units, and touches many files. Two parts, one commit each: 014a (cattle) and 014b (fixers).
**Stops:** 1 plan approval (this also approves `npm run usda:fetch` for 6 plants: USDA PLANTS, public domain); 2 data review before the 014b commit.

## Goal
- **Fixers.** Today the catalog has two nitrogen-fixers, false indigo (a shrub) and white clover. Add native fixers at the tree, shrub, herbaceous and vine/root layers, so a Middle TN guild can get nitrogen from more than one layer.
- **Cattle.** Playbook 04 brings in cattle, but the catalog has no cattle unit. So the cattle facts sit in plant cautions as "cattle aren't in the catalog". Add a `cattle` unit and turn those facts into sourced `toxic-to` edges.

## Out of scope
- **The sim.** Sites still can't place animals, and there's no grazing mechanic. That comes in a later plan.
- **Fungi.** That's plan 015.
- **Stocking rates and forage yields.** See learn/10, "Why there are no stocking rates".
- Any new pattern, such as a cattle silvopasture. `walnut-silvopasture` keeps sheep.
- Goats and horses. Their facts stay in cautions.
- **Honey locust as a pod tree for cattle.** It fixes no nitrogen (see the table), so it doesn't belong in this plan. It could be a follow-up.
- Red clover and native lespedezas. See "Considered, not added".
- A reverse sync test (every caution that names cattle has an edge). Cautions also name cattle when a source *disputes* toxicity.

## Findings (planning, 2026-12-03)
- **How the catalog derives nitrogen edges.**
  - The `nitrogen-fixer` trait drives the rule. The rule `nitrogen-support` (`src/domain/rules.ts`) adds an edge: fixer `nitrogen` → `helps` any woody plant (canopy, sub-canopy or shrub) that produces food and isn't a fixer itself.
  - USDA's "Nitrogen Fixation" imports into `nitrogenFixation`. `validateCatalog` fails if a USDA rating above `none` disagrees with the trait, or if a `none` rating comes with the trait.
  - A symbol-only plant has no USDA rating, so its trait rests on other sources.
  - The sim's 10% boost uses the same rule (learn/08).
  - The new woody fixers produce no food, so they are helpers only. Groundnut is a vine, so it's never helped.
- **USDA ratings fetched 2026-12-03** (PlantProfile and PlantCharacteristics, the endpoints `usda:fetch` uses):
  - black locust (ROPS) Medium
  - New Jersey tea (CEAM) Low
  - hazel alder (ALSE2) Medium
  - groundnut (APAM) Medium
  - partridge pea (CHFA2) Medium
  - Siberian peashrub (CAAR18) Medium
  - Kentucky coffeetree (GYDI) Low
  - honeylocust (GLTR) None
  - eastern redbud (CECA4) None
  - blue wild indigo (BAAU) and goumi (ELMU) have no Characteristics.
- **TN-IPC, fetched 2026-12-03:**
  - *Natural Areas list* (`admin-ajax.php?action=user_table&archived=0`): autumn olive, sericea and bicolor lespedeza, mimosa, kudzu, and Chinese and Japanese wisteria.
  - *Disturbed Habitats list* (`archived=1`): crown vetch, Russian olive, thorny olive, both Korean clovers (*Kummerowia*), bird's-foot trefoil, and both sweet clovers.
  - *Potential invasives page*: goumi (*E. multiflora*).
  - Not on any list: black locust, red clover, and the six picks below.
- **Cattle name:** *Bos taurus*. The GBIF backbone match is exact and accepted. No key is stored.

## Nitrogen-fixer shortlist
Livestock = the catalog's chicken, sheep, hog, and (new) cattle. Juglone lists: Penn State, Morton, UW–Madison, and Purdue HO-193 (scratchpad `p014/juglone/README.txt`).

| Species | Native (Middle TN) | Layer | Fixation: USDA + another source | Invasive | Toxic to catalog livestock | Juglone | Verdict |
|---|---|---|---|---|---|---|---|
| **Black locust** *Robinia pseudoacacia* | TN yes (Silvics/FEIS: Appalachian core range incl. east TN; Q2) | canopy, 50 ft (NC State) | Medium; Silvics "a nitrogen fixer"; NRCS plant guide 26–101 lb N/acre/yr | Not on TN-IPC. FEIS: invasive outside its native range. Noxious in MA, ME, MN, WI (NRCS). Root-suckers | **Cattle, chicken** (Cornell Weed ID: horses, cattle, poultry). **Sheep** (Cornell livestock DB). NRCS: "unclear whether toxic to cattle or sheep", and ruminants limit intake | tolerant (all four lists) | **Add** (Q1) |
| **New Jersey tea** *Ceanothus americanus* | yes (NC State: TN) | shrub, 2–3 ft | Low; FEIS: actinorhizal, "improve soil fertility through nitrogen fixation" | no | none found (USDA Toxicity None) | tolerant (Morton) | **Add** |
| **Hazel alder** *Alnus serrulata* | yes (NRCS: ME to FL, west to OK) | shrub, 10–15 ft | Medium; NRCS fact sheet: "nitrogen-fixing bacteria located in root nodules" | no | none found (USDA None) | sensitive, genus-level (UW "alder"; Purdue "black alder"; Morton "European alder") | **Add** |
| **Blue wild indigo** *Baptisia australis* | yes (Clemson HGIC: "native to … Tennessee", limestone soils) | herbaceous, 3–4 ft | USDA: no Characteristics (symbol-only); Penn State Ext "a legume and fixes nitrogen"; UW–Madison Hort "can fix nitrogen" | no | none named for livestock (NC State: low toxicity, cats and children) | sensitive (Purdue, Morton) | **Add** (Q3) |
| **Partridge pea** *Chamaecrista fasciculata* | yes (NC State: TN) | herbaceous annual, 2 ft | Medium; FEIS (Becker & Crockett 1976 acetylene assay); NRCS plant guide "fixes nitrogen" | no; NRCS "may become weedy" | **Cattle** (FEIS: "potentially dangerous to cattle"; livestock may die from large amounts) | not listed: unknown | **Add** (Q3) |
| **Groundnut** *Apios americana* | yes (NC State: TN) | vine (edible tubers) | Medium; Parker 1999 *AEM* (nodule bacteria isolated from wild plants); Belamkar 2016 *Sci Rep* "symbiotically fixes nitrogen" | no; NC State "can become weedy", forms colonies | none found (USDA None) | not listed: unknown | **Add** |
| Honeylocust *Gleditsia triacanthos* | yes | canopy | **None**; FEIS: "does not form Rhizobium nodules … does not fix nitrogen" | no | none | tolerant | Reject: not a fixer |
| Eastern redbud *Cercis canadensis* | yes | sub-canopy | **None**; FEIS: "does not form root nodules and does not appear to fix nitrogen" | no | none | tolerant | Reject: not a fixer |
| Kentucky coffeetree *Gymnocladus dioicus* | yes | canopy | USDA Characteristics **Low**, but USDA's own plant guide says "not a nitrogen 'fixer'" | no | **Cattle** (USDA plant guide: deaths from contaminated water; toxic to livestock) | not listed | Reject: not a fixer, and toxic |
| Siberian peashrub *Caragana arborescens* | no | shrub | Medium; NRCS guide | no | — | — | Reject: NRCS says "growth is stunted south of Nebraska" |
| Goumi *Elaeagnus multiflora* | no | shrub | no USDA data | **TN-IPC potential invasive** | — | — | Reject |
| Autumn olive *E. umbellata*; sericea and bicolor lespedeza | no | — | — | **TN-IPC Natural Areas list** | — | — | Reject (banned by CLAUDE.md) |

**Considered, not added:**
- Native lespedezas, such as roundhead (LECA8, Medium). Purdue lists "lespedeza" as juglone-sensitive and Morton lists it as tolerant, and no second fixation source was fetched.
- Red clover. It's non-native, and white clover already covers forage.
- Native clovers (buffalo clover). USDA has no data, and it's rare.

## Cattle unit (014a)
`kind: "animal"`, `group: "mammal"`, `livestock: true`, `id: cattle`, `commonName: "Cattle"`, `scientificName: "Bos taurus"`, `native: false`, `traits: []`, `externalIds: {}`.
- **Cautions** (one per toxic plant, with the source, as for sheep): oak; plum; elderberry; clover bloat; daffodil; comfrey; and, in 014b, black locust and partridge pea. Plus: tramples young trees and compacts wet soil (*Tuskegee p. 41; Hamilton p. 41*, already cited in playbook 04).
- **Notes:**
  - USDA NAC lists cattle first among silvopasture livestock (the existing `animalFieldTerms.livestock` quote).
  - UMCA AF1001: keep livestock off young trees.
  - Point to playbook 04's cattle "ready when / move when" signs.

**Edges.** Before writing any edge, re-read its source. If the source doesn't say this, drop the edge.

| # | Edge | Source (evidence) | Part |
|---|---|---|---|
| 1 | white-oak `toxic-to` cattle | Cornell Weed ID (ext): "Cattle and sheep are most impacted"; acorn calves | a |
| 2 | american-plum `toxic-to` cattle | Cornell Weed ID, *Prunus* (ext): "cattle, sheep, and goats"; genus-level | a |
| 3 | elderberry `toxic-to` cattle | Cornell Weed ID (ext): "Cattle and sheep are most impacted" | a |
| 4 | white-clover `toxic-to` cattle | Purdue SIPAC (ext): bloat; "Livestock Species Affected: Cattle Sheep Goats" | a |
| 5 | daffodil `toxic-to` cattle | Alberta Agdex 13351 (ext): "Can cause poisoning in cattle" | a |
| 6 | comfrey `toxic-to` cattle | Feedipedia node/92 (research): PAs "cause acute necrosis of liver and lungs in cattle and horses" | a |
| 7 | black-locust `toxic-to` cattle | Cornell Weed ID (ext) | b |
| 8 | black-locust `toxic-to` chicken | Cornell Weed ID (ext): "poultry" | b |
| 9 | black-locust `toxic-to` sheep | Cornell Plants Poisonous to Livestock DB (ext): "horses, cattle, humans, poultry, sheep, goats" | b |
| 10 | partridge-pea `toxic-to` cattle | FEIS *Chamaecrista fasciculata* (research) | b |
| 11 | cattle `eats` black-locust, `harms` | FEIS *Robinia* (research): cattle defoliated locust shoots; 75% dead after 4 seasons in the cattle-only pasture | b |

**New `Source` entries:**
- Alberta Agdex 13351
- Feedipedia comfrey (node/92, with its license line, as for node/544)
- Cornell Plants Poisonous to Livestock (poisonousplants.ansci.cornell.edu)
- FEIS *Robinia pseudoacacia* (Stone 2009)
- FEIS *Chamaecrista fasciculata* (Tesky)

**Cautions to rewrite:**
- `comfrey` and `daffodil`: drop "Cattle aren't in the catalog … no toxic-to edges". Say they have one edge, to cattle, and still none to sheep, hogs or chickens.
- `white-oak`, `american-plum`, `elderberry` and `white-clover` already name cattle, so they need no change.

## New plants (014b)
Facts come from the fetched pages. Where a number is a rough guess, the plant's notes say so. Each plant has a TN-IPC note, a juglone status (or "Juglone tolerance unknown"), and cautions for toxicity and spread. Leave the USDA fields unset; `usda:fetch` fills them.

| id | layer | height/spread ft | zones (NC State) | traits | produces | key cautions |
|---|---|---|---|---|---|---|
| `black-locust` | canopy | 50 / 30 | 3–8.5 | nitrogen-fixer, juglone-tolerant, spreads, deer-resistant (USDA Browse Low; note the NRCS guide says deer browse shoots) | none (NC State: flowers edible; a note only) | poisonous bark, seeds and leaves (NC State severity High; ASPCA: dogs, cats, horses); livestock (edges 7–9); thorns; root-suckers; invasive outside its range; Cornell: "avoid planting … in or around pastures" |
| `new-jersey-tea` | shrub | 3 / 4 | 4–8.5 | nitrogen-fixer, insectary (NC State: predatory wasps), juglone-tolerant | none (dried-leaf tea: note) | deer prefer it as browse (FEIS): cage it |
| `hazel-alder` | shrub | 12 / 12 | 4–9.5 | nitrogen-fixer, juglone-sensitive, spreads (thicket-forming, NRCS) | none | NRCS: avoid where extra nitrogen harms water quality (creek edges: say so); weak wood, wind and ice damage |
| `wild-indigo` (blue wild indigo) | herbaceous | 3.5 / 3 | 3–9.5 | nitrogen-fixer, juglone-sensitive | none | all parts poisonous, low severity (NC State) |
| `partridge-pea` | herbaceous | 2 / 1.5 | 3–9.5 | nitrogen-fixer | none | annual, reseeds; cattle (edge 10) |
| `groundnut` | vine | 8 / 4 (rough) | 4–9.5 | nitrogen-fixer, spreads | tuber, months 11–3, after 1 year (NRCS: best late fall to early spring) | wet sites only (NRCS); forms colonies |

All six get `native: true` (black locust per Q2) and `pollination: { kind: "self" }`, with a note that this is unchecked. None is grown for fruit except groundnut, which grows from tubers. Growth numbers are rough guesses, and each plant's notes say so.

## Steps
### 014a: cattle
1. Add `cattle` to `units.ts`. Add the 4 sources and edges 1–6 to `relationships.ts`. Rewrite the comfrey and daffodil cautions.
2. Tests:
   - `ts-catalog.test.ts`:
     - The livestock list is `["chicken","sheep","hog","cattle"]`.
     - The livestock edge count goes 9 → 15.
     - The `native-persimmon-guild` livestock list adds `elderberry toxic-to cattle`.
     - New: the plants `toxic-to` cattle are exactly white-oak, american-plum, elderberry, white-clover, daffodil, comfrey.
   - `usda-plants.test.ts`: animals 6 → 7.
   - `cli.test.ts`: `catalog show cattle` exits 0 and prints `toxic-to`.
3. Docs:
   - `learn/10`: cattle in the intro and the toxic list. Drop "Cattle aren't in the catalog" (×3). Update "What's sourced".
   - `playbooks/04`: the toxicity section now says comfrey and daffodil have edges to cattle.
   - `resources/fauna.md`: add the Cornell DB and FEIS entries.
4. `npm run verify`. Then `git diff --exit-code test/golden.test.ts.snapshot`. Commit 014a.

### 014b: fixers
5. Re-fetch each source in the table. Add the 6 plants to `units.ts`. Run `npm run usda:fetch`: expect ROPS, CEAM, ALSE2, BAAU (symbol-only), CHFA2 and APAM, with no other plant's data changed. Then add edges 7–11 and the sources.
6. Add a black locust line to the sheep and chicken cautions.
7. Tests:
   - `usda-plants.test.ts`:
     - The plant count goes 24 → 30, and the snapshot 23 → 29.
     - Symbol matches for the 6 new plants.
     - wild-indigo is symbol-only.
     - USDA nitrogen ratings: black-locust medium, new-jersey-tea low, hazel-alder medium, groundnut medium, partridge-pea medium. Validation still passes.
   - `ts-catalog.test.ts`:
     - The livestock edge count goes 15 → 20.
     - The `walnut-silvopasture` outside threats add `Black locust → Sheep (toxic-to)`. Its one conflict and its checks are unchanged.
     - New: `deriveRelationships` gives black-locust → apple `nitrogen helps`, and no `nitrogen` edge into groundnut.
   - The zone and juglone tests cover the new plants as they are.
8. Docs:
   - `learn/03`: the nitrogen-fixer examples row.
   - `learn/02`: the layer examples, where they fit.
   - `learn/06`: one line after autumn olive: goumi is on TN-IPC's potential-invasives list.
   - `learn/09`: add wild indigo to the symbol-only list.
   - `learn/10`: black locust and partridge pea under "Plants that poison livestock".
   - `resources/flora.md`: FEIS and USDA Silvics entries.
   - `README.md`: "24 plants" → 30.
9. **STOP 2:** show `catalog show` for black-locust, wild-indigo and cattle, `check walnut-silvopasture`, the `usda:fetch` report, and a source-as-fetched table with anything dropped. Wait for "go".
10. `npm run verify`, the golden diff check, then the `verify` agent. Mark this plan `Status: done`, and commit 014b.

## Golden snapshot
It must stay byte-identical. The example site places none of the new plants, and the sim reads only placed plants. Check: `git diff --exit-code test/golden.test.ts.snapshot` after each part.

## Done when
- [ ] `npm run verify` passes after 014a and after 014b; the golden snapshot is unchanged.
- [ ] `catalog list` shows cattle and the 6 fixers. `show cattle` prints edges 1–11.
- [ ] Every new edge, caution and note cites a source that loaded during the build, and anything that didn't is listed at stop 2.
- [ ] Tests added for: the cattle toxic set, `show cattle`, the new USDA ratings and symbols, black-locust nitrogen derivation, and the updated counts and threat list.
- [ ] Docs updated: learn/02, 03, 06, 09, 10; playbooks/04; resources/fauna.md and flora.md; README.md.
- [ ] `verify` agent: PASS.

Checks: `npm run check` while building, and `npm run verify` at the end of each part. There is no linter.

## Sources saved (scratchpad `p014/`, fetched 2026-12-03)
- `usda/`: profiles and characteristics
- `tnipc/`: lists and README
- `juglone/README.txt`
- Silvics: `silvics-{black-locust,honeylocust,eastern-redbud}`
- FEIS: `feis-{robpse,gletri,cercan,ceaame,chafas}`
- NC State: `ncsu-*`
- USDA plant guides: `usda-pg-{gydi,apam,chfa2,caar18,rops,ceam,leca8}`, `usda-fs-gydi`, `usda-fs_alse2`
- Cornell: `cornell-weedid`, `cornell-pp-{robinia,trifolium,quercus,wisteria}`
- Re-fetched: `alberta-agdex13351`, `feedipedia-comfrey`, `purdue-sipac-white-clover`
- Baptisia: `psu-false-blue-indigo`, `uw-hort-baptisia`, `clemson-baptisia`
- `europepmc-apios/`: Parker 1999 and Belamkar 2016 abstracts. PMC itself served a reCAPTCHA.
- `aspca/` (locust, wisteria)
- `gbif/`

Not loadable:
- Morton's juglone page, read via WebFetch (noted in `juglone/README.txt`)
- the FEIS pages for *Gymnocladus*, *Apios* and *Alnus serrulata* (404)
- the NRCS plant guides for *Baptisia* and *Alnus* (bad PDF)

## Open questions for review
1. **Black locust, with livestock coming.**
   - *Precedent:*
     - Cornell Weed ID: "best to avoid planting black locust as a shade tree in or around pastures".
     - USDA NRCS's plant guide lists silvopasture and forage use, calls cattle and sheep toxicity "unclear", and says ruminants limit their intake.
     - FEIS: cattle and goats browsed planted locust to death.
   - *Recommendation:* (a). It's the only tree-layer fixer that passes. The edges and cautions make the risk visible, as `walnut-silvopasture` does with clover.
   - *Options:*
     - (a) add it as plantable, with toxic-to edges and "plant outside paddocks or fence it" cautions;
     - (b) skip it, and have no tree fixer (honeylocust, redbud and coffeetree don't fix);
     - (c) defer it to a cattle silvopasture plan.
2. **Black locust's `native` flag.**
   - *Precedent:*
     - `native` means "native to Middle Tennessee".
     - Silvics and FEIS put its native range in the Appalachians (east TN) and the Ozarks, with Middle TN in between. It is naturalized everywhere.
     - NC State says "Eastern and central United States".
   - *Recommendation:* (a), with a note on its core range. The builder also checks the TN-KY Plant Atlas (its results load by script, so it wasn't readable by curl today).
   - *Options:*
     - (a) `true`;
     - (b) `false` (the stricter reading);
     - (c) decide after the atlas check at stop 2.
3. **How many fixers.**
   - *Precedent:* the catalog adds plants one or two at a time, each with full sourcing.
   - *Recommendation:* (a). Each one covers a niche the catalog lacks:
     - a dry-site shrub (NJ tea);
     - a creek-edge shrub (alder);
     - a limestone perennial (wild indigo);
     - a pioneer annual (partridge pea);
     - an edible vine (groundnut).
   - *Options:*
     - (a) all six;
     - (b) four: drop wild indigo (juglone-sensitive, no USDA rating) and partridge pea (annual, toxic to cattle);
     - (c) black locust and groundnut only.

## Decisions and changes
Keagan approved the plan and every recommendation ("go"):
1. **Black locust:** (a). Add it as plantable, with sourced toxic-to edges and a caution to plant it outside paddocks or fence it.
2. **Black locust native flag:** (a). `true`, with a note on its core range. Check the TN-KY Plant Atlas if it's readable.
3. **Fixers:** (a). Add all six.
Build after plan 013.
