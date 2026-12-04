# 013: Shepard's oak and hickory companions, fitted to Middle TN

**Status:** done
**Size:** large (3 new plants, 2 new patterns, tests, docs; no type changes)

## Goal
Playbook 01 step 5 names Shepard's oak and hickory companions: apples, hazelnut, stone fruit, raspberry, grape, currant, gooseberry and "berries" *(Stallings, node27 l. 55, 82)*. The catalog has the trees but not most of the companions. Add the ones that fit Middle TN under STUN, using native or near-native stand-ins where the sources favor them. Then add one guild pattern per overstory.

## Out of scope
- Nitrogen-fixers (plan 014). Cattle and fungi (plan 015). The guilds reuse the existing false indigo.
- Peach, cherries, currants and blueberries until open questions 1–3 are answered.
- Chickasaw plum and other second Prunus species, unless question 1 picks one.
- New `toxic-to` edges. No source found names black raspberry, gooseberry or grape as poisonous to the catalog's livestock.
- Site files, the sim, and the 3D view. Playbook 02's planting lists.

## Type changes
None.

## Shortlist
Sources are saved in `$SP/p013/<dir>`, where `$SP` is the session scratchpad. Savanna and Tuskegee use the existing extracts. "Atlas" is the TN-KY Plant Atlas search API (`tnky-atlas/`).

| Species | Native (Atlas) | Layer | Middle TN fit | STUN fit | Juglone | Toxicity | Verdict |
|---|---|---|---|---|---|---|---|
| **Black raspberry** *Rubus occidentalis* | Yes | shrub | Zones 4a–8b *(NCSU)*. UT: "does better in cooler parts… Challenging to grow in many parts of TN" *(W895-B Table 1)* | Mixed. Wild native. Fruit may fail in sunny dry sites without rain, and in too much shade *(NCSU)*. Brambles are "challenging" *(Savanna p. 21)* | Tolerant: PSU, Morton, UW, Purdue | None found. Prickles. No ASPCA entry | **Add** |
| Red raspberry *R. idaeus* | — | shrub | Hurt by summer heat; often recommended above 2,000 ft *(W895-B)* | Poor | — | — | Reject |
| **Missouri gooseberry** *Ribes missouriense* | Yes, TN S2 | shrub | Limestone, alkaline, xeric–mesic *(Atlas)*. Range "NJ to ND, s. to TN & KS" *(LBJ)*. 3 ft tall, 6 ft wide *(MDC)*. Zones 4–7 come only secondhand from MBG (see step 1) | Good, unproven. Grows in "mesic to dry open woodlands, savannas… fence rows" *(IL Wildflowers)*. Caveat: UK says cultivated Ribes need June–July irrigation for heat stress | Tolerant at genus level: PSU "Ribes spp.", Morton "Currant (Ribes spp.)" | None found. Spines. Host of white pine blister rust | **Add** (see Q4) |
| Prickly gooseberry *R. cynosbati* | Yes, TN SNR | shrub | Mesic; acid or alkaline *(Atlas)*. Shaded north bluffs in MO *(MDC)* | Fair | genus-level tolerant | Fruit is prickly *(MDC)* | Alternative (Q4) |
| American black currant *R. americanum* | TN **SX** (presumed extirpated), FACW | shrub | Wetland plant *(Atlas)* | Poor | — | — | Reject |
| Black currant *R. nigrum* hybrids | No | shrub | Shade-tolerant top pick *(Savanna p. 32, 57)*. Kentucky needs irrigation for heat *(UK CCD)* | Poor | tolerant (Ribes) | — | Q2 |
| **Summer grape** *Vitis aestivalis*, as 'Norton'/'Cynthiana' | Yes | vine | Zones 5a–8b, upland woods *(NCSU)*. 'Norton' is rated "Low" difficulty with "good leaf disease tolerance" *(W895-E Table 2)*. Bunch grapes are self-pollinating *(W895-E Table 1)* | Mixed. American bunch grapes still need "diligent disease management" *(W895-E)*. NCSU flags frequent disease. Can outcompete trees *(Savanna p. 21)* | Tolerant at genus level: PSU, Morton, UW "wild grape" | Grapes are toxic to dogs (as muscadine) | **Add** |
| Muscadine *V. rotundifolia* | Yes | vine | Already in catalog. Low-spray is "more possible", but cold injury below 10°F *(W895-E)* | Good where it survives | tolerant | dogs | Keep |
| Frost grape *V. vulpina* | Yes | vine | Zones 5a–10b *(NCSU)* | Wild only, no cultivar guidance | tolerant | dogs | Not now |
| American plum *Prunus americana* | Yes | sub-canopy | Already in catalog | Fair. Plum curculio, early bloom | tolerant | Prunus → sheep (existing edge) | **Use** as the stone fruit |
| Peach *P. persica* | No (TN SNA) | sub-canopy | Stone fruits are "the most challenging fruit crops to grow in Tennessee". Commercial growers get 3–4 good crops in 5 years, and "a timely spray program… will be required" *(W895-F)* | Poor | tolerant (PSU Prunus spp.) | ASPCA toxic to dogs, cats and horses. Cornell: Prunus poisons ruminants | Q1 |
| Sweet / tart cherry | No | sub-canopy | Sweet cherry "not recommended". Tart cherry is recommended but needs the same spray program *(W895-F)* | Poor | Purdue: cherry tolerant | as peach | Q1 |
| Black cherry *P. serotina* | Yes | canopy | Wild | — | tolerant | Toxic to livestock *(Cornell; Savanna p. 45)* | Reject, because animals are planned |
| Rabbiteye / highbush blueberry | Rabbiteye no; highbush yes | shrub | pH 4.5–5.3, and "irrigation will be important" *(W895-A, W1297A)* | Poor | **sensitive** (Purdue, Morton) | No ASPCA entry | Q3 |
| Hillside blueberry *Vaccinium pallidum* | Yes | shrub | Dry woodland slopes, acid soil only, drought tolerant, 2–3 ft *(NCSU)* | Good on acid soils only | sensitive (genus) | — | Q3 |
| Farkleberry *V. arboreum* | Yes | shrub | Drought and heat tolerant, but "gritty non-juicy berries" *(NCSU)* | Good | — | — | Reject (poor food) |

None of these is on the TN-IPC list (`tnipc/list-2026-12-02.csv`). Its only Rubus is wineberry, and its "wild grape" is *Ampelopsis*, a different genus.
**Ribes law:** the federal ban ended in 1966 *(UK CCD)*. Tennessee's June 2024 plant-protection summary has no Ribes or blister-rust rule *(npb-tn-summary)*. Its quarantines cover brown garden snail, imported fire ant, sudden oak death, firewood, sweet potato weevil and boll weevil, plus a pest-plant list. The TDA page and the rule texts returned 403 on 2026-12-03. Keep blister-rust-susceptible Ribes 1,000–3,000 ft from susceptible pines *(UK CCD)*.

## Steps
1. **Close the data gaps before writing any entry.** Read the pages; never fill from memory.
   - Missouri gooseberry zones: read the Missouri Botanical Garden Plant Finder page. The 4–7 figure came only secondhand, via a search. "Zone 7" covers 7b, so enter `max: 7.5` and say so in notes. If no zone source can be read, stop and tell Keagan.
   - Black raspberry pollination: find an extension source. If none, enter `self` and note it as an assumption.
   - Save each page to `$SP/p013/<dir>`.
2. **`src/adapters/ts-catalog/units.ts`.** Add `black-raspberry` and `missouri-gooseberry` to Shrub, and `summer-grape` to Vine. Follow the white-oak entry's style: a source on every number, "rough guess" on the sim numbers, a TN-IPC line, and the date each fact was checked.
   - **black-raspberry:**
     - Size: height 5, spread 6 *(NCSU 3–6 / 4–8 ft)*. Zones 4–8.5.
     - Fruit: berry, months [6, 7] *(NCSU)*. First yield in year 2, on floricanes *(W1297B)*.
     - Traits: `juglone-tolerant`.
     - Cautions: prickles. Keep it away from other caneberries, wild or cultivated, because pests and disease move between them *(W895-B, W1297B)*.
     - Notes: UT's "challenging in many parts of TN". NCSU's sun and shade limits.
   - **missouri-gooseberry:**
     - Size: height 3, spread 6 *(MDC)*.
     - Fruit: berry, months [6, 7] *(UK: mid–late June in KY; MDC: June–Sept)*.
     - Pollination: `self` *(UK: gooseberries are self-fruitful)*.
     - Traits: `juglone-tolerant`, genus-level, with a caution saying so.
     - Cautions: spines. Blister-rust host, with UK's pine distance. North exposure and afternoon shade preferred *(UK)*.
     - Notes: TN S2 (imperiled), limestone habitat *(Atlas)*. Savanna and open-woods habitat *(IL Wildflowers)*.
   - **summer-grape:** common name "Summer grape ('Norton')".
     - Size: height 8 (trellised, as muscadine). Spread is a rough guess. Zones 5–8.5 *(NCSU)*.
     - Fruit: months [9, 10] *(NCSU)*.
     - Pollination: `self` *(W895-E Table 1)*.
     - Traits: `juglone-tolerant`, genus-level.
     - Cautions: the dog-toxicity line from muscadine. It can smother trees *(Savanna p. 21)*.
     - Notes: UT says 'Norton' may carry *V. vinifera* genes, so `native: true` refers to the species. UT still expects disease management.
3. **`npm run usda:fetch`.** It should add RUOC and VIAE with Characteristics, and RIMI as symbol-only. Confirm no other plant's data changed. Record any USDA disagreement in that plant's notes.
4. **`src/adapters/ts-catalog/patterns.ts`.** Add two `mutual-support-guild` patterns. Cite the sources in each description.
   - `oak-guild`: white-oak, american-hazelnut, apple, american-plum, black-raspberry, missouri-gooseberry, summer-grape, false-indigo, wild-bergamot, wild-strawberry. This is Shepard's oak list *(Stallings l. 55)*.
   - `hickory-guild`: shagbark-hickory, american-persimmon, pawpaw, american-plum, black-raspberry, elderberry, summer-grape, maypop, false-indigo, yarrow. This is Shepard's hickory list, with maypop for his "passionfruit" *(Stallings l. 82)*.
5. **Tests.**
   - `test/domain/ts-catalog.test.ts`:
     - Raise the pattern list from five to seven.
     - Add a test that each new guild has a fixer, an insectary and a groundcover, with no conflicts.
     - Extend the "plum and muscadine record their toxicity to pets" test to cover summer grape.
   - `test/adapters/usda-plants.test.ts`:
     - Plant count 24 → 27, snapshot count 23 → 26.
     - Add `black-raspberry`/RUOC, `missouri-gooseberry`/RIMI and `summer-grape`/VIAE to the accepted-name cases.
6. **Docs.**
   - `playbooks/01-goals-and-first-look.md`, under step 5: replace the line "The catalog has white oak and shagbark hickory…" with:
     > The catalog has white oak and shagbark hickory, and a guild for each (`npm run catalog -- check oak-guild`, `hickory-guild`). Middle TN stand-ins for Shepard's lists: black raspberry for raspberry, Missouri gooseberry for currant and gooseberry, summer grape or muscadine for grape, and American plum for stone fruit *(W895-B, W895-E, W895-F)*. Peaches and cherries are left out: UT calls stone fruits the hardest fruit to grow in Tennessee, and they need a spray program *(W895-F)*.

     Keep the Tallamy sentence that follows.
   - `README.md`: 24 → 27 plants.
   - `learn/09-catalog-model.md`: add Missouri gooseberry (RIMI) to the symbol-only list, if the fetch confirms it.
   - `resources/flora.md`: one entry for the UT Extension Home Fruit series (W895, W1297, PB1622).
7. Run `npm run check` often, then `npm run verify`, then the `verify` agent.

## Done when
- [ ] `npm run verify` passes.
- [ ] `npm run catalog -- check oak-guild` and `-- check hickory-guild` report no conflicts.
- [ ] The golden snapshot is unchanged (`git diff --stat test/golden.test.ts.snapshot` is empty).
- [ ] Each new plant has a juglone trait, a TN-IPC line, a toxicity or "none found" line with its date, and a source for every number.
- [ ] Tests are added for the two guilds, summer grape's pet caution, and the USDA matches.
- [ ] Docs are updated: playbook 01, README, learn/09, resources/flora.
- [ ] `verify` agent: PASS.

## Open questions for Keagan
1. **Stone fruit: imported peach or cherry, or a native plum?**
   - Precedent: UT says stone fruits are the hardest crop in TN and need a timely spray program. Even commercial growers get 3–4 good crops in 5 years *(W895-F)*. Savanna lists cherries and plums as "challenging" *(p. 21)*.
   - Recommendation: (a). It is native, already cataloged, and needs no sprays.
   - Options:
     - (a) American plum only.
     - (b) Also add Chickasaw plum: native, zones 5a–9b, thicket-forming *(NCSU)*.
     - (c) Add 'Contender' peach as a labeled STUN trial. It has the highest chill and is the most reliable peach for TN *(W895-F)*. Expect losses.
     - (d) Add 'Montmorency' tart cherry, which is self-fertile *(W895-F)*. It has the same spray burden.
2. **Currant?**
   - Precedent: the native currant is presumed extirpated in TN and grows in wetlands *(Atlas)*. Black currant is Savanna's shade-tolerant pick *(p. 32)*, but Kentucky needs summer irrigation for it *(UK CCD)*.
   - Recommendation: (a). Missouri gooseberry fills the Ribes slot natively.
   - Options:
     - (a) Skip currants.
     - (b) Add a black currant as a trial under oak shade, with a blister-rust-resistant cultivar.
3. **Blueberry?**
   - Precedent: UT needs pH 4.5–5.3, says "irrigation will be important", and suggests raised beds *(W1297A)*. Savanna: consider blueberries only below pH 5 *(p. 15)*. Hillside blueberry is a drought-tolerant native of acid woods *(NCSU)*.
   - Recommendation: (a). Also add "where a soil test reads 5.5 or below *(W895-A)*" to learn/06's line "Better for acid-lovers like blueberries".
   - Options:
     - (a) Defer until a soil test on the land.
     - (b) Add hillside blueberry now, for the Highland Rim only.
     - (c) Add rabbiteye. This conflicts with no-watering.
4. **Which gooseberry?**
   - Precedent: MDC calls Missouri gooseberry the state's "favorite Missouri wild edible", with smooth fruit. It grows in savannas and open woods. In TN it is rare (S2), on limestone. Prickly gooseberry is commoner here, but its fruit is prickly *(MDC, Atlas)*. UK lists cultivated 'Poorman', 'Hinnomaki Red' and 'Amish Red' as performers in Kentucky.
   - Recommendation: (a). It is the best match for Shepard's oak savanna.
   - Options:
     - (a) Missouri gooseberry.
     - (b) Prickly gooseberry.
     - (c) A cultivated gooseberry from UK's list. Non-native, with bigger fruit.

## Sources (in `$SP/p013/` unless noted)
- *Stallings*: `verifier008/web/node27.txt` (Shepard's lists, l. 55, 82).
- *Savanna*: `pdfs/pathways.txt`. Printed page = record − 1.
- *Tuskegee*: `dl/tusk/h.txt`. It had nothing on these crops beyond a mention of currants (p. 114).
- *UT Extension*: `ut-w895a` (blueberry), `ut-w895b` (caneberry), `ut-w895e` (grape), `ut-w895f` (stone fruit), `ut-w1297a`, `ut-w1297b`, `ut-pb1622`, `ut-mg-ch12`.
- *UK CCD*: `uk-currants` (Gooseberries & Currants, CCD-CP-6).
- *NCSU Plant Toolbox*: `ncsu-*`.
- *MDC*: `mdc-*`. *IL Wildflowers*: `il-wildflowers-ms-gooseberry`. *LBJ*: `lbj-*`.
- *Atlas*: `tnky-atlas/` (with a README).
- *USDA PlantProfile*: `usda-profiles/`.
- Juglone lists: `psu-juglone`, `uw-juglone`, `purdue-ho193`, and `morton-juglone` (via WebFetch).
- `aspca/` (pet lists). `npb-tn-summary` (TN regulations, June 2024). `tnipc/`.
- Cornell Weed ID: `oakhick/cornell-weedid`.

## Decisions and changes
Keagan approved the plan and every recommendation ("go"):
1. **Stone fruit:** (a). American plum only. No peach or cherry.
2. **Currant:** (a). Skip it; Missouri gooseberry fills the Ribes slot.
3. **Blueberry:** (a). Defer until a soil test, and qualify learn/06's blueberry line with "where a soil test reads 5.5 or below *(W895-A)*".
4. **Gooseberry:** (a). Missouri gooseberry.
