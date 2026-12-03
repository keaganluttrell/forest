# 02. First planting

Plant one block of trees and shrubs the first winter, with prep only in the rows.

## When to use

You've done [01](01-goals-and-first-look.md) and chosen one block. You don't need the whole-farm plan yet.

## Before you start

- Read [5. Soil and water](../learn/05-soil-and-water.md) and [7. Design process](../learn/07-design-process.md).
- Have your soil test back ([learn/05](../learn/05-soil-and-water.md#test-before-you-amend)).
- Decide how you'll stop deer. Deer pressure is heavy almost everywhere here ([learn/06](../learn/06-middle-tennessee.md#regional-challenges)).

## Steps

**Fall: plan the block**

- [ ] Browse the plants: `npm run catalog`, then `npm run catalog -- show <id>` for one plant.
- [ ] Sketch the block in `sites/<name>/site.ts` and run it:
  `npm run sim -- sites/<name>/site.ts --years 25 --map 3,10,25`. Fix crowding, juglone, and missing-pollinator warnings ([learn/07](../learn/07-design-process.md#4-simulate-and-check)).
- [ ] Plant many varieties, close together, and keep the ones that thrive. Shepard: "Plant every variety and keep the ones suited to your location", and "start with tight spacing to try more genetic variants; thin out the less ideal ones" *(Shepard (Stallings))*. Planting dense and thinning later is a normal practice for nut trees too *(Savanna p. 59)*.
- [ ] Keep early bloomers (peach, apricot, early plum) out of low spots where cold air pools. Damaging frosts into late April are not rare here ([learn/06](../learn/06-middle-tennessee.md#climate)).
- [ ] Set the row direction. Most plantings run east–west; on slopes, run rows on the contour *(Tuskegee p. 13)*. Shepard: "Row orientation: water is more important than sun" *(Shepard (Stallings))*.
- [ ] Order dormant bare-root plants to arrive in the planting window.

**Before planting: prep the rows only**

- [ ] If the ground has a hardpan, rip the tree rows with a subsoiler shank, about 18–24 in. deep *(Tuskegee p. 13)*.
- [ ] Kill the grass in a 2–3 ft strip along each row, two weeks before planting, by strip-tilling or spraying *(Savanna p. 73)*. Scalping the sod off the rows or around each planting spot also works *(Tuskegee p. 13)*. For no-spray, sheet mulch the rows the fall before ([learn/05](../learn/05-soil-and-water.md#sheet-mulching-over-lawn)).
- [ ] Leave the alleys in grass.

**Feb–Mar: plant**

- [ ] Plant in late winter, while the plants are dormant. Feb–Mar is the best window in Middle TN ([learn/07](../learn/07-design-process.md#5-phase-the-work)). Tuskegee gives "November to mid March" for the Southeast *(Tuskegee p. 13)*; Savanna gives March or April for the Midwest *(Savanna p. 76)*. Don't plant into wet or frozen soil *(Savanna p. 76)*.
- [ ] When the trees arrive, count them and check the roots. Keep them moist and cool. If planting is more than a few days off, heel them in: lay them in a trench and cover the roots. Soak the roots for up to half a day just before planting *(Savanna p. 75)*.
- [ ] Plant each tree *(Savanna p. 77)*:
  - Don't let the roots dry out.
  - Dig a hole 2–3 times as wide as it is deep. Trim long roots rather than bend them.
  - Backfill with native soil only. No fertilizer or compost in the hole.
  - Set the root crown level with the ground or a bit higher: 2–4 in. higher in poorly drained or clay soils. Keep graft unions above the soil.
  - Water it in.
- [ ] Fall planting also works but is riskier. If you plant late in fall, mulch deeply against frost heave *(Savanna p. 76–77)*.

**Planting day: protect**

- [ ] Put on tree tubes or rodent guards the same day *(Savanna p. 77)*. Voles girdle young trees under mulch here, so use hardware-cloth collars ([learn/06](../learn/06-middle-tennessee.md#regional-challenges)).
- [ ] Deer: a deer fence goes up before planting. Without one, have tree shelters on hand for planting day *(Savanna p. 66)*.

**First growing season**

- [ ] Start weed control in the rows within a few days of planting *(Savanna p. 77)*. Wood chips, 4–6 in. deep and kept off the trunks ([learn/05](../learn/05-soil-and-water.md#soil-grow-fungi-not-just-plants)).
- [ ] Mow the alleys, or cut them for hay, to keep the grass from competing *(Tuskegee p. 13)*.
- [ ] Water each tree weekly through the first growing season unless it rains about 1 in. a week *(Savanna p. 77)*. Watch Aug–Sept: late-summer droughts are common here ([learn/05](../learn/05-soil-and-water.md#water)).
- [ ] Keep livestock out. Trees take about three to four years to get tall enough for animals *(Tuskegee p. 13)*. Graze only once trees can stand up to it *(Tuskegee p. 74)*.

## Watch for

- Which varieties leaf out, which die, and which grow fastest. Journal it by name.
- Where water sits after rain. Most fruit trees hate wet feet ([learn/05](../learn/05-soil-and-water.md#water)).
- Deer and vole damage, early.

## Done when

- [ ] The block is planted, protected, and mulched.
- [ ] `site.ts` matches what's in the ground.
- [ ] Every tree is in `journal/` with its variety and planting date.

## Sources

- Savanna Institute, *Perennial Pathways: Planting Tree Crops* (2018), p. 59, 66, 73, 75–77. [PDF](https://cropsandsoils.extension.wisc.edu/files/2023/07/Perennial_Pathways-Planting_Tree_Crops-1-2.pdf)
- 1890 Agroforestry Consortium, *Sustainable Agroforestry Practices in the Southeastern United States* (2015), p. 13, 74. [PDF](https://www.tuskegee.edu/academics/colleges-schools/caens/TUCEP/Livestock-program/agroforestry-training-handbook-2015-compressed.pdf)
- Ben Stallings, "Notes from Mark Shepard's Restoration Agriculture class" (Aug 2014). Second-hand. [Web page](https://www.interdependentweb.com/es/node/27)
- Repo pages: [learn/05](../learn/05-soil-and-water.md), [learn/06](../learn/06-middle-tennessee.md), [learn/07](../learn/07-design-process.md).
