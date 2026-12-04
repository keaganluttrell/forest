# 015: Fungi in the catalog: shiitake, oyster, and wine cap

**Status:** done
**Size:** large (changes `Fungus`, `ProductKind`, and `RelationshipKind` in `src/domain/`)
**Order:** build after 013 and 014. They may touch `units.ts`, `relationships.ts`, and `vocabulary.ts`, so rebase onto them first.

## Goal
Shepard's oak, hickory, and walnut companion lists all include "fungi" (playbook 01, step 5; Stallings' notes, lines 55 and 81–83). The catalog has no fungi, and its seven layers can't hold them. This plan adds three cultivated mushrooms, with where they grow, so `npm run catalog -- show shiitake` works and white oak shows its shiitake link.

## Findings (planning, 2026-12-03)
- **`Fungus` already exists.** Plan 001 made `Unit = Plant | Animal | Fungus`, with `Fungus` having only `kind: "fungus"`. No catalog data uses it. `placePlantings` already rejects a fungus id as "not a plant (kind: fungus)". So the sim and the 3D view never see fungi.
- **Edible Forest Gardens: the book itself was not read.** The Internet Archive copy is lending-only (search-inside refused), and Google Books returned a captcha. Read instead: Jacke's own synopsis, which "parallels the contents of the two-volume book" (edibleforestgardens.com/about-forest-gardening):
  - "vegetation layers are only one of the architectural features important in forest garden design".
  - Mushrooms come up under food webs and guilds, not layers: "We can capture some of this energy for our own use by growing edible and medicinal mushrooms, most of which prefer shady conditions."
  - It never calls fungi a layer.
- **The "eighth layer" is a practitioner term.** NCAT ATTRA IP651 (2023): forest gardens "typically contain up to eight vertical layers of plants and fungi". Each case study lists a "Fungal Layer". One of them is Grow Enrichment, Two Rivers Park, Nashville (zone 7a), which lists wine cap.
- **GloBI has a term that fits wood-decay fungi.** In its interaction types list, `acquiresNutrientsFrom` is RO_0002457, the inverse of RO_0002469, "a material entity provides nutrition for an organism". GloBI's `eats` is RO_0002470, "consumes ... through a type of mouth", so it's wrong for fungi. `hostOf` is for a living host, and logs are dead. Checked on api.globalbioticinteractions.org and EBI OLS.
- **Extension sources cover cultivated species only.** None of them give wild-foraging guidance. Shepard: forest farming is "Mushrooms, flowers, medicinal plants. NOT wildcrafting" (Stallings, line 144).
- **Not read:** Virginia Tech ANR-329 (404 at both VT URLs) and Cornell's Stropharia method sheet (Wayback rate-limited). Don't cite either until it's been read.

## Modeling decision

| Option | What it touches | Trade-off |
|---|---|---|
| **A. New layer value** (`"fungal"`) | `Layer` and `layerTerms` (needs an EFG source we couldn't read), `Plant`, `WOODY`, site checks, sim scene, viewer | Fungi would become plants with height, spread, pollination, and zones. They have none of these. Every layer-keyed piece of code would need an exception. |
| **B. Use the existing `fungus` kind and give it fields** (recommended) | `Fungus`, `ProductKind`, one GloBI relationship kind, catalog validation, CLI `show` | Follows plan 001's union and plan 007's precedent (`Animal` got `livestock`). It also fits Jacke: layers are vegetation. The sim stays untouched. |
| C. A trait on plants (e.g. "fungi-friendly") | `TRAITS` | Can't say *which* fungus or how it's grown. It isn't a unit, so there's no `show`. |

**Recommendation: B.** Fungi stay a unit kind, not a layer. learn/02 notes that some guides (NCAT) count a "fungal layer".

## Type changes
```ts
// src/domain/unit.ts
export type ProductKind = "fruit" | "nut" | "berry" | "leaf" | "flower" | "tuber" | "spice" | "mulch" | "mushroom";

/** How a fungus is grown outdoors. Cornell Small Farms' "Preferred Methods" (bolts, stumps, beds) and NC State's logs, totems, beds. */
export const CULTIVATION_METHODS = ["log", "stump", "totem", "bed"] as const;
export type CultivationMethod = (typeof CULTIVATION_METHODS)[number];

export interface Fungus extends UnitBase {
  kind: "fungus";
  methods: CultivationMethod[];
  produces: Product[];
}

// src/domain/relationship.ts
export const GLOBI_KINDS = [...existing, "acquires-nutrients-from"] as const;

// src/domain/vocabulary.ts
relationshipTerms["acquires-nutrients-from"] = {
  meaning: "From (a fungus) feeds on To's wood: cut logs, stumps, or chips of that tree.",
  source: "globi", sourceTerm: "acquiresNutrientsFrom (RO_0002457)" };
export const fungusFieldTerms: Record<"methods" & keyof Fungus, Term>;  // local; sourceTerm quotes Cornell and NC State
// A comment on layerTerms: fungi aren't a layer (Jacke's synopsis; NCAT's "Fungal Layer" is a practitioner term).

// src/domain/catalog.ts (validateCatalog)
direction["acquires-nutrients-from"] = ["fungus", "plant"];
```
`isFood` already counts `"mushroom"` as food. There are no zones, growth, or shade fields: nothing reads them yet (YAGNI), so they go in notes.

## Species shortlist
Sources are saved under the scratchpad's `p015/<source>/`. Re-read the page before writing each fact, as in 007b.

| Unit | Native | methods | Key facts (source) |
|---|---|---|---|
| **Shiitake** *Lentinula edodes* | no ("a Japanese mushroom", Tuskegee p. 92) | `log` | Oaks are among the best woods (CP-5; NAC AN-13: "Oaks have proven to be some of the most productive"). Logs 3–8 in by 2–4 ft, cut from live trees between Thanksgiving and St. Patrick's Day, inoculated within 2 weeks. The spawn run takes 6–18 months in a 75–80% shade laying yard, and logs fruit for up to 6 years (NAC AN-13). Tuskegee says 80%+ shade and 3–5 years (p. 95). White oak group: most productive, 8–12 months to first fruit (ACES UNP-0027). Cool-, warm-, and wide-range strains (ACES; NAC). |
| **Oyster** *Pleurotus ostreatus* | yes: wild statewide in Missouri on deciduous stumps and logs (MDC). No TN source, so say so in notes | `log`, `stump`, `totem` | Poplar, tulip poplar, willow, box elder (Cornell; CP-5; NCSU Richmond). Fruits 1–3 times a season (Cornell; NCSU Richmond). |
| **Wine cap** *Stropharia rugosoannulata* | yes: "native range also includes Kentucky" (UK CP-79). Found wild on forest floors and grassy openings (Tuskegee p. 93). No TN source, so say so in notes | `bed` | Hardwood chips or straw; 6-month-old chips are fine (NCSU Richmond). North- or east-facing site, about a 4 × 8 ft bed. Add chips each year for 3–4 seasons. Pick while bell-shaped with white gills (UK CP-79). Fruits 2–6 months after inoculation (Cornell; NCSU Richmond). Middle TN example: Grow Enrichment, Nashville (NCAT IP651). Ties to playbook 01's arborist chips. |

- **Harvest months:** all three get `months: 3–10`, from CP-5: "In this region, mushrooms can be reliably produced outdoors from March through October." The figure is region-wide, not per species, so each note marks it as rough.
- **Cautions, all three:**
  - Eat only a mushroom you're sure is the one you grew. Other fungi colonize logs and chips (Trichoderma: CP-5, ACES).
  - MDC: "Be absolutely sure of the ID, and only eat a small amount the first time."
  - Shiitake also gets: a 4 ft × 8 in log can weigh up to 80 lb (NAC AN-13).
  - Wine cap also gets Cornell's "many mushrooms can emerge from mulched beds", but only if the builder can read that sheet.

**Considered, left out:**
- Chanterelles: wild and mycorrhizal with oaks. MDC lists the poisonous jack-o'-lantern (*Omphalotus illudens*) as a look-alike, and Tuskegee p. 93 says they are "very difficult to control in any way". See open question 2.
- Morels: wild.
- Lion's mane, maitake, nameko: Cornell says "ONLY log shiitake can be reliably cultivated outdoors as a commercial crop". They can come later.
- Reishi: UK CP-79 warns that *Ganoderma lucidum* "can kill a wide variety of hardwood tree species". Mention it in learn/09 as a reason it's left out.
- Mycorrhizal inoculant for nursery trees (Savanna p. 75–76): this is a practice, not a unit.

## Relationships
- **Shiitake → white oak**, `acquires-nutrients-from`, `helps`, evidence `extension`. Cite NCSU Henderson: "freshly cut white oak logs". CP-5 and ACES support it. This needs the **one new kind** in the type changes, which is GloBI-aligned, so it isn't local.
- **No other edges.**
  - Oyster's woods aren't in the catalog.
  - Wood chips aren't a unit, so `methods: ["bed"]` and the notes carry that.
  - No source read names a cultivated fungus on hickory or walnut wood. Shepard's "fungi" on those lists stays prose.
  - Cornell lists "Chesnut" for shiitake, but only at genus level, so there's no edge to Chinese chestnut.

## Sim and 3D view
- No change. Fungi can't be placed, and the sim and viewer only see placed plants. The golden snapshot must stay byte-identical.
- learn/08's "What it ignores" says so. A later plan could add a log yard to sites and check it against the sim's light model (NAC: 75–80% shade).

## Steps
1. **Types:** make the changes listed above, then run `npm run check` and let `tsc` list the call sites.
2. **Tests (domain):**
   - Add a `fungus()` helper to `test/domain/fixtures.ts`.
   - `catalog.test.ts`: an `acquires-nutrients-from` edge from fungus to plant passes; plant to fungus fails.
   - `site.test.ts`: a fungus id in a planting gives the "not a plant (kind: fungus)" conflict.
3. **CLI `show`:**
   - Print `fungus, log, non-native` (methods joined).
   - Print the `produces:` line for fungi too.
   - Add a `cli.test.ts` case for `show shiitake`.
4. **Pattern report** (if open question 3 is approved): in `checkPattern`, leave fungi out of `supports`. Update learn/09 ("Wildlife supported" means wild animals) and the `PatternReport` comment. Add a test that a pattern with white oak doesn't list shiitake as wildlife.
5. **Data:**
   - Sources go into `relationships.ts`, with licenses where stated (ACES: "© 2026 ... All rights reserved"). The new sources: CP-5, CP-79, NAC AN-13, Cornell outdoor production, NCSU Richmond, NCSU Henderson, ACES UNP-0027, and MDC oyster.
   - Add a "Mushrooms" section to `resources/flora.md`.
   - Add the three units under a `// ── Fungi ──` block in `units.ts`, plus the one edge. `externalIds` stays empty.
6. **Tests (catalog):** in `ts-catalog.test.ts`:
   - The catalog has exactly shiitake, oyster, and wine cap as fungi.
   - Each has at least one method, a `mushroom` product, and an identification caution.
   - The shiitake → white oak edge cites a recorded source.
7. **Docs:**
   - learn/09: the Fungus fields, the new kind, and why there's no layer.
   - learn/08: fungi aren't simulated.
   - learn/02: one line on the "fungal layer" term.
   - Playbook 01 step 5: after the Shepard lists, add "The catalog has shiitake (on oak logs), oyster, and wine cap (in wood chips): `npm run catalog -- show shiitake`."
8. Run `npm run verify`, then the `verify` agent.

## Done when
- [ ] `npm run verify` passes, and the golden snapshot is unchanged
- [ ] `npm run catalog -- show white-oak` lists "Shiitake acquires-nutrients-from White oak"
- [ ] `npm run catalog -- show wine-cap` prints `fungus, bed` and the mushroom months
- [ ] Tests added for: edge direction, fungus planting rejected, the fungus data, and CLI `show`
- [ ] Docs updated: learn/02, learn/08, learn/09, playbook 01, resources/flora.md
- [ ] `verify` agent: PASS

## Out of scope
- **The sim and the 3D view:** no log yards, shade checks, or fungus placement. A later plan handles those.
- Wild or foraged fungi (pending open question 2), mycorrhizal inoculants, and GBIF keys.
- A forest-farming pattern (oak + shiitake).
- Zones, growth, and yield numbers for fungi.

## Open questions
1. **Fungi as a unit kind, not a layer.**
   - Precedent: Jacke's synopsis treats layers as vegetation, with mushrooms under food webs; NCAT counts a "Fungal Layer".
   - Recommendation: B, the kind. The model already has it, and no plant-only code changes.
   - Options: A, a layer value (fungi get fake heights; touches the sim and viewer).
2. **Wild fungi such as chanterelles under oaks?**
   - Precedent: Shepard says "NOT wildcrafting", and no extension source gives foraging guidance. MDC warns of the jack-o'-lantern look-alike.
   - Recommendation: leave them out of the catalog. learn/09 says why and gives only a "don't eat wild mushrooms unless an expert confirms them" caution.
   - Options: add as wild units with GloBI `hasEctomycorrhizalHost` to white oak. That's a second new kind, plus a checked lookup for the eastern chanterelle's current name: MDC still says *C. cibarius*.
3. **Pattern reports.** `supports` ("Wildlife supported") counts fungi, so an oak pattern would list shiitake as wildlife. No pattern has an oak today.
   - Precedent: 007 split livestock out of `supports`.
   - Recommendation: exclude fungi from `supports` now (one line). Add a "Fungi links" list when an oak pattern exists.
   - Options: add the list now (mirrors livestock, more code), or leave it as is (mislabels later).

## Decisions and changes
Keagan approved the plan and every recommendation ("go"):
1. **Model:** fungi are a unit kind (the existing `Fungus`), not a layer.
2. **Wild fungi:** leave them out of the catalog; learn/09 gives only the caution.
3. **Pattern reports:** exclude fungi from `supports` now.
Build after plans 013 and 014.
