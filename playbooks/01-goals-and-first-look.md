# 01. Goals and a first look

Decide what the land is for, read its biome and its water, and lay out the keyline before the first planting.

## When to use

You have land (or a lease), and nothing is planted yet.

## Before you start

- Reread [VISION.md](../VISION.md). It is the goal statement for this project.
- Copy the example site: `cp -r sites/example-backyard sites/<name>`. Observations go in `sites/<name>/observations.md`.
- Have your notes from [00](00-choose-land.md): test holes, wet spots, sinkholes, likely keypoints.

## Steps

**Goals (first weeks)**

- [ ] Write down what you want from the land. Not only food or income: quality of life, family and community, and the land's health count too *(Savanna p. 51)*. Family food production is a fine main goal *(Savanna p. 52)*.
- [ ] Test each idea against one line: "grow what will grow, grow what you love, and grow what you can sell" *(Savanna p. 4)*.
- [ ] Pick one planning method and stick with it *(Savanna p. 51)*. Two named ones:
  - **Whole Farm Planning**, in four steps: set goals; inventory and assess the farm's resources; make and carry out an action plan; check progress toward the goals *(Savanna p. 51)*.
  - **Holistic Management**, Allan Savory's framework, first built for grazing *(Savanna p. 52)*.
- [ ] Expect the goals to change as you learn the land *(UMCA step 1, p. 5)*.

**Size**

- [ ] Shepard: "Forget starting small & building from success… Start as large as possible and take risks," and "'large' is relative to what crop you're growing" *(Shepard (Stallings))*.
- [ ] **Our choice:** start as big as the property allows. There are no loans and the farm isn't the only income, so Shepard's "worst that can happen is you go bankrupt" isn't a risk here.

**What you have (first weeks)**

- [ ] List your resources *(UMCA step 2, p. 5–6)*:
  - Labor: which months you're free and which you're not.
  - Equipment and buildings, down to hand tools.
  - Livestock you already have.
  - Plant material: your own seed, cuttings, or trees.
  - Other materials for mulch: sawdust, shavings, manure, straw. Here, add free arborist wood chips ([learn/05](../learn/05-soil-and-water.md#soil-grow-fungi-not-just-plants)).

**The order of work**

- [ ] Know Shepard's order for the whole farm *(Shepard (Stallings))*:
  1. Identify your biome and keystone species.
  2. Earthworks and water management.
  3. Edible woody polycultures (the trees and shrubs).
  4. Fences and roads.
- [ ] Behind it is Yeomans' Keyline scale of permanence. Plan the more permanent things first: climate, land shape, water supply, farm roads, trees, permanent buildings, subdivision fences, soil *(Yeomans ch. IV; Shepard (Stallings))*.

**Biome and keystone species (first months)**

1. [ ] Find the Level IV ecoregion on the EPA poster. Most of Middle TN sits in 71e–71i *(EPA poster)*.
2. [ ] Read its potential natural vegetation (PNV) from the poster's back table *(EPA poster)*:

   | Ecoregion | PNV and notes |
   |---|---|
   | 71e Western Pennyroyal Karst | Oak-hickory forest and bluestem prairie. The Kentucky barrens once reached into Stewart, Montgomery, and Robertson counties. Sinkholes are common. |
   | 71f Western Highland Rim | Oak-hickory forest. Soils are cherty, acid, and low to moderate in fertility. |
   | 71g Eastern Highland Rim | Mostly oak-hickory. Sinkholes between Sparta and McMinnville, and springs. "Barrens and former prairie areas are now mostly oak thickets or pasture and cropland." |
   | 71h Outer Nashville Basin | Mostly oak-hickory. Limestone soils high in phosphorus. |
   | 71i Inner Nashville Basin | "Oak-hickory forest; cedar glades (poverty grass, red cedar, winged elm, hackberry, oaks)". Shallow, redder soils. |

3. [ ] Visit a reference natural area to see the PNV in the flesh. For Highland Rim barrens: May Prairie State Natural Area, Coffee County, near Manchester. Little bluestem and tallgrass prairie (big bluestem, Indian grass, switchgrass) grades into oak barrens, managed with prescribed burning *(TDEC May Prairie)*. For the Inner Basin: a cedar glade. The glades sit mainly on the Inner Basin's limestones *(EPA poster)*.
4. [ ] Walk the land and its fencerows for oaks, hickories, black walnut, persimmon, and redcedar. Use what grows as indicator species *(Shepard (Stallings))*. What's already there hints at what will do well, but it's "not foolproof": a pioneer may just be hanging on *(Savanna p. 17)*. Shepard: "Biome maps are all different! use them as a tool" *(Shepard (Stallings))*.
5. [ ] Choose the overstory analog from Shepard's lists *(Shepard (Stallings))*:
   - **Oak**: apples, hazelnut, stone fruit, raspberry, grape, currant, gooseberry, forage, animals, fungi.
   - **Hickory**: *Prunus*, persimmon, pawpaw, berries, grape, fungi, forage, animals.
   - **Black walnut**: *Prunus*, berries, grapes, fungi, forage, livestock. Still run the sim's juglone check ([learn/08](../learn/08-modeling.md#design-checks)).

   The catalog has shiitake (on oak logs), oyster, and wine cap (in wood chips): `npm run catalog -- show shiitake`.

The catalog has white oak and shagbark hickory, and a guild for each (`npm run catalog -- check oak-guild`, `hickory-guild`). Middle TN stand-ins for Shepard's lists: black raspberry for raspberry, Missouri gooseberry for currant and gooseberry, summer grape or muscadine for grape, and American plum for stone fruit *(W895-B, W895-E, W895-F)*. Summer grape still needs disease management *(W895-E)*; muscadine is the lower-spray grape, but UT warns that winter cold can damage muscadines in the eastern, northern and higher parts of the state, and vines can be killed back below 10°F *(W895-E)*. UT rates black raspberry "Challenging to grow in many parts of TN" *(W895-B)*. Peaches and cherries are left out: UT says "Stone fruits are the most challenging fruit crops to grow in Tennessee", and they need a spray program *(W895-F)*. UT's stone fruits include plums, so watch the American plum too. Tallamy's "keystone plants" are a different idea: the native plants that host the most caterpillars. See [resources/fauna.md](../resources/fauna.md) for that related list.

**Water and keyline (before the first planting)**

- [ ] Find the keypoint. Yeomans defines it as the "point of change between the steep head slope and the flatter valley floor slope" of a valley. The keyline is the contour through it *(Yeomans ch. VI)*. Use the clues from [00](00-choose-land.md). If you don't own the main keypoint, use what you have *(Shepard (Stallings))*.
- [ ] Mark the keyline, and lay the tree rows parallel to it. Keyline rows keep the alleys an equal width, which makes mowing and moving livestock easier *(Savanna p. 16–17)*. Yeomans' keyline cultivation plows parallel to the keyline *(Yeomans ch. VI)*.
- [ ] Keep the row grade within NRCS limits: no more than half the slope, and no more than 4% (10% with cover in the alleys). On slow-draining soils (hydrologic groups C and D), give rows at least 0.2% grade *(NRCS 331 p. 1)*. Send runoff from the rows to a stable outlet *(NRCS 331 p. 2)*.
- [ ] Place trees by water: on berms where there's too much, in ditches where there's too little, and mid-slope as a compromise *(Shepard (Stallings))*. Fragipan soils perch water ([learn/06](../learn/06-middle-tennessee.md#landforms-and-soils)).
- [ ] **Ponds and swales are optional.** "In areas that receive adequate rainfall, complex systems of ponds and channels may not be required" *(Savanna p. 16)*. **Our choice:** the default is keyline rows, plus subsoiling only where test holes find a compacted layer ([02](02-first-planting.md)).
  - If you build ponds, do the karst checks first. On limestone, ask how neighbors' ponds have held and make soil borings *(AH 590 p. 24)*. In Tennessee, a sinkhole modified to take water (an "improved sinkhole") is a Class V injection well, and so is one that grading or pipes send runoff into. Those need a permit or authorization *(TDEC UIC p. 1–2, 4)*.
  - Then start at the top of the land and work down, or one rain can blow out the system *(Shepard (Stallings))*.

> **What the evidence says about keyline**
> - **Supported:** rows on or near the contour cut sheet and rill erosion and help water soak in *(NRCS 331 p. 1)*. Keyline keeps alleys even *(Savanna p. 17)*. Deep tillage is the NRCS practice for breaking up a restrictive layer, where one exists *(NRCS 324 p. 1)*.
> - **Mixed:** one pass of a keyline plow on BC pastures didn't change drying, typical-rain infiltration, or winter infiltration. It may help in big storms, and lasting decompaction showed up only on coarse soils, not medium ones. The benefit "appears small" *(BC keyline report p. ii–iii, 57)*. Farmers report "mixed results," and "there is very little scientific literature" *(Savanna p. 16)*.
> - **Not shown:** soil-building and yield gains. Vermont and Ontario pasture trials found no gain in organic matter, and Ontario none in grass yield *(BC keyline report p. 3)*, and reported gains came with other practices mixed in *(Giambastiani p. 2)*. None of these studies is from the humid Southeast or under tree crops.

**First walk (now, then every season)**

- [ ] Walk the land with the checklist in [learn/07 step 1](../learn/07-design-process.md#1-observe-ideally-for-a-full-year): sun, water, wind, soil, existing plants, frost pockets, access.
- [ ] Write the date and what you saw in `observations.md`.

## Plant what the keyline covers, and keep observing

- **Plant the first winter.** "Put trees in the ground right away, soil will follow" *(Shepard (Stallings))*. Take as much as the keyline layout covers to [02](02-first-planting.md).
- **Keep observing everything else.** Fences, buildings, and anything not yet laid out wait for a full year of watching ([learn/07](../learn/07-design-process.md#1-observe-ideally-for-a-full-year)).

## Watch for

- Which goals still feel right after a season on the land.
- Months when your labor is already spoken for. Don't plan planting for them.
- Where water runs and sits after a big rain. Check it against the keyline you marked.

## Done when

- [ ] Goals are written down, in a few lines.
- [ ] The resource list exists.
- [ ] You know your ecoregion and have chosen an overstory analog.
- [ ] The keypoint(s) and keyline are marked, and the rows are laid out for [02](02-first-planting.md).
- [ ] `observations.md` has a first entry.

## Sources

- Savanna Institute, *Perennial Pathways: Planting Tree Crops* (2018), p. 4, 16–17, 51–52. [PDF](https://cropsandsoils.extension.wisc.edu/files/2023/07/Perennial_Pathways-Planting_Tree_Crops-1-2.pdf)
- UMCA, *Handbook for Agroforestry Planning and Design*, steps 1–2, p. 4–6. [PDF](https://www.sare.org/wp-content/uploads/Handbook-for-Agroforestry-Planning-and-Design.pdf)
- Ben Stallings, "Notes from Mark Shepard's Restoration Agriculture class" (Aug 2014). Second-hand notes, not Shepard's own text. [Web page](https://www.interdependentweb.com/es/node/27)
- P. A. Yeomans, *The Challenge of Landscape* (1958), ch. IV and VI. The PDF has no original page numbers. [PDF](https://yeomansplow.com.au/wp-content/uploads/2026/06/The-Challenge-of-Landscape-compressed.pdf)
- Griffith, Omernik & Azevedo, *Ecoregions of Tennessee* poster (USEPA/USGS, 1998). [Front](https://dmap-prod-oms-edc.s3.us-east-1.amazonaws.com/ORD/Ecoregions/tn/tn_front.pdf) · [Back table](https://store.usgs.gov/assets/MOD/StoreFiles/Ecoregion/21632_tn_back.pdf)
- TDEC Division of Natural Areas, "May Prairie". [Web page](https://www.tn.gov/environment/natural-areas/what-we-do/sna/er/may-prairie.html)
- USDA NRCS, Conservation Practice Standard 331, *Contour Orchard and Other Perennial Crops* (Aug 2015), p. 1–2. [PDF (archived)](http://web.archive.org/web/20260115151648/https://www.nrcs.usda.gov/sites/default/files/2022-09/Contour_Orchard_and_Other_Perennial_Crops_331_CPS.pdf)
- USDA NRCS, Conservation Practice Standard 324, *Deep Tillage* (Nov 2022), p. 1. [PDF (archived)](http://web.archive.org/web/20240702195828/https://www.nrcs.usda.gov/sites/default/files/2022-09/Deep_Tillage_324_CPS.pdf)
- USDA NRCS, *Ponds: Planning, Design, Construction*, Agriculture Handbook 590 (rev. 1997), p. 24. [PDF](https://soiltesting.tamu.edu/soiltesting/wp-content/uploads/sites/13/2023/05/USDAPONDS.pdf)
- TDEC Division of Water Resources, G-DWR-UIC-01, "Regulation of karst features used for stormwater management under the UIC Class V injection well program" (Dec 2017), p. 1–2, 4. [PDF](https://www.tn.gov/content/dam/tn/environment/water/policy-and-guidance/DWR-UIC-G-01-Regulation_of_Karst_for_Stormwater_Management-120817.pdf)
- Duncan & Krawczyk, *Keyline Water Management: Field Research & Education in the Capital Region* (BC Climate Action Initiative, 2018), p. ii–iii, 3, 57. [PDF](https://www.bcclimatechangeadaptation.ca/app/uploads/FI09-Keyline-Water-Management-CRD-2018-report.pdf)
- Giambastiani et al., "Modelling the Effect of Keyline Practice on Soil Erosion Control", *Land* 12:100 (2023), p. 2. [Article](https://doi.org/10.3390/land12010100)
- UT Extension, *Selecting Caneberries for Residential Production in Tennessee* (W895-B), Table 1. [Web page](https://solutions.tennessee.edu/publication/W895B/)
- UT Extension, *Selecting Grapes for Residential Production in Tennessee* (W895-E), Tables 1–2. [Web page](https://solutions.tennessee.edu/publication/W895E/)
- UT Extension, *Selecting Peaches, Plums, and Cherries for Residential Production in Tennessee* (W895-F), p. 1–2. [Web page](https://solutions.tennessee.edu/publication/W895F/)
- Repo pages: [VISION.md](../VISION.md), [learn/05](../learn/05-soil-and-water.md), [learn/06](../learn/06-middle-tennessee.md), [learn/07](../learn/07-design-process.md), [learn/08](../learn/08-modeling.md), [resources/fauna.md](../resources/fauna.md).
