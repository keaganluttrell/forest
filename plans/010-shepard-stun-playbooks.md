# 010: Rework playbooks 00–02a after a review from Shepard's side

**Status:** done
**Size:** medium (docs only)

## Goal
Revise playbooks 00, 01, 02 and 02a to match Keagan's ten decisions (below). The changes: start as big as the land allows; water and keyline come first; plant hardy stock and plenty of it; run STUN with no herbicide, no weeding schedule and no watering after planting day; bring animals in when the system can take them. Every new claim cites a page or section of a source listed under Sources. Where the evidence for keyline is weak, the playbook says so.

## Out of scope
- Writing playbooks 03 (establishment years) and 04 (adding livestock). That's plan 011. Here, 02 only points to 04.
- Any code, sim or test change. Decision 4 is a doc note only.
- Catalog changes. American hazelnut was just added (commit d7efede). Oak and hickory are still missing even though the biome step points to them. That's a follow-up.
- Yields, stocking rates, acreage targets and prices (VISION.md, plan 009). Leave the nursery's prices and stock counts out.
- Rewriting `learn/05` watering advice. Only the one-line pointer from decision 11 is in scope.

## Type changes
None.

## Steps
Rules for the text are the same as plan 009. Cite every factual claim to a source below or a repo page, and fill no gaps from memory. Mark Keagan's own choices as **"Our choice:"** so they don't read as citations. Savanna and Tuskegee practices (spraying, weekly watering, weeding, 3–4 years without livestock, east–west rows) may appear only as labeled contrasts. Don't repeat the Shepard notes' "white mulberry" line (it's invasive) or the "profitable since year 1" claim.

1. **`playbooks/00-choose-land.md`**
   - At the desk, look up the property's Level IV ecoregion (EPA poster) and link to 01's biome step.
   - On the land, look for keypoints: wet or green spots, and where tight contour lines start to spread out *(Stallings)*. Note any sinkholes.
   - Ponds in karst: ask the neighbors whether their ponds hold water. AH 590 calls this "the best clue" on limestone *(AH 590 p. 24)*.
   - Slope: on 15–35% slopes, Savanna recommends contour or keyline planting *(Savanna p. 15)*.
   - In "Done when", replace "one block that could be planted the first winter" with: you know where water collects, and roughly where the keypoint(s) are.
2. **`playbooks/01-goals-and-first-look.md`**
   - **Size (decision 1).** Remove "choose one small block" and the "one first block doesn't wait" split. Quote both lines: "Forget starting small…" and "'large' is relative to what crop you're growing" *(Stallings)*. Our choice: start as big as the property allows. There are no loans and this isn't the only income, so Shepard's bankruptcy line isn't a risk here.
   - **Biome and keystone species (decision 7).** New section, written as steps:
     1. Find the Level IV ecoregion. There are five in Middle TN (71e–71i).
     2. Read its potential natural vegetation from the EPA table.
     3. Visit a reference natural area: May Prairie for Highland Rim barrens, or the Stones River cedar glades for the Inner Basin.
     4. Walk the land and its fencerows for oaks, hickories, black walnut, persimmon and redcedar. Use them as indicators *(Stallings: "Use as indicator species"; Savanna p. 17 existing vegetation, with its caveat)*.
     5. Choose the overstory analog from Shepard's oak, hickory and walnut lists *(Stallings)*.
     Say that the catalog has no oak or hickory yet. Tallamy's "keystone plants" (resources/fauna.md) mean something different: caterpillar hosts. Link that list only as a related one.
   - **Order of work.** Keep Shepard's order. Add Yeomans' scale of permanence *(Challenge of Landscape ch. IV; Stallings)*.
   - **Water and keyline (decision 2).** Before the first planting:
     - Find the keypoint. Yeomans defines it as the point where a valley's steep head meets its flatter floor *(Challenge ch. VI)*. Mark the keyline through it.
     - Lay the rows parallel to the keyline *(Savanna p. 16; Challenge ch. VI)*. Keep row grade inside NRCS 331 limits, and send runoff to stable outlets. On slow-draining soils, give rows at least 0.2% grade *(NRCS 331)*.
     - Put trees on berms where there's too much water, in ditches where there's too little, and mid-slope as a compromise *(Stallings)*. Link learn/06 on fragipan.
     - Ponds and swales are optional. In adequate rainfall, "complex systems of ponds and channels may not be required" *(Savanna p. 16)*. If you build ponds, start at the top and work down *(Stallings)*. Do the karst checks first *(AH 590 p. 24; TDEC UIC guidance: an altered sinkhole is a Class V well that needs authorization)*.
     - Add a three-line "What the evidence says" box, using the findings under Sources (a).
   - Plant the first winter as much as the keyline layout covers. Keep observing everything else (learn/07).
3. **`playbooks/02-first-planting.md`**
   - Retitle the one-liner from "one block" to "what the keyline layout covers".
   - **Row direction.** Rows follow the keyline or contour, never east–west by default. "Row orientation: water is more important than sun" *(Stallings)*. Contrast: Savanna p. 60 and Tuskegee p. 13 favor east–west on flat ground.
   - **Plant sources (decision 3).** New section. Our choice: whatever gives hardy survivors.
     - TN Division of Forestry East Tennessee Nursery: bulk native seedlings, grown from seed collected within 50 miles of TN's borders. Orders run Sept 1 to Mar 15. Some species sell in lots of 25. Name species, not prices or stock *(TDF 2026)*.
     - Savanna: state forestry stock has limited fruit and nut choices, and ordering extra is normal *(Savanna p. 62)*. Seed doesn't grow true to type, and it delays harvest 1–2 years *(Savanna p. 63)*.
     - Shepard: plant seeds "as many as you can get your hands on", and "plant every variety and keep the ones suited" *(Stallings)*. Overplant to cover expected losses.
   - **Sim note (decision 4).** Crowding warnings are expected when you plant tight on purpose to thin later *(Stallings; Savanna p. 60 fig. 7.7)*. Add the same sentence to `learn/08-modeling.md` under Crowding.
   - **Prep, no herbicide (decision 8).**
     - Sheet mulch the row strips or planting spots the fall before (learn/05).
     - Keyline-subsoil the rows only if the holes from 00 show a compacted layer. Do it when the soil is dry, about 1 in. below the layer *(NRCS 324)*. Tuskegee gives 18–24 in. *(Tuskegee p. 13)*.
     - Contrast: Savanna p. 73 sprays or strip-tills, and Tuskegee p. 13 band-sprays.
   - **Plant Feb–Mar** (learn/07). Winter and spring rains do the rest (learn/05, learn/06). Water each tree in once on planting day *(Savanna p. 77)*. Our choice: never water after that. Contrast: Savanna's weekly watering *(p. 77)*.
   - **Protect.**
     - Tubes or guards *(Savanna p. 77)*.
     - Deer fence, or eggs and water sprayed on the trees *(Stallings)*.
     - Comfrey and daffodils under the trees against grass and rodents *(Stallings)*. Comfrey is in the catalog; link its cautions. Daffodil is toxic to dogs, cats and horses *(ASPCA)*.
   - **First season.** Our choice: no scheduled weeding and no watering. Journal deaths by variety.
   - **Alleys (decision 5).** One line: an open question for later, with optional uses (garden, hay, grass) *(Tuskegee p. 13; Savanna p. 59)*.
   - **Animals (decision 6).** Replace "keep livestock out 3–4 years" with: animals come in when the system can take them, and some disturbance is wanted. One possible order is chickens, then pigs, then cattle (our choice). Point to 04, not yet written. Keep the cited damage risks: Tuskegee p. 13 (about 3–4 years to get tall enough), p. 42 (chickens' scratching hurts roots) and p. 74 (graze only once trees resist). Shepard: move livestock before they do damage *(Stallings)*.
4. **`playbooks/02a-prepped-trial-block.md`** (decision 9)
   - Compare Savanna's long prep against a keyline-subsoiled plant-now block.
   - Both blocks get the same plants and the same STUN aftercare, so prep is the only difference.
   - Use Savanna's organic path only, and mention its herbicide path as a contrast.
   - Add an erosion warning for bare tilled ground. Quote "A drop of water hitting exposed soil is (arguably) the most destructive force there is" *(Stallings)*. Add Savanna p. 72: gently sloping ground only, and cover bare ground.
   - Add "soil washed off" to Watch for.
5. **`playbooks/README.md`**
   - Rewrite the bias paragraph.
   - Rewrite stage map rows 02 and 02a (no "one block") and row 04 ("when the system can take them").
   - Add the new short source names.
6. **`resources/`**
   - `people-and-books.md`:
     - A Yeomans entry: *Challenge of Landscape* and *The City Forest* (free, with permission); *Water for Every Farm* (paid).
     - Under Shepard: the Wisconsin Life STUN quote, and *Water for Any Farm* (2018, not read).
   - `organizations.md`: a TN Division of Forestry East Tennessee Nursery entry.
7. `npm run verify`, then the `verify` agent with this plan and the changed files. The agent checks every citation against Sources.

## Sources
Local copies are under `/private/tmp/claude-501/-Users-keagan-personal-forest/7c484371-fb19-42f4-9a6e-ded58176c97b/scratchpad/` (below: `SP/`). Pages are printed page numbers. Everything was checked 2026-12-03.

**Already in use (plan 009):**
- **Savanna**, *Perennial Pathways* (2018, CC BY-NC-SA 4.0), `SP/pdfs/pathways.txt`. New pages:
  - p. 15: slope table, "15-35% Contour or Keyline planting recommended".
  - p. 16: earthworks have "mixed results, and there is very little scientific literature"; heavy machinery risks compaction; earthworks are hard to change once trees are in; keyline definition; "In areas that receive adequate rainfall, complex systems of ponds and channels may not be required"; keyline keeps alleys an equal width; a keyline plow "may help break up compaction".
  - p. 17: contour rows give uneven alleys, and keyline keeps them uniform; existing vegetation as a guide, "not foolproof".
  - p. 60: row orientation (contour or keyline on slopes; east–west on flat ground); fig. 7.7 plant dense, then thin.
  - p. 62: "Some state forestry departments offer inexpensive bareroot stock… selection of fruit and nut trees may be limited"; ordering more than you need.
  - p. 63: seed doesn't grow true to type; it delays harvest 1–2 years; seedlings vary.
  - p. 77 step 6: "Water each tree at planting and weekly after that". The planting-day watering is cited; the weekly part is the contrast.
- **Tuskegee** (2015) p. 11–13, 42, 74; **UMCA** steps 1–8. As in plan 009.
- **Stallings**, notes from Shepard's class (Aug 2014, second-hand; no license stated). `SP/verifier008/web/node27.txt`, https://www.interdependentweb.com/es/node/27. Used: biome and keystone species "Use as indicator species"; "Biome maps are all different! use them as a tool"; the oak, walnut, hickory and pine companion lists; keyline steps (keypoint, pond for a massive rainfall event, subsoil parallel to the swales); keypoint clues; ponds top-down; berm, ditch or mid-slope placement; "A drop of water hitting exposed soil…"; Whirlwind Farm subsoil anecdote (anecdote only); "Forget starting small…"; "'large' is relative…"; "plant as many as you can get your hands on"; "Plant every variety…"; "Row orientation: water is more important than sun"; daffodils and comfrey; eggs and water against deer; livestock "move them before they do damage"; Yeomans' scale of permanence.

**New:**
- **Wisconsin Life**, "Farmer Practices Restoration Agriculture" (Zac Schultz, WPR/PBS Wisconsin, Sept 9 2015; © all rights reserved; quote only). https://wisconsinlife.org/story/farmer-practices-restoration-agriculture/. Shepard: "My maintenance technique – I call it STUN, sheer utter total neglect." Also: "Why should we work and spend money… trying to keep something alive that wants to die." This is the only primary STUN quote found. Shepard's book isn't available here, so the specific STUN rules in 02 are Keagan's choices.
- **(a) Keyline evidence:**
  - **Yeomans**, *The Challenge of Landscape* (1958; "all rights reserved", hosted with Allan Yeomans' permission). https://yeomansplow.com.au/wp-content/uploads/2026/06/The-Challenge-of-Landscape-compressed.pdf, `SP/r010/yeomans/challenge-full.txt`. Ch. IV: the Keyline scale of permanence. Ch. VI: the keypoint is the "point of change between the steep head slope and the flatter valley floor slope"; keyline cultivation means plowing parallel to the keyline; the claim that erosion "is not a factor" is a practitioner claim and wasn't tested. The PDF has no original page numbers, so cite chapters.
  - **Yeomans**, *The City Forest* (1971; © P.A. Yeomans Pty., hosted with permission). https://yeomansplow.com.au/wp-content/uploads/2026/06/The-City-Forest.pdf. Front matter only; not used for claims.
  - *Water for Every Farm*: sold by Keyline Designs (keyline.com.au), no free copy. Not read.
  - Shepard, *Water for Any Farm* (Acres USA, 2018): not read.
  - **NRCS CPS 331**, Contour Orchard and Other Perennial Crops (Aug 2015; US government work, public domain). Archived copy: http://web.archive.org/web/20260115151648/https://www.nrcs.usda.gov/sites/default/files/2022-09/Contour_Orchard_and_Other_Perennial_Crops_331_CPS.pdf, `SP/r010/nrcs/cps331.txt`.
    - p. 1: purposes are less sheet and rill erosion, less sediment, and better infiltration.
    - p. 1: row grade at most half the slope, or 4% (10% with alley cover); at least 0.2% on hydrologic group C/D soils.
    - p. 2: stable outlets; "Following the level contour may not be desirable where slow drainage may increase disease problems"; alley ground cover raises infiltration.
  - **NRCS CPS 324**, Deep Tillage (Nov 2022; public domain). Archived copy: http://web.archive.org/web/20240702195828/https://www.nrcs.usda.gov/sites/default/files/2022-09/Deep_Tillage_324_CPS.pdf, `SP/r010/nrcs/cps324.txt`.
    - p. 1: till only where a restrictive layer exists, when soil is at 30–50% of field capacity, 1 in. below the layer.
    - p. 2: tillage "several inches deeper than the compacted layer does not promote increased yields".
  - **Duncan & Krawczyk**, *Keyline Water Management: Field Research & Education in the Capital Region* (BC Climate Action Initiative, 2018; no license stated). https://www.bcclimatechangeadaptation.ca/app/uploads/FI09-Keyline-Water-Management-CRD-2018-report.pdf, `SP/r010/bc/bc.txt`.
    - p. ii: "little scientific evidence to support keyline plowing specifically". One pass did not change drying rate, typical-rain infiltration, fall absorption or winter infiltration.
    - p. iii: it may raise topsoil moisture in summer and infiltration in big storms. Lasting decompaction showed only on coarse soils, not medium ones.
    - p. 3: summarizes Vermont 2010–11 (no significant soil effect except earthworms) and Ontario 2015–16 (mixed moisture, no gain in organic matter or yield).
    - p. 57: the benefit "appears small".
  - **Utemuratov et al.**, "Pasture cropping and keyline plow as strategies to mitigate compaction in clay soils in Vermont", *Agricultural & Environmental Letters* 10 (2025), doi:10.1002/ael2.70023, CC BY-NC-ND 4.0. Only the abstract was read (via Crossref); the full text returned 403. Over 3 years, the keyline plow gave the lowest penetration resistance at one site but varied more. A sudangrass cover mix was more consistent.
  - **Giambastiani et al.**, "Modelling the Effect of Keyline Practice on Soil Erosion Control", *Land* 12:100 (2023), CC BY 4.0. `SP/r010/mdpi/land.txt`. A GIS model of two Italian basins, called preliminary and qualitative, found less erosion. p. 2: farmer-reported gains came "by combining keyline design with additional… practices", and the authors "found few studies to verify its effectiveness".
  - **Ponce-Rodríguez et al.**, *Sustainability* 13:9982 (2021), CC BY. Only the abstract was read. Semi-arid Durango, Mexico: keyline held 5% more moisture and moved less sediment, with no difference in bean yield.
  - **Ponce-Rodríguez et al.**, *Biotecnia* 27 (2025), CC BY-NC-SA. Only the abstract was read. Rangeland: less erosion and more plant cover; phytomass P = 0.099.
  - **Glynwood SARE ONE17-303** (NY, 2017–19; © SARE). https://projects.sare.org/project-reports/one17-303/. A demonstration, not a controlled trial: observed better infiltration after keyline plowing; "take two years or more"; "inconclusive" long-term.
  - **Verdict for the text:**
    - Supported: rows on or near the contour for erosion control and infiltration (NRCS 331), even alley widths (Savanna), and subsoiling where a compacted layer exists (NRCS 324).
    - Mixed: keyline-plow decompaction and moisture effects. They're small, depend on soil texture, and were measured over short trials.
    - Not supported: soil-building or carbon gains, and yield gains.
    - Missing: no study from the humid Southeast or under tree crops.
- **(b) Biome:**
  - **Griffith, Omernik & Azevedo**, *Ecoregions of Tennessee* poster (USEPA/USGS 1998; public domain). Front: https://dmap-prod-oms-edc.s3.us-east-1.amazonaws.com/ORD/Ecoregions/tn/tn_front.pdf (`SP/r010/eco/epafront.txt`). Back table: https://store.usgs.gov/assets/MOD/StoreFiles/Ecoregion/21632_tn_back.pdf (`SP/r010/eco/tnback.txt`).
    - Region 71: oak-hickory, "with some areas of bluestem prairie and cedar glades".
    - 71e: oak-hickory with bluestem prairie; the Kentucky barrens extended into Stewart, Montgomery and Robertson counties; sinkholes.
    - 71f: cherty, acid soils, low to moderate fertility.
    - 71g: karst sinkholes between Sparta and McMinnville; springs; "Barrens and former prairie areas are now mostly oak thickets or pasture".
    - 71h: phosphatic limestone soils; oak-hickory.
    - 71i: shallow red soils; maple-oak-hickory-ash; cedar glades on Ordovician limestone; PNV "Oak-hickory forest; cedar glades (poverty grass, red cedar, winged elm, hackberry, oaks)".
  - TDEC, "Revision of Tennessee's Level IV Ecoregions" (Dec 2007). The 71e–71i names are unchanged.
  - **TDEC Division of Natural Areas, May Prairie** (tn.gov). Coffee County, Eastern Highland Rim. Little bluestem and tallgrass prairie (big bluestem, Indian grass, switchgrass) grading into oak barrens; prescribed burning. Saved: `SP/r010/tn/may-prairie.html`.
  - **NPS, Stones River NB, "Cedar Glades"** (public domain). https://home.nps.gov/stri/learn/nature/cedarglades.htm. Soil-depth zones: 0–2, 2–8, 8–12 and over 12 in. (cedar woods); eastern redcedar; "found primarily in middle Tennessee".
  - Could not load: the TDEC Cedars of Lebanon page (moved, 404). The EPA/600/R-97/022 report text wasn't found; the poster covers it.
- **(c) Karst:**
  - **NRCS Agriculture Handbook 590**, *Ponds—Planning, Design, Construction* (rev. Nov 1997; public domain). Copy: https://soiltesting.tamu.edu/soiltesting/wp-content/uploads/sites/13/2023/05/USDAPONDS.pdf, `SP/r010/karst/ah590.txt`.
    - p. 24: "Some limestone areas are especially hazardous as pond sites. Crevices, sinks, or channels… may empty the pond in a short time." The best clue is how neighbors' ponds have done; make soil borings.
    - p. 57: excavated ponds should avoid limestone with crevices or sinks.
    - p. 64: in cavernous limestone, sealing depends on the blanket.
  - **TDEC DWR, G-DWR-UIC-01**, "Regulation of karst features used for stormwater management under the UIC Class V injection well program" (Dec 8 2017; guidance). https://www.tn.gov/content/dam/tn/environment/water/policy-and-guidance/DWR-UIC-G-01-Regulation_of_Karst_for_Stormwater_Management-120817.pdf, `SP/r010/karst/tdec-karst.txt`. p. 1–2: "improved sinkholes" and modified recharge points are Class V wells, and need a permit or authorization. The UIC page lists form CN-1106.
  - Could not load: NRCS CPS 378 Pond (nrcs.usda.gov times out).
- **(d) Seedlings:**
  - **TN Dept. of Agriculture news**, "Division of Forestry Nursery Opens for Tree Seedling Orders Sept. 1" (Aug 31 2026). East Tennessee Nursery, Delano; orders Sept 1 2026 to Mar 15 2027; sold in bulk to individuals; "grown from seed collected within 50 miles of Tennessee's borders"; more than three dozen native species; cost-share programs for oak and hickory.
  - **Seedling store** (store.planttntrees.tn.gov, © 2026): order and pickup info, and inventory, checked 2026-12-03.
    - Orders are due by the 15th of the month before delivery. Free pickup Jan–Mar at coolers (East Tennessee Nursery, Cannon County, Cocke County, Pinson, Tennessee City, Westel).
    - Hazelnut sells in lots of 25; hybrid chestnut is limited to 25 per customer.
    - Species listed include white, bur, chinkapin and northern red oak; shagbark, shellbark and mockernut hickory; black walnut; persimmon; pawpaw; American hazelnut; elderberry; native wild plum; red mulberry; black chokeberry; native pecan; and hybrid chestnut. Many show "Out of Stock". Don't put stock or prices in the playbook.
- **ASPCA, Daffodil** (aspca.org). *Narcissus* spp. is toxic to dogs, cats and horses; the bulbs are most toxic. Neither daffodil nor comfrey is on the TN-IPC list in `SP/tnipc/list.csv` (fetched earlier this session). Re-check before citing.
- **Read but not citable:** Permaculture Apprentice and Action Ecology STUN posts (secondary, no Shepard quotes on practice). The Resilience.org 2013 post only expands the acronym.

## Done when
- [ ] `npm run verify` passes
- [ ] Tests added for: none (docs only)
- [ ] Docs updated: playbooks/ (README, 00, 01, 02, 02a), learn/05 (one line), learn/08 (one line), resources/people-and-books.md, resources/organizations.md
- [ ] No herbicide, scheduled weeding, post-planting watering, "small block", or east–west default left in the default path. `grep -n -i "spray\|herbicide\|weekly\|small block\|east–west" playbooks/` shows only labeled contrasts (and the eggs-and-water deer spray).
- [ ] `verify` agent: PASS, with every citation checked against Sources

## Decisions and changes
Keagan's decisions after a review from Shepard's side (final):
1. **Size:** start as big as the property allows. There are no loans and the farm isn't the only income, so "go bankrupt" isn't a risk here. Remove the "one small block" framing. Quote "Forget starting small…" and "'large' is relative to what crop you're growing".
2. **Keyline and water first**, as far as the literature supports. Rows go on contour or keyline, never east–west by default. "Row orientation: water is more important than sun."
3. **Plant sources:** whatever gives hardy survivors: nursery stock, bulk seedlings or seed. Overplanting is fine.
4. **Sim:** a doc note only. Crowding warnings are expected when you plant tight on purpose; no code change.
5. **Alleys:** an open question, with optional uses (garden, hay, grass). Not a priority.
6. **Animals:** they come in when the system can take them, not after a fixed 3–4 years. Some disturbance is wanted; a possible order is chickens, pigs, cattle. In 02, point to playbook 04 and keep the cited damage risks.
7. **Biome step:** real steps for Middle TN, using Shepard's method.
8. **STUN:** no herbicide in the default path. No scheduled weeding: sheet mulch at the start, then animals. One watering-in on planting day (Savanna p. 77), never after. Plant in Feb–Mar and plant extra for losses. Savanna and Tuskegee practices appear only as contrasts.
9. **02a:** compare long prep against a keyline-subsoiled plant-now block, and flag the erosion risk of bare tilled ground.
10. **Cheap tips:** comfrey and daffodils under the trees, and eggs and water sprayed against deer.
11. **learn/05:** add one line to its Water section saying the playbooks follow STUN (water in once on planting day, never after), pointing to 02. Keep its "water deeply in years 1–2" advice as the conventional option. (Open question 1, option a.)
12. **Ponds and swales:** optional, after the karst checks. The default is keyline row layout, plus subsoiling only where test holes find a compacted layer. (Open question 2, option a.)

## Open questions
None. Both were settled by decisions 11 and 12 (Keagan: "go").
