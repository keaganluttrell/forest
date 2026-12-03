# 02. First planting

Plant what the keyline layout covers the first winter, with prep only in the rows, then leave the trees to prove themselves.

## When to use

You've done [01](01-goals-and-first-look.md): the keyline is marked and the rows are laid out. You don't need the whole-farm plan yet.

## Before you start

- Read [5. Soil and water](../learn/05-soil-and-water.md) and [7. Design process](../learn/07-design-process.md).
- Have your soil test back ([learn/05](../learn/05-soil-and-water.md#test-before-you-amend)) and your test-hole notes from [00](00-choose-land.md).
- Decide how you'll stop deer. Deer pressure is heavy almost everywhere here ([learn/06](../learn/06-middle-tennessee.md#regional-challenges)).

## Steps

**Fall: plan the planting**

- [ ] Browse the plants: `npm run catalog`, then `npm run catalog -- show <id>` for one plant.
- [ ] Sketch the rows in `sites/<name>/site.ts` and run it:
  `npm run sim -- sites/<name>/site.ts --years 25 --map 3,10,25`. Fix juglone and missing-pollinator warnings ([learn/07](../learn/07-design-process.md#4-simulate-and-check)). Crowding warnings are expected when you plant tight on purpose to thin later *(Shepard (Stallings); Savanna p. 60, fig. 7.7)*. See [learn/08](../learn/08-modeling.md#design-checks).
- [ ] Plant many varieties, close together, and keep the ones that thrive. Shepard: "Plant every variety and keep the ones suited to your location", and "start with tight spacing to try more genetic variants; thin out the less ideal ones" *(Shepard (Stallings))*. Planting dense and thinning later is a common practice for nut trees too *(Savanna p. 59–60, fig. 7.7)*.
- [ ] Keep early bloomers (peach, apricot, early plum) out of low spots where cold air pools. Damaging frosts into late April are not rare here ([learn/06](../learn/06-middle-tennessee.md#climate)).
- [ ] Set the rows on the keyline or contour from [01](01-goals-and-first-look.md), never east–west by default. Shepard: "Row orientation: water is more important than sun" *(Shepard (Stallings))*. Contrast: Savanna runs rows east–west on flatter ground, for alley-crop sun *(Savanna p. 60)*, and Tuskegee says most plantings run east–west, with contour rows on slopes *(Tuskegee p. 13)*.

**Fall: get plants**

**Our choice:** whatever gives hardy survivors: nursery stock, bulk seedlings, or seed. Plant extra to cover the losses you expect.

- [ ] **TN Division of Forestry, East Tennessee Nursery.** It sells native seedlings in bulk, to individuals too, "grown from seed collected within 50 miles of Tennessee's borders" *(TDF news 2026)*. Orders run Sept 1, 2026 to Mar 15, 2027 *(TDF news 2026)*. Order by the 15th of the month before delivery. Pickup is free in Jan–Mar at the nursery or a regional cooler, one of them in Cannon County. Some species sell only in lots of 25, such as American hazelnut, and hybrid chestnut is limited to 25 per customer *(TDF store)*.
  - Species listed this season include white, bur, chinkapin, and northern red oak; shagbark, shellbark, and mockernut hickory; black walnut; persimmon; pawpaw; American hazelnut; elderberry; native wild plum; red mulberry; black chokeberry; native sweet pecan; and hybrid chestnut *(TDF store, checked 2026-12-03)*. Some species sell out quickly, so check the store *(TDF store)*.
- [ ] Savanna: state forestry stock is cheap, but its fruit and nut choices may be limited. Bulk discounts can make it worth ordering more than you need *(Savanna p. 62)*. Most fruit and nut seed doesn't grow true to type, and growing from seed delays harvest one or two years over grafted stock *(Savanna p. 63)*.
- [ ] Shepard: it takes many apple seeds to get one good one, so plant "as many as you can get your hands on" *(Shepard (Stallings))*.
- [ ] Order dormant bare-root plants to arrive in the planting window.

**Fall: prep the rows only**

- [ ] Subsoil the rows only if the test holes from [00](00-choose-land.md) showed a compacted layer. Rip parallel to the keyline *(Shepard (Stallings); Yeomans ch. VI)*. Do it when the soil is dry (under 30–50% of field capacity), at least 1 in. below the bottom of the layer *(NRCS 324 p. 1)*. Going several inches deeper doesn't raise yields *(NRCS 324 p. 2)*. Tuskegee rips about 18–24 in. deep *(Tuskegee p. 13)*.
- [ ] Then sheet mulch the row strips or the planting spots the fall before ([learn/05](../learn/05-soil-and-water.md#sheet-mulching-over-lawn)).
- [ ] Leave the alleys in grass.
- Contrast: Savanna kills the row grass by strip-tilling or spraying herbicide two weeks before planting *(Savanna p. 73)*, and Tuskegee scalps or band-sprays the rows *(Tuskegee p. 13)*. We don't spray.

**Feb–Mar: plant**

- [ ] Plant in late winter, while the plants are dormant. Feb–Mar is the best window in Middle TN ([learn/07](../learn/07-design-process.md#5-phase-the-work)). Tuskegee gives "November to mid March" for the Southeast *(Tuskegee p. 13)*; Savanna gives March or April for the Midwest *(Savanna p. 76)*. Don't plant into wet or frozen soil *(Savanna p. 76)*.
- [ ] When the trees arrive, count them and check the roots. Keep them moist and cool. If planting is more than a few days off, heel them in: lay them in a trench and cover the roots. Soak the roots for up to half a day just before planting *(Savanna p. 75)*.
- [ ] Plant each tree *(Savanna p. 77)*:
  - Don't let the roots dry out.
  - Dig a hole 2–3 times as wide as it is deep. Trim long roots rather than bend them.
  - Backfill with native soil only. No fertilizer or compost in the hole.
  - Set the root crown level with the ground or a bit higher: 2–4 in. higher in poorly drained or clay soils. Keep graft unions above the soil.
  - Water it in on planting day *(Savanna p. 77)*. **Our choice:** that's the only watering. Late-summer dry spells are common here, and young trees can die of drought in their first two summers ([learn/05](../learn/05-soil-and-water.md#water), [learn/06](../learn/06-middle-tennessee.md#climate)). We accept those losses and replant from the survivors.
- [ ] Fall planting also works but is riskier. If you plant late in fall, mulch deeply against frost heave *(Savanna p. 76–77)*.

**Planting day: protect**

- [ ] Put on tree tubes or rodent guards the same day *(Savanna p. 77)*. Voles girdle young trees under mulch here, so use hardware-cloth collars ([learn/06](../learn/06-middle-tennessee.md#regional-challenges)).
- [ ] Deer: a deer fence goes up before planting. Without one, have tree shelters on hand for planting day *(Savanna p. 66)*. Shepard's cheap option: eggs and water sprayed on the trees repel deer as well as Sepp Holzer's bone sauce *(Shepard (Stallings))*.
- [ ] Plant comfrey and daffodils under the trees. They "suppress grass and rodents below trees" and draw pollinators just before apples bloom *(Shepard (Stallings))*.
  - Comfrey is in the catalog (`npm run catalog -- show comfrey`). Its cautions: don't eat it, and any root piece regrows.
  - Daffodils (*Narcissus*) are toxic to dogs, cats, and horses, and the bulbs are the most poisonous part *(ASPCA)*. For livestock, see [04's toxicity section](04-adding-livestock.md#plants-under-the-trees-toxicity).
  - Neither is on the [TN-IPC](../resources/flora.md#tennessee-invasive-plant-council-tn-ipc) invasive list (checked 2026-12-02).

**First growing season**

**Our choice: STUN aftercare.** STUN stands for "sheer total utter neglect". The name is Shepard's, but no source checked for this page spells out his rules, so these rules are ours.

- [ ] No scheduled weeding. The sheet mulch is the weed control, and later the animals are.
- [ ] No watering after planting day.
- [ ] Journal deaths by variety. The survivors tell you what to plant next ([03](03-establishment-years.md)).
- Contrast: Savanna waters weekly through the first season unless about 1 in. of rain falls each week, and starts weed control within a few days of planting *(Savanna p. 77)*.

**Alleys**

- [ ] An open question for later, not a priority. Options: grains or vegetables while the trees are small, then a grass-legume mix to graze *(Savanna p. 59)*; hay *(Tuskegee p. 13)*; or plain grass.

**Animals**

- [ ] **Our choice:** animals come in when the system can take them, not after a fixed number of years. Some disturbance is wanted. One possible order: chickens, then pigs, then cattle. [04](04-adding-livestock.md) covers it.
- [ ] Know the damage risks:
  - Tuskegee says trees take about three to four years to get tall enough for livestock *(Tuskegee p. 13)*, and to graze only once trees can resist damage *(Tuskegee p. 74)*.
  - Chickens' scratching can damage tree roots *(Tuskegee p. 42)*.
  - Shepard: livestock in the orchard clean up low branches, but "move them before they do damage" *(Shepard (Stallings))*.

## Watch for

- Which varieties leaf out, which die, and which grow fastest. Journal it by name.
- Where water sits after rain. Most fruit trees hate wet feet ([learn/05](../learn/05-soil-and-water.md#water)).
- Deer and vole damage, early.

## Done when

- [ ] What the keyline layout covers is planted, protected, and mulched.
- [ ] `site.ts` matches what's in the ground.
- [ ] Every tree is in `journal/` with its variety and planting date.

## Sources

- Savanna Institute, *Perennial Pathways: Planting Tree Crops* (2018), p. 59–60, 62–63, 66, 73, 75–77. [PDF](https://cropsandsoils.extension.wisc.edu/files/2023/07/Perennial_Pathways-Planting_Tree_Crops-1-2.pdf)
- 1890 Agroforestry Consortium, *Sustainable Agroforestry Practices in the Southeastern United States* (2015), p. 13, 42, 74. [PDF](https://www.tuskegee.edu/academics/colleges-schools/caens/TUCEP/Livestock-program/agroforestry-training-handbook-2015-compressed.pdf)
- Ben Stallings, "Notes from Mark Shepard's Restoration Agriculture class" (Aug 2014). Second-hand. [Web page](https://www.interdependentweb.com/es/node/27)
- P. A. Yeomans, *The Challenge of Landscape* (1958), ch. VI. [PDF](https://yeomansplow.com.au/wp-content/uploads/2026/06/The-Challenge-of-Landscape-compressed.pdf)
- USDA NRCS, Conservation Practice Standard 324, *Deep Tillage* (Nov 2022), p. 1–2. [PDF (archived)](http://web.archive.org/web/20240702195828/https://www.nrcs.usda.gov/sites/default/files/2022-09/Deep_Tillage_324_CPS.pdf)
- TN Dept. of Agriculture, "Division of Forestry Nursery Opens for Tree Seedling Orders Sept. 1" (Aug 31, 2026). [News release](https://www.tn.gov/agriculture/news/2026/8/31/division-of-forestry-nursery-opens-for-tree-seedling-orders-sept--1.html)
- East Tennessee Nursery seedling store: [order and pickup info](https://store.planttntrees.tn.gov/order-pickup-info/), [inventory](https://store.planttntrees.tn.gov/inventory/), [American hazelnut](https://store.planttntrees.tn.gov/product/hazelnut-american/) (checked 2026-12-03).
- ASPCA, "Daffodil". [Web page](https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/daffodil)
- Repo pages: [learn/05](../learn/05-soil-and-water.md), [learn/06](../learn/06-middle-tennessee.md), [learn/07](../learn/07-design-process.md), [learn/08](../learn/08-modeling.md), [resources/flora.md](../resources/flora.md#tennessee-invasive-plant-council-tn-ipc).
