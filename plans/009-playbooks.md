# 009: Playbooks: numbered runbooks for starting a farm

**Status:** done
**Size:** medium (docs only)

## Goal
Add a `playbooks/` folder: numbered, step-by-step runbooks by stage, so Keagan can open one folder and see what to do next. `learn/` says why things work. `playbooks/` says what to do, in order. The first slice covers getting started: choosing land, goals and a first look, the first planting, and an optional prepped trial block. It follows Mark Shepard: plant soon, with the minimum prep that gives trees a fair start, and learn from it.

## Out of scope
- Code, sim, catalog, and site changes.
- Playbooks for later stages (03 establishment years, 04 adding livestock). The README lists them as "not written yet".
- UMCA's market steps (SWOT, Porter's Five Forces, pricing). Not needed until a farm stand is on the table (VISION.md).
- Stocking rates, yields, acreage targets, and prices (VISION.md).

## Type changes
None.

## Naming
- `NN-name.md`, numbered by stage, starting at `00`.
- An optional playbook takes its stage's number plus a letter, e.g. `02a-prepped-trial-block.md`, so it sorts next to its stage. (Approved by Keagan.)

## Steps
1. `playbooks/TEMPLATE.md` with these sections: **When to use**, **Before you start**, **Steps** (a checklist with Middle TN timing), **Watch for** (what to notice and journal), **Done when**, **Sources**.
2. `playbooks/README.md`: what playbooks are (vs. `learn/`), the naming rule, and a stage map. Rows: 00, 01, 02, 02a (written); 03 establishment years and 04 adding livestock (not written yet, with one line each on what they'll cover). Say plainly where to start.
3. `playbooks/00-choose-land.md`: judging a property before buying. Site assessment checklist (Savanna p. 9; UMCA steps 3–8), soils and Middle TN regions (link `learn/05`, `learn/06`, `resources/flora.md#soil`), slope vs. animals and equipment access (Tuskegee p. 11), existing pasture or hayfield is a good start (Tuskegee p. 12), ask ASD/NRCS for a site visit.
4. `playbooks/01-goals-and-first-look.md`: goals and personal resources (UMCA steps 1–2; Whole Farm Planning's four steps via Savanna p. 51; Holistic Management named), "grow what will grow, grow what you love, and grow what you can sell" (Savanna p. 4), Shepard's order (biome and keystone species, then earthworks and water, then woody polycultures, then fences and roads), first walk of the land (link `learn/07` step 1). Resolve the tension: keep observing for a year before the *whole-farm* layout, but don't wait a year to plant a first block.
5. `playbooks/02-first-planting.md`: the plant-now playbook. Pick a first block; choose plants with `npm run catalog` and check the block with `npm run sim`; row-only prep (Savanna p. 73 strip-till or spray 2–3 ft rows two weeks before planting; Tuskegee p. 12–13 band-spray or scalp rows, subsoil 18–24 in. on a hardpan, contour on slopes); plant dormant bare-root (learn/07: Feb–Mar is the best window here; Tuskegee: Nov–mid-Mar); planting how-to and first-season water (Savanna p. 74–77); protect (tubes, deer fence, rodent guards: Savanna p. 9); weed control in rows, mow or hay the alleys (Tuskegee p. 13); keep livestock out until trees are tall enough, about 3–4 years (Tuskegee p. 13); Shepard: plant many varieties close and keep what thrives. Mention late frost (learn/06) for siting early bloomers.
6. `playbooks/02a-prepped-trial-block.md`: optional. One block prepared the long way, to compare against 02. Savanna's at-a-glance scenario (p. 72–73) summarized by year: year 1 earthmoving; year 2 tillage, subsoil, weed control, summer cover crop, fall rye; year 3 frost-seed clover, mow, plant. Savanna calls 2–3 years "for best results" (p. 66). What to compare in the journal: survival, growth, weeds. Plain observation, not a measurement program (VISION.md).
7. `resources/`:
   - `organizations.md`: under Savanna Institute, add *Perennial Pathways* (2018, CC BY-NC-SA 4.0). Under UMCA, add the *Handbook for Agroforestry Planning and Design* (no license found: cite and summarize only). New entry for the **1890 Agroforestry Consortium / Tuskegee** handbook (Oct 2015, no license found, fit high). New entry for **Appalachian Sustainable Development** (TN, VA, NC; fit high).
   - `people-and-books.md`: under Shepard, add Ben Stallings' 2014 class notes as a second-hand source, labeled as such.
8. Links: root `README.md` (bullet plus Layout line), `learn/README.md` (pointer to playbooks), `learn/07-design-process.md` (one line: for farm scale, see playbooks).
9. `npm run verify`, then the `verify` agent.

## Sources (read in full or in the cited part)
Local text copies in the session scratchpad (`/private/tmp/claude-501/-Users-keagan-personal-forest/7c484371-fb19-42f4-9a6e-ded58176c97b/scratchpad/`):
- **Savanna Institute, *Perennial Pathways: Planting Tree Crops*** (Wilson, Lovell, Carter; 2018; CC BY-NC-SA 4.0). Text: `pdfs/pathways.txt`. URL: https://cropsandsoils.extension.wisc.edu/files/2023/07/Perennial_Pathways-Planting_Tree_Crops-1-2.pdf. Printed pages: p. 4 foreword ("grow what will grow, grow what you love, and grow what you can sell"); p. 9–10 the Planning and Establishment checklist; p. 51 goals and Whole Farm Planning's four steps; p. 59 early cash flow from alley crops, then forage and livestock as shade builds; p. 66 "start preparing two or three years in advance"; p. 72–73 the three-year site prep scenario, including the strip-till/spray option two weeks before planting; p. 76 spring planting "usually in March or April in the Midwest"; p. 94 model farms "invariably developed following unique, incremental paths".
- **UMCA, *Handbook for Agroforestry Planning and Design*** (Gold, Cernusca, Hall, eds.; no license found). Text: `pdfs/umca.txt`. URL: https://www.sare.org/wp-content/uploads/Handbook-for-Agroforestry-Planning-and-Design.pdf. 23 steps, p. 4. Steps 1–2 (objectives; personal resources: labor, equipment, livestock, plant material, other materials) p. 4–5; steps 3–8 site assessment; steps 22–23 five-year projection and yearly activity schedule.
- **1890 Agroforestry Consortium, *Sustainable Agroforestry Practices in the Southeastern United States: Training Handbook*** (ed. Uma Karki; Oct 2015; Southern SARE funded; no license found). Text: `dl/tusk/h.txt`. URL: https://www.tuskegee.edu/academics/colleges-schools/caens/TUCEP/Livestock-program/agroforestry-training-handbook-2015-compressed.pdf. Printed pages: p. 11 a steep slope may suit trees and forage "but not compatible with the animal component", and the site must allow site prep and equipment; p. 12–13 pasture conversion (band-spray or scalp rows, subsoil 18–24 in., east–west or on contour, plant "November to mid March", mow or hay between rows, livestock excluded about "three to four years"); p. 23 fruit and nut trees 20×20 to 40×40 ft; p. 42 chickens: "Predator food!", scratching can damage roots; p. 56 key points (electric fence, goats hardest to contain); p. 74 grazing key points (rotational, graze only once trees resist damage, keep 50% of leaf volume).
- **Appalachian Sustainable Development, "Increasing Adoption of Agroforestry in Tennessee & Beyond"** (Katie Commender, TN NRCS State Technical Committee, Feb 13 2024). Text: `dl/nrcs2/b.txt`. URL (Wayback): https://web.archive.org/web/20250330010321/https://www.nrcs.usda.gov/sites/default/files/2024-02/TN%20NRCS%20STC_Agroforestry_2.13.24.pdf. NRCS practice codes 311, 379, 381; site visits and conservation planning; part-time TN agroforester; silvopasture funding in TN, VA, NC (2024 figures; check before relying on them).
- **Ben Stallings, notes from Mark Shepard's Restoration Agriculture class** (Aug 2014; second-hand). URL: https://www.interdependentweb.com/es/node/27. Order: "Identify your biome & keystone species first", "Then do earthworks & water management", "Next establish edible woody polycultures", "Then fences & roads". "Put trees in the ground right away, soil will follow." "Plant every variety and keep the ones suited to your location." "prefer to start with tight spacing to try more genetic variants; thin out the less ideal ones". "Row orientation: water is more important than sun."

Rules for the text: cite every factual claim to one of these, or to an existing repo page. Don't repeat the class notes' "profitable since year 1" claim. No yields, stocking rates, or acreage targets. Short pages, plain language, Middle TN examples.

## Done when
- [ ] `npm run verify` passes
- [ ] Tests added for: none (docs only)
- [ ] Docs updated: playbooks/ (README, TEMPLATE, 00, 01, 02, 02a), resources/organizations.md, resources/people-and-books.md, README.md, learn/README.md, learn/07
- [ ] `verify` agent: PASS

## Decisions and changes
- Keagan: bias toward Shepard's plant-now approach. Long prep is optional and becomes a comparison block (02a).
- Keagan: name optional playbooks with a letter suffix (`02a-`).
- The NRCS deck "Agroforestry Opportunities for TN" (Wynn Miller, Nov 2024) couldn't be downloaded (the server blocks scripted fetches). It's left out until Keagan saves a copy.
