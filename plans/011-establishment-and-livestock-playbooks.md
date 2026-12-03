# 011: Playbooks 03 (establishment years) and 04 (adding livestock)

**Status:** done
**Size:** medium (docs only)

## Goal
Write the two missing stages. **03** covers the first years after planting under STUN: checking survival, replacing losses from what lived, thinning tight plantings, journaling, and weeds once the sheet mulch breaks down. **04** covers bringing in chickens, then pigs, then cattle. Each animal comes in when its readiness signs show, not after a fixed number of years. Every claim cites a page or section from Sources, below.

## Out of scope
- Catalog changes. That includes adding oak, hickory or cattle, and adding `toxic-to` edges for comfrey or daffodil. Those are a separate decision.
- Any code, sim or test change.
- Stocking rates, birds per acre, paddock counts and prices. learn/10 explains why. Several sources give numbers (EM 9320, Fike, Hamilton, Tuskegee p. 74 #5); leave them out.
- Alleys. They stay an open question in 02.
- Sheep and goats as full sections (see open question 4).
- Fencing designs, handling facilities and breeding. Link to Savanna p. 45–46 and Tuskegee p. 42–48 only.

## Type changes
None.

## Steps
Use the text rules from plans 009 and 010:
- Cite every factual claim, and fill no gaps from memory.
- Mark Keagan's choices as **"Our choice:"**.
- Savanna, Tuskegee, WI DNR and Hamilton practices that conflict with STUN appear only as labeled contrasts: herbicide, scheduled weeding, watering, and fixed "3–4 years" waits.
- Patient tone, per VISION.md ("Observe, don't measure"). Signs are things you see on a walk, not instrument readings.

1. **`playbooks/03-establishment-years.md`** (from playbooks/TEMPLATE.md)
   - *When to use:* after 02. The stage ends when the trees are established enough for animals (the signs in 04), not after a set year. "Years 1–4" is a rough span.
   - *Survival checks:*
     - At leaf-out, note which trees leafed out.
     - Check again 4–5 months after planting, and again in the third growing season *(WI DNR)*.
     - Count live and dead row by row, the faster method *(WI DNR)*. Skip the plot sampling.
     - Note insect, disease, animal and weed problems while you walk *(WI DNR)*.
     - Drought deaths are accepted (02, our choice). Tuskegee: some sites need irrigation only the first year or two, and "if irrigation is not an option", choose plants that will grow in your climate *(Tuskegee p. 104)*.
   - *Replace losses:*
     - Replant when survival falls short of your goal *(NRCS 612 KY p. 7)*.
     - **Our choice:** replant with more of the varieties that lived. Shepard: "Plant every variety and keep the ones suited to your location" *(Stallings)*.
     - Seed from survivors won't grow true to type *(Savanna p. 63)*.
     - Order in fall and replant Feb–Mar. Link to 02's sources and planting steps.
   - *Thinning tight plantings:*
     - In years 1–4, mostly remove dead and clearly weak trees *(Stallings "thin out the less ideal ones"; Savanna p. 27, 30 "under-performing")*.
     - The main thinning comes "when the trees become crowded" *(Savanna p. 27)*, often on the diagonal *(Savanna p. 60, fig. 7.7)*. Usually after this stage.
     - Re-run the sim on what's actually in the ground (link learn/08 Crowding).
   - *Protection upkeep:*
     - Inspect shelters, and fix or remove ones that no longer work *(NRCS 612 KY p. 7)*.
     - Mice nest in tubes but not in wire guards *(Savanna p. 80)*.
     - Tubed trees grow faster at first; unsheltered trees catch up if they aren't browsed *(Savanna p. 80)*.
   - *Weeds after the mulch breaks down:*
     - Savanna's "spectrum of intervention" names dense planting with minimal weed control, letting genetics self-select, as one valid strategy. It cites Shepard *(Savanna p. 84)*. That's our path.
     - Contrast: weed control "very important for the first three to five years" *(Savanna p. 84)*; at least three seasons, often with herbicide *(WI DNR)*.
     - Perennial weeds push through organic mulch and creep in from the sides *(Savanna p. 85)*.
     - Animals give partial control only (EM 9320; see 04). Note where grass closes in on trees; send the chickens there first.
   - *Journal (Watch for):*
     - Per variety: leafed out, alive or dead, and the likely cause (deer, vole, drought, wet feet).
     - Bigger and greener, by eye.
     - Where water sits, and where weeds close in.
     - The 04 readiness signs.
     - What you replanted, with what.
     - Keep a map of which variety is where. Selling scion wood later needs "careful records of which varieties are where" *(Stallings)*.
     - Use the journal/README template.
   - *Done when:*
     - Each row has a journal record for each season.
     - Gaps are replanted or deliberately left.
     - `site.ts` matches the ground.
     - The first animal beyond chickens shows its readiness signs in 04.

2. **`playbooks/04-adding-livestock.md`**
   - *Before you start:*
     - Get hands-on experience first *(Savanna p. 41)*.
     - Water lines go in before trees if you can *(Savanna p. 46)*.
     - Every grazing animal is moved based on the forage, not a fixed schedule *(Savanna p. 44; Hamilton p. 45)*.
     - Graze rotationally, never continuously *(Tuskegee p. 61; Stallings)*.
     - Remove livestock in wet periods *(Tuskegee p. 60; Stallings)*, and use a small sacrifice area *(Savanna p. 87)*.
     - Ample forage and minerals cut browsing on trees *(Hamilton p. 25)*. Keep water and minerals away from new trees *(Fike p. 7)*.
     - Young or tree-eating animals browse most; remove them *(Hamilton p. 41; Tuskegee p. 41)*.
   - *Our choice:* the order is chickens, then pigs, then cattle. Some disturbance is wanted. Fike p. 7–8: "be willing to accept some damage", which matters less where heavy thinning is planned. That fits tight planting.
   - *One table, then a short section per animal.* Columns: damage · protection · ready when · move when.
     - **Chickens.**
       - Damage: scratching "could damage tree roots" *(Tuskegee p. 42)*; compaction, or eating leaves within reach, if left too long *(Savanna p. 41)*; predators *(Savanna p. 42; EM 9320 p. 5: layer losses near 37%, and electric netting didn't stop ground predators)*.
       - Protection: tubes are enough *(Savanna p. 78)*. Movable pens or netting *(Savanna p. 42; Tuskegee p. 48)*.
       - Ready: any stage. "One of the best ways to integrate livestock… while trees are getting established" *(Savanna p. 41; Tuskegee p. 42 "All stages")*.
       - Move: on "quicker rotations so that scratching does not do damage" *(Tuskegee p. 42)*. Move before bare soil or roots show (observe).
     - **Pigs.**
       - Damage: they "can completely root up young trees"; wallowing compacts the soil *(Savanna p. 42)*; "Too much time in one place can be devastating" *(Tuskegee p. 42)*. Root damage can take 5–10 years to show in the tree *(Orefice)*.
       - Protection: a sturdier wire cage with 2–3 stakes *(Savanna p. 78)*; keep the fence hot *(Tuskegee p. 42)*; nose rings are Shepard's option *(Stallings; open question 3)*.
       - Ready: food is on the ground. Bring them in for short periods when there's food to keep them busy *(Savanna p. 42)*, and only when mast is ample *(Orefice)*. "Harvest low-hanging apples; the pigs get the rest when they fall" *(Stallings)*.
       - Move: as soon as the food is gone or rooting starts. Orefice suggests about a day or less. Never in the wet.
     - **Cattle.**
       - Damage: they trample young trees and compact wet soil *(Tuskegee p. 41; Hamilton p. 41)*; rubbing and bending break leaders *(Tuskegee p. 59–60)*.
       - Protection:
         - Hay or leave the alleys until then *(Savanna p. 44; Tuskegee p. 13)*.
         - A single electric strand over the row *(Fike p. 4)*.
         - Cages with 2–3 stakes, or tubes on 6 ft T-posts with an extra stake against spinning *(Savanna p. 78, 80)*.
         - Repellents won't stop trampling or rubbing *(Fike p. 4)*.
       - Ready: leaders and top branches are above the cattle's reach, the stem has "a thick layer of bark", and it's strong enough not to bend or break when rubbed *(Tuskegee p. 60; Hamilton p. 25, 41)*. Contrast: the "3–4 years" is for southern pines *(Tuskegee p. 13; Hamilton p. 25)*.
       - Move: at 3 days at most, before trails and spot grazing form *(Hamilton p. 46; Tuskegee p. 60)*. Move sooner if trees show damage *(Tuskegee p. 74 #7; Stallings "move them before they do damage")*.
     - Say plainly: **no source gives a trunk caliper for hardwoods.** The signs are reach, bark and stem strength.
   - *Weeds:*
     - Broilers cut grass cover after nine weeks but not broadleaf weeds, and there was no difference after a year. Mulch after the birds gave longer-term control *(EM 9320 p. 5–6)*.
     - Hogs controlled orchard weeds in one study *(Savanna p. 43)*.
     - Livestock "consume weeds" *(Hamilton p. 40)*; grazing reduces mechanical or chemical weed control *(Tuskegee p. 2; AF1001 p. 5)*.
     - NRCS lists "livestock grazing with protection for plantings" for invasive control *(NRCS 612 KY p. 6)*.
     - Partial control only (learn/10).
   - *Plants under the trees: toxicity.*
     - **Daffodil (*Narcissus*):**
       - "Can cause poisoning in cattle". All parts, especially the bulbs *(Alberta Agriculture)*.
       - Also toxic to dogs, cats and horses *(ASPCA)*.
       - Chickens and pigs: no extension or vet source found. Cornell's livestock database has no *Narcissus* entry (checked 2026-12-03).
     - **Comfrey (*S. × uplandicum*, the catalog's):**
       - Feedipedia calls it a toxic plant. Its pyrrolizidine alkaloids "cause acute necrosis of liver and lungs in cattle and horses". Its fresh leaves are palatable to pigs and poultry. Grazing stock don't relish it, because of the hairy leaves *(Feedipedia)*.
       - Merck, for PA plants in general (it doesn't name comfrey): cattle and pigs are among the most susceptible, young animals most of all, and signs can lag weeks to months.
       - Handling: open question 2.
   - *Done when:* each animal brought in has a journal entry with the signs you saw, and the date it came in and moved.
3. **`playbooks/02-first-planting.md`**
   - Replace "[04]… (not written yet)" with a link to 04.
   - Replace the daffodil line "wasn't checked; do that before playbook 04" with a pointer to 04's toxicity section.
   - Point "Journal deaths by variety" to 03.
4. **`playbooks/README.md`**
   - Stage map: 03 and 04 become `written`. 03: "The first years under STUN: survival checks, replanting from what lived, thinning, journaling, weeds after the mulch". 04: "Chickens, then pigs, then cattle, each when its signs show: damage, protection, when to move, toxic plants".
   - "Have land?": add "then 03 and 04".
   - Add the new short source names: Hamilton, Fike, EM 9320, Orefice, Feedipedia, Merck, Alberta Agriculture, NRCS 612 (KY), WI DNR, AF1001.
5. **`learn/10-livestock.md`**
   - *Young trees:* add one line linking to playbook 04 for the readiness signs and protection.
   - *What's sourced:* add one line. Playbook 04 cites comfrey (Feedipedia) and daffodil (Alberta) toxicity; the catalog doesn't record them yet.
6. **`resources/fauna.md`** (Livestock section)
   - Add short entries for Hamilton, Fike, Orefice, Merck and Alberta.
   - Extend Feedipedia's "Use it for" to comfrey.
7. `npm run verify`, then the `verify` agent with this plan and the changed files. The agent checks each citation against the local copies.

## Sources
Local copies are under `SP/` = `/private/tmp/claude-501/-Users-keagan-personal-forest/7c484371-fb19-42f4-9a6e-ded58176c97b/scratchpad/`. New ones are in `SP/r011/<source>/`. Pages are printed page numbers. Everything was checked 2026-12-03.

**Page lookup.** Split each text file on form feeds and count records from 1, so `awk 'BEGIN{RS="\f"} NR==n'` gives record n:
- Savanna: printed page = record − 1.
- Tuskegee: printed page = record − 18.
- Hamilton, EM 9320 and NRCS 612 KY: printed page = record.
- Fike: PDF page = record (no printed numbers).

The brief's "chunk N" and "chunk − 17" were 0-based counts; they agree with this.

| Short name | Source (license) | Local copy | Pages used |
|---|---|---|---|
| Savanna | *Perennial Pathways* (2018, CC BY-NC-SA 4.0) | `SP/pdfs/pathways.txt` | 27, 30, 41–46, 59–60, 63, 78, 80, 84–85, 87 |
| Tuskegee | 1890 Consortium handbook (2015; no license, summarize) | `SP/dl/tusk/h.txt` | 2, 13, 41, 42 (Table 4.1), 48, 59–61, 74, 104 |
| Stallings | Shepard class notes (2014, second-hand) | `SP/verifier008/web/node27.txt` | lines quoted above, plus "Remove livestock during wet periods", "mob-stocked rotational", and "Add livestock: all types together" |
| Hamilton | Hamilton (ed.), *Silvopasture: Establishment & management principles for pine forests in the Southeastern US* (USDA NAC, Feb 2008; no license stated). https://fs.usda.gov/nac/assets/documents/morepublications/silvopasturehandbook.pdf | `SP/r011/hamilton/` | 25, 40, 41, 45, 46 |
| Fike | Fike, Buergler, Burger & Kallenbach, "Considerations for establishing and managing silvopastures", *Forage and Grazinglands* (2004), doi:10.1094/FG-2004-1209-01-RV (© Plant Management Network; quote only). VT copy: https://ext.vt.edu/content/dam/ext_vt_edu/topics/agriculture/silvopasture/files/silvopastures-considerations.pdf | `SP/r011/vtsilvo/` | 4, 7–8 |
| EM 9320 | Miller, Witmer & Brewer, *Chicken Tractors* (Oregon State, 2021; © OSU). https://extension.oregonstate.edu/sites/default/files/documents/em9320.pdf | `SP/r011/em9320/` | 1, 5, 6 |
| Orefice | Joseph Orefice, "Pigs 'n Trees" (Cornell Small Farms, Jan 2016; © all rights reserved). https://smallfarms.cornell.edu/2016/01/pigs-n-trees | `SP/r011/cornell-pigs/page.txt` | root damage shows in 5–10 yrs; rotations "1 day or less"; only "when there is ample mast" |
| NRCS 612 KY | NRCS CPS 612 Tree/Shrub Establishment, Kentucky (Jan 2025; public domain). https://efotg.sc.egov.usda.gov/api/CPSFile/48672/612_KY_CPS_Tree-Shrub_Establishment_2025_pdf | `SP/r011/nrcs612ky/` | 6, 7 |
| WI DNR | Wisconsin DNR, "Tree planting: care" (state page; no license stated). https://dnr.wisconsin.gov/topic/TreePlanting/care.html | `SP/r011/widnr/care.txt` | monitoring and survival-count paragraphs; weed control paragraph (contrast) |
| AF1001 | UMCA, *Agroforestry: An Integration of Land Use Practices* | `SP/af1001/af.txt` | 5 |
| Feedipedia | Tran G. 2015, "Russian comfrey (*Symphytum × uplandicum*)", node 92 (non-commercial use with attribution). https://www.feedipedia.org/node/92 | `SP/r011/feedipedia-comfrey/page.txt` | description, potential constraints, ruminants, pigs |
| Merck | Bildfell, "Pyrrolizidine Alkaloidosis in Animals", *Merck Veterinary Manual* (© Merck; quote only). https://www.merckvetmanual.com/toxicology/pyrrolizidine-alkaloidosis/pyrrolizidine-alkaloidosis-in-animals | `SP/r011/merck-pa/page.txt` | species susceptibility; chronic course |
| Alberta Agriculture | "Poisonous Outdoor Plants – Garden Plants: Flowers", Agdex 13351 (Govt of Alberta, web Nov 22 2010; © Alberta). https://www1.agric.gov.ab.ca/$department/deptdocs.nsf/all/agdex13351 | `SP/r011/alberta/agdex13351.txt` | Daffodil, Narcissus entry |
| ASPCA | "Daffodil" (already cited in 02) | `SP/r010/aspca/daffodil.html` | |
| Cornell PP | Cornell Animal Science, "Plants Poisonous to Livestock" database | `SP/r011/cornell-pp/` | absence only: no *Narcissus* or *Symphytum* rows by scientific or common name; the search works (Senecio returns rows) |

**Read but not cited:**
- SARE FS23-356 (NC pig silvopasture). It converts mature woods, and tree damage wasn't measured.
- NE SARE FNE23-053 (pigs clearing woods; not young trees).
- NC State Plant Toolbox *Narcissus* and comfrey pages (no livestock species named).
- UK Forestry Commission pigs page (wild boar, UK).
- Forum and nursery posts (scratch tests, chickens digging mulch, a "<2 in. trunks lost" anecdote).
- The SARE FNC18-1140 page and OSU's `pp_comfrey` and PA sheets returned 404. The Newfoundland livestock list was blocked.

## Done when
- [ ] `npm run verify` passes
- [ ] Tests added for: none (docs only)
- [ ] Docs updated: playbooks/03 and 04 (new); playbooks/02 and README; learn/10 (two lines); resources/fauna.md
- [ ] `grep -n -i "herbicide\|spray\|weekly\|3–4 years\|three to four" playbooks/03-* playbooks/04-*` shows only labeled contrasts
- [ ] No stocking rate, birds-per-acre or paddock count in 03 or 04
- [ ] 02 no longer says toxicity "wasn't checked" or that 04 is "not written yet"
- [ ] `verify` agent: PASS, with every citation checked against the local copies

## Decisions and changes
Keagan approved the plan and all five recommendations ("go"):
1. **Re-mulch:** (b). Mulch once behind a chicken pass where grass is closing in, with no schedule.
2. **Comfrey and daffodils:** (a), then changed by Keagan after the build: fence the strips off while any animals are in, chickens included.
3. **Pig nose rings:** (a). Mention them as Shepard's option; short stays are the default.
4. **Sheep:** (a). One short note in 04 that links learn/10.
5. **Order:** (a). Chickens, pigs, cattle is our default; each animal is gated by its own signs, so the order can flip.

## Open questions
None. All five were settled above. The original options are kept below for the record.

1. **Re-mulch when the sheet mulch breaks down?**
   - Precedent: EM 9320 p. 6 found mulching after the chickens moved on gave longer-term weed control. Savanna p. 84–85 mulches and weeds on a schedule. Shepard relies on comfrey and daffodils under the trees.
   - Recommendation: (b). It's one input, used only where the animals have just been.
   - Options:
     - (a) No re-mulch; animals, comfrey and daffodils only. Purest STUN, but grass may close in.
     - (b) Mulch once behind a chicken pass, where grass is closing in, with no schedule.
     - (c) Re-mulch every year. A contrast only; it breaks STUN.
2. **Comfrey and daffodils where pigs and cattle graze?**
   - Precedent: Feedipedia says comfrey is toxic and palatable to pigs and poultry. Merck says PA poisoning is chronic and cumulative, and that animals usually avoid these plants unless drought or lush pasture changes that. Alberta lists daffodil as a cattle poison. No source covers chickens or pigs and daffodil.
   - Recommendation: (a). Chickens can pass through.
   - Options:
     - (a) Fence comfrey and daffodil strips off while pigs or cattle are in. Costs fence work.
     - (b) Plant them only in rows that pigs and cattle never enter.
     - (c) Rely on ample forage and avoidance. Cheapest, with an untested risk.
3. **Pig nose rings?**
   - Precedent: Shepard rings pigs so they can graze without rooting *(Stallings)*. Savanna and Orefice control rooting with short stays when food is on the ground instead.
   - Recommendation: (a). Some rooting is the wanted disturbance.
   - Options:
     - (a) Mention rings as Shepard's option, but default to short stays.
     - (b) Make rings the default.
     - (c) Leave them out.
4. **Sheep in 04?**
   - Precedent: VISION.md lists sheep, and the catalog has sheep and the walnut–clover pattern. Savanna p. 43 says sheep in tubes are "unlikely to damage" trees.
   - Recommendation: (a). It costs about 3 lines and closes an obvious gap.
   - Options:
     - (a) One short note: sheep sit between chickens and cattle for risk; link learn/10.
     - (b) Keep to chickens, pigs and cattle.
     - (c) Give sheep a full section.
5. **Is the order fixed?**
   - Precedent: the sources gate each animal on its own sign. Pigs need food on the ground; cattle need trees above their reach. So pigs could come before or after cattle on a given site.
   - Recommendation: (a). It keeps Keagan's order and stays true to the sources.
   - Options:
     - (a) Keep chickens, pigs, cattle as our default, with each one gated by its signs, so the order can flip.
     - (b) Make the order strict.
